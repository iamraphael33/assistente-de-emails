# Assistente de e-mails • Projeto 02

Qual mensagem precisa de atenção primeiro? Este fluxo do n8n separa pedidos por área, destaca possíveis urgências e sugere respostas para revisão humana. Funciona localmente com quatro mensagens fictícias e sem credenciais.

[Vídeo de 36 segundos](Email.mp4) · [Importar no n8n](Email.json) · [Arquitetura](Arquitetura.png)

![Execução no n8n](Workflow.png)

## Experimente

1. Abra index.html em um navegador, clique em **Classificar** e selecione cada mensagem. A página executa uma cópia local dos scripts. O vídeo mostra essa interface.
2. No n8n, importe Email.json e execute o fluxo manualmente. Confira a saída do nó **Preparar rascunhos**.
3. Para testar outro cenário, edite os objetos em **Caixa de entrada**. Use mensagens fictícias com id, assunto e texto.
4. Para verificar o exemplo original com Node.js, execute `node teste.cjs` na pasta do projeto. O teste executa JavaScript do JSON local. Use apenas arquivos confiáveis.

| Assunto | Destino | Prioridade | Rascunho |
|---|---|---|---|
| Sistema fora do ar | Suporte | Alta | Sim |
| Segunda via do boleto | Financeiro | Normal | Sim |
| Proposta comercial | Comercial | Normal | Sim |
| Uma pergunta | Revisão | Normal | Não |

## Como funciona

O classificador Naive Bayes multinomial usa um pequeno vocabulário de treino por área, probabilidades iniciais iguais e suavização de Laplace. Considera cada palavra reconhecida uma vez. Quando faltam termos conhecidos ou a diferença entre as duas maiores pontuações logarítmicas é de até 0,1, o fluxo encaminha o caso para revisão.

Uma regra independente procura expressões de urgência. Os rascunhos vêm de modelos fixos por área. Nenhum nó acessa uma caixa de correio ou envia mensagens.

## Limites

Este é um protótipo educacional. Quatro exemplos verificam o comportamento esperado e não medem a precisão do modelo. Frases como “não é urgente” podem disparar alertas. Antes de conectar uma caixa real, avalie o classificador com uma amostra independente e defina regras de privacidade e revisão.
