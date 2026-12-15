CREATE TABLE IF NOT EXISTS fila (
 id text PRIMARY KEY, assunto text NOT NULL, texto text NOT NULL,
 recebido timestamptz DEFAULT now(), reserva timestamptz, tentativas int DEFAULT 0,
 estado text DEFAULT 'pendente', resultado jsonb
);
INSERT INTO fila(id,assunto,texto) VALUES
 ('demo-01','Sistema fora do ar','O acesso parou para toda a equipe.'),
 ('demo-02','Uma pergunta','Podem me ajudar?')
ON CONFLICT DO NOTHING;
