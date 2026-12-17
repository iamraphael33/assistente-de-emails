> **Mailflow 3** · [Guia da nova triagem](../docs/Mailflow-3.md). A aprovação persistente usa o terminal e uma transação no banco. O texto abaixo descreve a versão anterior.

# Mailflow • Dashboard 3.0

Abra index.html diretamente no navegador. Os 28 exemplos são fictícios e independentes da demo anterior. Use um filtro de período, clique na linha e escolha **Salvar revisão**. A opção de exportação gera JSON dos itens visíveis. As alterações ficam no armazenamento local se disponível. Para limpar o histórico, apague os dados do site no navegador.

## Desenvolvimento

Use Node.js 22 ou 24. Dentro de dashboard, execute `npm ci`, `npm run check`, `node test.cjs`, `npm run build` e `npm start`. Abra http://127.0.0.1:4173. O teste usa um servidor de exemplo. O build incorpora React, ícones e estilos no HTML. Para servir vários painéis juntos, defina um PORT distinto em cada processo.

## Conexão opcional ao fluxo avançado

1. Configure a pilha avançada deste projeto e gere registros fictícios. Importe Webhook.json como um fluxo separado. Em Ler dados, selecione uma credencial PostgreSQL com acesso de leitura à tabela fila.
2. Em Consultar configure Header Auth com nome X-Dashboard-Key e um segredo aleatório. Ative o webhook apenas após configurar a autenticação. Copie a URL de produção.
3. No ambiente do processo Node, defina N8N_URL como http://127.0.0.1:5682/webhook/emails-painel ou a URL HTTPS correspondente e N8N_KEY com o mesmo segredo. Reinicie npm start e clique em **Conectar n8n**. Não coloque o segredo no front-end ou no Git.
4. A consulta carrega até 500 registros por vez. Para atualizar, volte à demo e conecte novamente. Nenhuma edição é enviada ao banco. Use apenas em computador local com dados de teste. Não exponha o servidor sem autenticação de usuários. Valide a consulta e as permissões na instalação real.

Os rascunhos vêm da fila. A revisão é local. Nenhum e-mail é enviado.

## Para a entrevista

Mostre como o período altera as métricas, explique a diferença entre os exemplos e a leitura do banco e abra o código do servidor. A chave fica fora do navegador. Para implantação multiusuário ainda faltam controle de acesso, persistência por usuário e testes integrados.
