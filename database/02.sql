BEGIN;
ALTER TABLE fila ADD COLUMN IF NOT EXISTS inicio timestamptz,
 ADD COLUMN IF NOT EXISTS fim timestamptz,
 ADD COLUMN IF NOT EXISTS conversa text;
CREATE INDEX IF NOT EXISTS fila_pendentes ON fila(recebido,id) WHERE estado='pendente';
CREATE TABLE IF NOT EXISTS politicas_mailflow(
 setor text PRIMARY KEY, modelo text NOT NULL CHECK(length(trim(modelo)) BETWEEN 1 AND 600),
 ativo boolean NOT NULL DEFAULT true);
INSERT INTO politicas_mailflow VALUES
 ('suporte','Olá! Quando o problema começou e qual erro aparece?',true),
 ('financeiro','Olá! Poderia confirmar apenas o mês de referência?',true),
 ('comercial','Olá! Qual funcionalidade sua equipe procura?',true)
ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS decisoes_mailflow(
 id text PRIMARY KEY REFERENCES fila(id), acao text NOT NULL CHECK(acao IN ('aprovar','editar','rejeitar')),
 resposta text, operador text NOT NULL, data timestamptz DEFAULT now());
CREATE TABLE IF NOT EXISTS falhas_mailflow(
 execucao text PRIMARY KEY, fluxo text, etapa text, data timestamptz DEFAULT now());
CREATE OR REPLACE VIEW indicadores_mailflow AS
 SELECT estado,count(*) total,count(*) FILTER(WHERE resultado->>'prioridade'='alta') criticas,
 round(avg(extract(epoch FROM fim-inicio)),2) segundos_ultima_tentativa,
 count(*) FILTER(WHERE acao='editar') editadas
 FROM fila LEFT JOIN decisoes_mailflow USING(id) GROUP BY estado;
COMMIT;
