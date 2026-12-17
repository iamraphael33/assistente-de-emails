# Mailflow 3 • Guia de implantação e revisão

Protótipo de laboratório. Use uma pilha descartável com dados fictícios. A revisão é local e não há autorização ou integração para disparo de e-mails.

## 1. Banco e serviços

Instale Docker Compose, Node.js 22 e Python 3. Use uma pasta exclusiva. Copie `.env.example` para `.env` e defina valores longos, aleatórios e diferentes para a senha PostgreSQL e a chave de criptografia do n8n. Guarde a chave fora do Git.

```sh
docker compose config --quiet
docker compose up -d
docker compose exec ollama ollama pull qwen2.5:7b
docker compose ps
```

Abra http://localhost:5682 e configure o usuário local. Para encerrar preservando os volumes, execute `docker compose stop`.

 Em volume novo o Compose carrega 01, 02 e 03 em ordem. Para uma base existente com a tabela fila, faça backup e aplique os dois scripts na raiz, em Bash.

```sh
docker compose exec -T postgres pg_dump -U triagem -d triagem > ../backup-mailflow.sql
for n in 02 03; do
  docker compose exec -T postgres psql -X -v ON_ERROR_STOP=1 -U triagem -d triagem < database/$n.sql || exit 1
done
```

Pare o fluxo 2 antes de ativar o 3 e aguarde reservas em andamento. Ambos usam a mesma fila. As migrações mantêm registros existentes. A recuperação também identifica pendências antigas com três tentativas. Para voltar, desative os novos fluxos, espere as reservas expirarem e habilite apenas a versão anterior. As decisões já concluídas permanecem no banco.

## 2. Configurar no n8n

1. Importe [Falhas](../workflows/04-error-handler.json). Associe a credencial PostgreSQL em cada nó SQL de todos os fluxos (host postgres, porta 5432, banco e usuário triagem na demonstração). Salve e selecione este fluxo em Settings → Error Workflow nos outros três. O registro guarda execução, fluxo e etapa. Se o próprio banco cair, consulte os logs do Compose.
2. Importe [Triagem](../workflows/02-ai-processing.json). Execute manualmente primeiro. O trigger agenda a cada cinco minutos. A consulta reserva até cinco linhas por 15 minutos com SKIP LOCKED. Cada item mantém seu vínculo com o registro original. O HTTP Request usa o Ollama da rede Docker, com lote de uma requisição e timeout de 90 segundos. Confira se a versão instalada do Ollama aceita o esquema JSON. Não é necessário criar uma credencial Ollama para esse endpoint interno.
3. O modelo recebe assunto e texto, sem histórico. O código só aproveita setor, prioridade, resumo e motivo. O rascunho vem da política ativa lida no início da tentativa. Uma regra de urgência pode elevar a prioridade. Frases negadas ainda podem causar falsos positivos. A validação não detecta toda manipulação. Confira o texto original.
4. Importe [Recuperação](../workflows/03-recovery.json). Falhas HTTP liberam nova tentativa após cinco minutos e a terceira vai para erro. Uma execução interrompida deixa a reserva expirar. O fluxo periódico separa a terceira reserva vencida. Respostas malformadas chegam à revisão sem sugestão. Gravações antigas são recusadas. Em caso de reserva perdida, confira duração do lote e execuções simultâneas.
5. Opcionalmente importe [Entrada](../workflows/01-email-ingestion.json). Use OAuth Gmail em uma conta de laboratório. Crie o marcador mailflow e uma regra que o aplique na chegada. Teste com uma mensagem nova marcada na caixa de entrada. Confira id, subject, text e threadId na saída completa antes de publicar. Troque o prefixo gmail:lab: por um identificador estável diferente por conta. Uma nova leitura do mesmo ID não gera outra linha. O fluxo ignora anexos. HTML sem texto e corpos acima de 12 mil caracteres ficam sem corpo na fila e exigem conferência no Gmail.
6. Publique os fluxos periódicos e a entrada somente depois de testar. Não execute duas versões sobre a mesma fila. A triagem processa cada mensagem sem memória. O identificador da conversa fica disponível para evolução futura.

## 3. Revisar e acompanhar

Execute `python scripts/revisar.py` na raiz com Python 3 e acesso ao Docker Compose. O terminal mostra os indicadores e até 20 itens, priorizando urgências. Digite **aprovar**, **editar** para gravar uma versão final, **rejeitar** ou pressione Enter para pular. Edição já conclui a decisão. Um rascunho vazio exige edição ou rejeição. Reabra para atualizar a lista. O banco compara a versão da linha, bloqueia alterações concorrentes e grava a decisão junto com o novo estado. O usuário registrado é o do PostgreSQL, compartilhado na demo. Para uma equipe, use identidades individuais, permissões restritas e autenticação antes de expor uma interface. O painel web permanece independente e sua edição local não aprova registros.

```sql
SELECT * FROM indicadores_mailflow;
SELECT * FROM falhas_mailflow ORDER BY data DESC LIMIT 20;
SELECT id,tentativas,reserva FROM fila WHERE estado='erro';
SELECT acao,count(*) FROM decisoes_mailflow GROUP BY acao;
```

Depois de corrigir a causa, sem execuções ativas, recoloque apenas o ID investigado usando `UPDATE fila SET tentativas=0,reserva=NULL,estado='pendente',inicio=NULL,fim=NULL WHERE id='ID_CONFIRMADO' AND estado='erro';`. O registro de incidentes cobre erros não tratados. Falhas HTTP tratadas aparecem no estado e nas tentativas da fila. Defina retenção e backups antes de usar dados reais. Nunca publique o backup, credenciais ou prints de caixas pessoais.

## 4. Verificar e medir

```sh
node tests/mailflow.cjs
npm install --prefix /tmp/mailflow-test @electric-sql/pglite
NODE_PATH=/tmp/mailflow-test/node_modules node tests/mailflow.cjs --db
python tests/amostra.py | docker compose exec -T postgres psql -U triagem -d triagem
# Aguarde a triagem na base descartável
docker compose exec -T postgres psql -U triagem -d triagem -c "COPY (SELECT id,resultado FROM fila WHERE id LIKE 'ensaio-%') TO STDOUT CSV HEADER" > ../resultados.csv
python tests/amostra.py ../resultados.csv
```

Os 100 exemplos repetem sete padrões com variações de unidade. Servem para regressão. Para medir generalização, monte outra amostra com textos independentes, compare modelos em bases separadas e reporte cobertura, acertos por área e latência. O tempo nos indicadores inclui a espera dentro do lote. O teste PGlite executa SQL e simula respostas, sem testar Docker, credenciais, concorrência real ou qualidade da IA.

## 5. Roteiro de demonstração

Mostre primeiro o exemplo de indisponibilidade e a política aplicada. Depois mostre a mensagem ambígua sem resposta. Edite uma sugestão no terminal, consulte a decisão e mostre a fila atualizada. Termine explicando por que uma nova tentativa não pode substituir uma revisão concluída. Grave apenas dados fictícios.
