CREATE OR REPLACE FUNCTION decidir_mailflow(p_id text,p_acao text,p_texto text,p_versao text)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE item fila%ROWTYPE; resposta_final text;
BEGIN
 SELECT * INTO item FROM fila WHERE id=p_id AND estado='revisao' AND xmin::text=p_versao FOR UPDATE;
 IF NOT FOUND THEN RETURN 'Decisão recusada. Atualize a fila.'; END IF;
 IF p_acao='aprovar' THEN resposta_final:=item.resultado->>'rascunho';
 ELSIF p_acao='editar' THEN resposta_final:=trim(p_texto);
 ELSIF p_acao='rejeitar' THEN resposta_final:=NULL;
 ELSE RAISE EXCEPTION 'Decisão desconhecida';
 END IF;
 IF p_acao<>'rejeitar' AND (coalesce(length(trim(resposta_final)),0) NOT BETWEEN 1 AND 600
 OR resposta_final ~* 'senha|cvv|token|código de segurança') THEN
 RAISE EXCEPTION 'Resposta ausente, extensa ou bloqueada'; END IF;
 INSERT INTO decisoes_mailflow(id,acao,resposta,operador) VALUES(p_id,p_acao,resposta_final,session_user);
 UPDATE fila SET estado=CASE WHEN p_acao='rejeitar' THEN 'rejeitado' ELSE 'aprovado' END WHERE id=p_id;
 RETURN 'Decisão registrada. Nenhum envio efetuado.';
END $$;
REVOKE ALL ON FUNCTION decidir_mailflow(text,text,text,text) FROM PUBLIC;
