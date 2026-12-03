LOCK TABLE modulos_curso, aulas, inscricoes IN SHARE ROW EXCLUSIVE MODE;

DO $validar_percurso$
BEGIN
  IF EXISTS (
    SELECT 1 FROM inscricoes i JOIN aulas a ON a.id = i.id_ultima_aula
    JOIN modulos_curso m ON m.id = a.id_modulo WHERE m.id_curso <> i.id_curso
  ) OR EXISTS (
    SELECT 1 FROM progresso_aulas p JOIN inscricoes i ON i.id = p.id_inscricao
    JOIN aulas a ON a.id = p.id_aula JOIN modulos_curso m ON m.id = a.id_modulo
    WHERE m.id_curso <> i.id_curso
  ) THEN
    RAISE EXCEPTION 'Há registos de progresso associados a aulas de outro curso.';
  END IF;
END;
$validar_percurso$;

CREATE FUNCTION nexo_preservar_curso_do_percurso()
RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
DECLARE
  modulo_anterior text;
  modulo_novo text;
BEGIN
  IF TG_TABLE_NAME = 'aulas' THEN
    IF NEW.id_modulo IS NOT DISTINCT FROM OLD.id_modulo THEN
      RETURN NEW;
    END IF;

    SELECT id_curso INTO modulo_anterior FROM modulos_curso WHERE id = OLD.id_modulo;
    SELECT id_curso INTO modulo_novo FROM modulos_curso WHERE id = NEW.id_modulo FOR KEY SHARE;
    IF modulo_novo IS NOT NULL AND modulo_novo IS DISTINCT FROM modulo_anterior THEN
      RAISE EXCEPTION 'A aula só pode mudar entre módulos do mesmo curso.' USING ERRCODE = '23514';
    END IF;
  ELSIF NEW.id_curso IS DISTINCT FROM OLD.id_curso THEN
    RAISE EXCEPTION 'O curso de um módulo ou de uma inscrição não pode ser alterado.' USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER curso_do_modulo_imutavel BEFORE UPDATE OF id_curso ON modulos_curso
FOR EACH ROW EXECUTE FUNCTION nexo_preservar_curso_do_percurso();

CREATE TRIGGER curso_da_inscricao_imutavel BEFORE UPDATE OF id_curso ON inscricoes
FOR EACH ROW EXECUTE FUNCTION nexo_preservar_curso_do_percurso();

CREATE TRIGGER aula_no_mesmo_curso BEFORE UPDATE OF id_modulo ON aulas
FOR EACH ROW EXECUTE FUNCTION nexo_preservar_curso_do_percurso();
