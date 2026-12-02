import './LessonVideoPlayer.css';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import VimeoPlayer from '@vimeo/player';
import {
  LuPlay as Play,
  LuPause as Pause,
  LuVolume2 as Volume2,
  LuVolumeX as VolumeX,
  LuVideo as Video,
} from 'react-icons/lu';
import { formatarDuracao } from '../../utils/formatting';
import { seguroExternoUrl } from '../../utils/safeUrl';

let apiYouTube;

function carregarApiYouTube() {
  if (typeof window.YT?.Player === 'function') return Promise.resolve(window.YT);
  if (apiYouTube) return apiYouTube;

  apiYouTube = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;

    const falhou = () => {
      limpar();
      script.remove();
      apiYouTube = undefined;
      reject(new Error('Não foi possível carregar o leitor do YouTube.'));
    };
    const limpar = () => {
      window.clearTimeout(limite);
      delete window.onYouTubeIframeAPIReady;
      script.onerror = null;
    };
    const limite = window.setTimeout(falhou, 12000);
    script.onerror = falhou;
    window.onYouTubeIframeAPIReady = () => {
      limpar();
      resolve(window.YT);
    };
    document.head.append(script);
  });
  return apiYouTube;
}

export function obterVideoIncorporado(ligacao) {
  const segura = seguroExternoUrl(ligacao);
  if (!segura || segura.startsWith('/')) return null;
  const url = new URL(segura);
  const { hostname, pathname, searchParams } = url;
  const segmentos = pathname.split('/').filter(Boolean);
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com', 'youtube-nocookie.com', 'youtu.be'].includes(hostname)) {
    const id = hostname === 'youtu.be' ? segmentos[0]
      : segmentos[0] === 'watch' ? searchParams.get('v')
        : ['embed', 'shorts', 'live'].includes(segmentos[0]) ? segmentos[1] : null;
    if (typeof id === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(id))
      return { src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`, plataforma: 'YouTube' };
  }
  if (['vimeo.com', 'www.vimeo.com', 'player.vimeo.com'].includes(hostname)) {
    const match = pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/);
    if (match) {
      const codigo = searchParams.get('h') || match[2];
      const src = new URL(`https://player.vimeo.com/video/${match[1]}`);
      if (codigo && /^[a-zA-Z0-9]+$/.test(codigo)) src.searchParams.set('h', codigo);
      return { src: src.href, plataforma: 'Vimeo' };
    }
  }
  return null;
}

