# Diagnóstico por sintoma

| Sintoma | Verificação e correção |
|---|---|
| Gmail não gerou item | Use uma mensagem nova com o marcador mailflow na caixa de entrada. Confira OAuth e o prefixo por conta. |
| Nenhum item reservado | Confira estado, tentativas e reserva. Uma reserva ativa expira em 15 minutos. |
| Falhas repetidas na IA | Execute `docker compose exec ollama ollama list`, confirme qwen2.5:7b e examine `docker compose logs --tail 50 ollama n8n`. |
| Rascunho vazio | Inspecione motivo, formato da saída, texto original e política ativa. Edite ou rejeite. |
| Decisão recusada | Reabra o terminal e confira se alguém já decidiu ou alterou o item. |
| Incidente ausente | Verifique o Error Workflow e a disponibilidade do banco. Falhas HTTP tratadas ficam na fila. |
| Painel diverge da fila | A edição web é local. Reconecte o webhook para reler os dados. |

Consulte o [procedimento de recuperação](installation.md) antes de reprocessar uma mensagem.
