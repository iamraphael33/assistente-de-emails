> **Mailflow 3** · [Guia da nova triagem](../docs/Mailflow-3.md). A aprovação persistente usa o terminal e uma transação no banco. O texto abaixo descreve a versão anterior.

# Implantação local do Assistente 2.0

Esta versão consome uma fila de mensagens em PostgreSQL. Não há leitura automática do Gmail nem envio de e-mail. Use apenas mensagens fictícias. A primeira inicialização baixa imagens e modelos e requer Docker Compose e espaço para o modelo.

1. Copie `.env.example` para `.env`. Gere dois valores aleatórios longos e distintos para a senha do banco e a chave de criptografia do n8n. Guarde a chave fora do repositório. Use um diretório exclusivo para esta pilha.
2. Na raiz execute os comandos abaixo.

```sh
docker compose config --quiet
docker compose up -d
docker compose exec ollama ollama pull qwen2.5:7b
docker compose ps
```

3. Abra http://localhost:5682 e configure o usuário local. Importe [Email-2.json](../workflows/Email-2.json). Crie uma credencial PostgreSQL com host postgres, porta 5432, usuário e banco triagem e a senha local. Use a rede interna do Compose sem publicar o banco. Selecione a credencial em Reservar mensagem, Memória isolada e Aguardar revisão. A memória requer permissão para criar sua tabela.
4. Em Modelo local, configure Ollama com a URL http://ollama:11434 e selecione qwen2.5:7b. Para trocar o modelo, baixe outro compatível com ferramentas e altere o nó. O prompt está incorporado no agente. Sincronize alterações feitas no [arquivo de referência](../prompts/triagem.txt).
5. Execute manualmente duas vezes. A cada execução, até uma mensagem é reservada. Consulte a fila com o comando abaixo. Espere duas linhas em revisão, uma com relato de interrupção e outra ambígua. Verifique se o modelo usou a ferramenta e se o conteúdo é apropriado. A terceira execução deve parar sem item novo. Publique o workflow no n8n somente após validar. Ele consultará a fila a cada cinco minutos enquanto os serviços estiverem ativos.

```sh
docker compose exec postgres psql -U triagem -d triagem -c "SELECT id,estado,tentativas,reserva,resultado FROM fila ORDER BY id"
```

## Operação e falhas

O arquivo database/01.sql inicializa um volume vazio. Em um banco já criado, execute `docker compose exec -T postgres psql -U triagem -d triagem < database/01.sql`. Para simular outra entrada, abra `docker compose exec postgres psql -U triagem -d triagem` e execute:

```sql
INSERT INTO fila(id,assunto,texto) VALUES ('demo-03','Cotação','Quero cinco licenças.');
```

A reserva dura 15 minutos. O agente tenta até duas vezes por execução. Em falha persistente consulte Executions e `docker compose logs --tail 50 n8n ollama`. Após três reservas, a linha pendente fica bloqueada para inspeção. Corrija a causa e, sem execuções em curso, redefina apenas a linha afetada com `UPDATE fila SET tentativas=0,reserva=NULL WHERE id='demo-03' AND estado='pendente' AND tentativas>=3;`.

O resultado inválido segue para revisão com rascunho vazio. A revisão é manual na fila. Não há ação automática de aprovação ou envio. O histórico e o texto original permanecem no banco. Para parar a pilha preservando volumes, use `docker compose stop`. Antes de qualquer uso real, configure retenção, contas com privilégios mínimos, cópias de segurança e versões fixas das imagens.
