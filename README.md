# Mailflow AI

**Triagem de e-mails com revisão humana**

**n8n · PostgreSQL · Ollama · Qwen 2.5 · React · Python**

Quando o sistema fica fora do ar, o pedido de suporte precisa chegar à frente de uma cotação. O Mailflow classifica mensagens, destaca casos urgentes e busca um rascunho nas políticas da equipe. Uma pessoa pode aprovar, editar ou rejeitar a sugestão. O sistema não envia e-mails.

[Ver o vídeo do painel](dashboard/Demo.mp4) · [Experimentar a demonstração](dashboard/index.html) · [Instalar](docs/installation.md) · [Resolver problemas](docs/troubleshooting.md)

![Painel Mailflow com dados fictícios](dashboard/Painel.jpg)

Para explorar sem credenciais, baixe o HTML pelo botão **Download raw file** e abra no navegador. O [painel](dashboard/README.md) usa 28 exemplos fictícios e salva revisões localmente. Para registrar decisões no PostgreSQL, use `python scripts/revisar.py` após a instalação.

## Quatro workflows, uma fila

```mermaid
flowchart TD
 A[01 • Entrada Gmail] -->|ID único| B[(Fila PostgreSQL)]
 B --> C[02 • Triagem com Ollama]
 C -->|Resultado ou abstenção| D[Revisão no terminal]
 D --> E[(Decisões e indicadores)]
 C -->|Falha temporária| B
 B -->|Terceira reserva expirada| F[03 • Recuperação]
 F --> G[Estado de erro]
 H[Erros de execução dos fluxos] --> I[04 • Registro de falhas]
 I --> J[(Incidentes)]
```

| Fluxo | Responsabilidade |
|---|---|
| [01 · Entrada](workflows/01-email-ingestion.json) | Recebe mensagens marcadas no Gmail de laboratório e descarta duplicatas. |
| [02 · Triagem](workflows/02-ai-processing.json) | Reserva até cinco itens, valida a classificação e aplica a política da área. |
| [03 · Recuperação](workflows/03-recovery.json) | Separa mensagens que esgotaram as tentativas após uma interrupção. |
| [04 · Falhas](workflows/04-error-handler.json) | Registra a execução, o fluxo e a etapa que falhou. |

A numeração mostra a função de cada fluxo. Configure o **04 primeiro** para associá-lo aos demais. A entrada Gmail é opcional para a demonstração com o banco local.

## Como verificar

Execute `node tests/mailflow.cjs` na raiz. O [guia](docs/installation.md) inclui testes SQL em PGlite e um gerador de 100 mensagens sintéticas. Os testes simulam a IA. A integração completa com Gmail, n8n e Ollama e a precisão em mensagens independentes ainda precisam de validação.

[Decisões de arquitetura](docs/architecture.md) · [Histórico](CHANGELOG.md)

Desenvolvido por [Raphael](https://github.com/iamraphael33).

## Ambiente leve para testes

O arquivo opcional requer Docker Compose 2.24.4 ou superior. Para abrir o editor local com PostgreSQL sem iniciar o Ollama, prepare o `.env` conforme o guia de instalação. Use um projeto por vez em máquinas com pouca memória.

```sh
docker compose -f docker-compose.yml -f compose.leve.yaml config --services
docker compose -f docker-compose.yml -f compose.leve.yaml up -d
```

Repita os dois parâmetros `-f` ao gerenciar esse ambiente. O modo leve não desliga contêineres já ativos e não substitui o modelo por uma API. Mantenha as automações que exigem IA local desativadas. O procedimento completo do guia continua disponível para quem usa o modelo local.
