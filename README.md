# Assistente de e-mails • Mailflow 3

[Guia de instalação e testes](docs/Mailflow-3.md) · [Triagem](workflows/Email-3.json) · [Entrada Gmail](workflows/Entrada-3.json) · [Revisão local](revisar.py) · [Roadmap](ROADMAP.md)

A IA sugere o setor e a prioridade. O PostgreSQL fornece o rascunho aprovado para cada área. Uma pessoa decide o que fazer com ele. O projeto termina na decisão registrada, sem envio de e-mail.

```mermaid
flowchart TD
 G[Gmail de laboratório] --> F[(Fila PostgreSQL)]
 D[Dados fictícios] --> F
 F --> L[Reservar até cinco mensagens]
 L --> Q[Classificação local com Qwen]
 Q --> V{Resposta válida?}
 V -->|Sim| P[Aplicar política do setor]
 V -->|Não| M[Revisão sem rascunho]
 P --> R[Revisar no terminal]
 M --> R
 R --> A[(Decisão e indicadores)]
 Q -->|Falha de serviço| T{Terceira tentativa?}
 T -->|Sim| E[Fila de erros]
 T -->|Não| F
```

**Comece com dados fictícios.** Execute `node tests/mailflow.cjs` e siga o guia para testar as migrações, as aprovações e os 100 casos sintéticos. Os testes locais usam respostas simuladas e PostgreSQL embarcado. A integração completa com n8n, Ollama e Gmail aguarda validação. Os fluxos são importados desativados.

## Histórico e demonstrações

Os vídeos e capturas abaixo documentam as versões anteriores. O dashboard 3.0 mantém sua edição local. A revisão persistente da nova triagem ocorre no terminal.

## Assistente de e-mails 2.0

## Dashboard interativo 3.0

[Baixar o painel para abrir no navegador](dashboard/index.html) · [Vídeo de 36 segundos](dashboard/Demo.mp4) · [Instalação e n8n](dashboard/README.md) · [Prompt para Google AI Studio](dashboard/AI-Studio.md)

![Visão geral de Mailflow](dashboard/Painel.jpg)

O painel inclui uma demonstração offline e uma conexão opcional de leitura. No GitHub, use **Download raw file** para salvar o HTML. Os exemplos e vídeos anteriores continuam disponíveis abaixo.

[Workflow avançado](workflows/Email-2.json) · [Implantação](docs/Implantacao.md) · [Entrevista](docs/Entrevista.md) · [Roadmap](ROADMAP.md)

**Por onde começar?** Abra a demonstração abaixo para testar a triagem sem contas ou infraestrutura. Para experimentar o agente, importe o fluxo avançado e configure os serviços locais. As duas versões usam dados fictícios. Nenhuma envia mensagens.

## Versão avançada

![Fluxo avançado importado no editor n8n com credenciais pendentes](docs/Fluxo.png)

O n8n consulta uma fila PostgreSQL a cada cinco minutos. O agente local pode consultar regras de atendimento e mantém memória separada por mensagem. Uma etapa de validação desvia respostas inválidas para revisão sem rascunho. Todos os resultados aguardam uma pessoa.

```mermaid
flowchart TD
 A[Gatilho manual ou periódico] --> B[Reservar uma mensagem no PostgreSQL]
 B --> C[Agente n8n]
 D[Modelo Ollama] --> C
 E[Memória por mensagem] <--> C
 F[Política de atendimento] --> C
 C --> G{JSON válido?}
 G -->|Sim| H[Salvar para revisão]
 G -->|Não| I[Limpar rascunho e sinalizar]
 I --> H
```

**Validação local** — Na raiz, execute `node teste.cjs` para a demo e `node tests/fluxo.cjs` para as conexões, regras e validação do fluxo avançado. Os testes executam código dos arquivos JSON locais. A execução integrada com PostgreSQL e Ollama ainda precisa ser validada. O vídeo abaixo mostra a demo original.

## Demonstração original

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