export const AulaVideoLeitor = ({
  urlVideo,
  title: titulo,
  duracaoMinutos: duracaoMin = 15,
  onVideoEnd: onFimVideo,
}) => {
  const videoUrl = seguroExternoUrl(urlVideo);
  const { src: incorporadoSrc, plataforma } = obterVideoIncorporado(videoUrl) || {};
  const videoRef = useRef(null);
  const incorporadoRef = useRef(null);
  const [isPlaying, definirIsPlaying] = useState(false);

  const [isMuted, definirIsMuted] = useState(false);
  const [playbackRate, definirPlaybackRate] = useState(1);
  const [mostrarVelocidadeMenu, definirMostrarVelocidadeMenu] = useState(false);
  const [atualTempo, definirAtualTempo] = useState(0);
  const [duracao, definirDuracao] = useState(duracaoMin * 60);
  const [erroVideo, definirErroVideo] = useState('');
  const [leituraExterna, definirLeituraExterna] = useState(false);
  const [abriuLigacao, definirAbriuLigacao] = useState(false);
  const sinalizarFim = useEffectEvent(() => onFimVideo?.());

  useEffect(() => {
    if (!incorporadoSrc) return;
    const url = new URL(incorporadoSrc);
    if (plataforma === 'YouTube') {
      url.searchParams.set('enablejsapi', '1');
      url.searchParams.set('origin', window.location.origin);
    }

    const recipiente = incorporadoRef.current;
    const iframe = document.createElement('iframe');
    iframe.title = titulo;
    iframe.src = url.href;
    iframe.allow = 'autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    iframe.className = 'lesson-video-player-iframe';
    recipiente.append(iframe);

    let ativo = true;
    const lidarComErro = () => {
      if (ativo) definirLeituraExterna(true);
    };
    const limite = window.setTimeout(lidarComErro, 12000);
    const pronto = () => {
      window.clearTimeout(limite);
      if (ativo) definirLeituraExterna(false);
    };
    const terminou = () => {
      if (ativo) sinalizarFim();
    };
    let removerLeitor;
    if (plataforma === 'YouTube') {
      carregarApiYouTube().then((api) => {
        if (!ativo) return;
        const leitor = new api.Player(iframe, {
          events: {
            onReady: pronto,
            onStateChange: ({ data }) => {
              if (data === api.PlayerState.ENDED) terminou();
            },
            onError: lidarComErro,
          },
        });
        removerLeitor = () => leitor.destroy();
      }).catch(lidarComErro);
    } else {
      const leitor = new VimeoPlayer(iframe);
      leitor.ready().then(pronto, lidarComErro);
      leitor.on('ended', terminou);
      leitor.on('error', lidarComErro);
      removerLeitor = () => leitor.destroy().catch(() => {});
    }

    return () => {
      ativo = false;
      window.clearTimeout(limite);
      removerLeitor?.();
      iframe.remove();
    };
  }, [incorporadoSrc, plataforma, titulo]);

  const alternarReproduzir = async () => {
    const video = videoRef.current;
    if (!video) return;
    definirErroVideo('');
    if (!video.paused) {
      video.pause();

      return;
    }

    try {
      await video.play();
    } catch {
      definirErroVideo(
        'Não foi possível reproduzir o vídeo. Verifique a ligação e tente novamente.',
      );
    }
  };

  const tratarTempoAtualizar = () => {
    if (videoRef.current) {
      definirAtualTempo(videoRef.current.currentTime);
      if (videoRef.current.duration) {
        definirDuracao(videoRef.current.duration);
      }
    }
  };

  const tratarSeek = (evento) => {
    const tempo = Number(evento.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = tempo;
      definirAtualTempo(tempo);
    }
  };

  const tratarVelocidadeAlterar = (velocidade) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = velocidade;
      definirPlaybackRate(velocidade);
    }

    definirMostrarVelocidadeMenu(false);
  };

  const alternarMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    definirIsMuted(!isMuted);
  };

  return (
    <div className="lesson-video-player-panel">
      <div className="lesson-video-player-panel-2 ui-group">
        {incorporadoSrc ? (
          <div className="lesson-video-player-embed" ref={incorporadoRef} />
        ) : videoUrl ? (
          <video
            ref={videoRef}
            src={videoUrl}
            playsInline
            preload="metadata"
            onPlay={() => definirIsPlaying(true)}
            onPause={() => definirIsPlaying(false)}
            onError={() => definirErroVideo('O vídeo não está disponível neste momento.')}
            onTimeUpdate={tratarTempoAtualizar}
            onLoadedMetadata={tratarTempoAtualizar}
            onEnded={() => {
              definirIsPlaying(false);
              onFimVideo?.();
            }}
            className="lesson-video-player-video"
          />
        ) : (
          <div className="lesson-video-player-panel-3">
            <div className="lesson-video-player-panel-4">
              <Video className="lesson-video-player-video-2" />
            </div>
            <h3 className="lesson-video-player-subheading">{titulo}</h3>
            <p className="lesson-video-player-description">
              Esta aula ainda não tem um vídeo disponível.
            </p>
          </div>
        )}

        {!incorporadoSrc && videoUrl && (
          <div className="lesson-video-player-panel-5">
            <input
              aria-label="Posição do vídeo"
              type="range"
              min={0}
              max={duracao || 100}
              value={atualTempo}
              onChange={tratarSeek}
              className="lesson-video-player-field"
            />

            <div className="lesson-video-player-panel-6">
              <div className="lesson-video-player-panel-7">
                <button
                  aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                  onClick={alternarReproduzir}
                  className="lesson-video-player-button-2"
                >
                  {isPlaying ? (
                    <Pause className="lesson-video-player-pause" />
                  ) : (
                    <Play className="lesson-video-player-play-2" />
                  )}
                </button>

                <div className="lesson-video-player-panel-8">
                  <button
                    aria-label={isMuted ? 'Ativar som' : 'Silenciar vídeo'}
                    onClick={alternarMute}
                    className="lesson-video-player-button-2"
                  >
                    {isMuted ? (
                      <VolumeX className="lesson-video-player-volume-x" />
                    ) : (
                      <Volume2 className="lesson-video-player-pause" />
                    )}
                  </button>
                  <span className="lesson-video-player-label">
                    {formatarDuracao(atualTempo)} / {formatarDuracao(duracao)}
                  </span>
                </div>
              </div>

              <div className="lesson-video-player-panel-7">
                <div className="lesson-video-player-panel-9">
                  <button
                    onClick={() => definirMostrarVelocidadeMenu(!mostrarVelocidadeMenu)}
                    className="lesson-video-player-button-3"
                  >
                    {playbackRate}x
                  </button>
                  {mostrarVelocidadeMenu && (
                    <div className="lesson-video-player-panel-10">
                      {[0.75, 1, 1.25, 1.5, 2].map((velocidade) => (
                        <button
                          key={velocidade}
                          onClick={() => tratarVelocidadeAlterar(velocidade)}
                          className={`lesson-video-player-button-4 ${playbackRate === velocidade ? 'lesson-video-player-button-5' : 'lesson-video-player-button-6'}`}
                        >
                          {velocidade}x
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {erroVideo && <p role="alert">{erroVideo}</p>}
      <div className="lesson-video-player-panel-11">
        <div>
          <h2 className="lesson-video-player-heading">{titulo}</h2>
          <p className="lesson-video-player-description-2">
            Duração estimada: {duracaoMin} minutos
          </p>
          {(incorporadoSrc || (videoUrl && erroVideo)) && (
            <a className="lesson-video-player-external" href={videoUrl} target="_blank" rel="noopener noreferrer" onClick={() => definirAbriuLigacao(true)}>
              {plataforma ? `Abrir no ${plataforma}` : 'Abrir vídeo noutra janela'}
            </a>
          )}
        </div>
        {(leituraExterna || erroVideo) && videoUrl && (
          <div className="lesson-video-player-fallback">
            <p>Se o leitor estiver indisponível, abre o vídeo noutra janela e confirma quando terminares.</p>
            <button type="button" className="lesson-video-player-button-10 lesson-video-player-button-12" disabled={!abriuLigacao} onClick={() => onFimVideo?.()}>
              Já vi o vídeo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
