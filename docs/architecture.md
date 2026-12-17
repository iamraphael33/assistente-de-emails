# Como a fila coordena os fluxos

**Entrada independente.** Se o Ollama parar, o Gmail ainda pode gravar mensagens enquanto n8n e PostgreSQL estiverem disponíveis. O ID inclui a conta e a mensagem. Conflitos são ignorados. O identificador da conversa é guardado para uso futuro.

**Reserva e concorrência.** Uma instrução usa FOR UPDATE SKIP LOCKED para selecionar até cinco itens. Depois da transação, a reserva de 15 minutos protege o processamento. A gravação verifica ID, tentativa, estado e validade da reserva. Uma resposta atrasada pode consumir processamento extra, mas não deve substituir uma tentativa mais recente.

**Limites da IA.** O Qwen propõe setor, prioridade, motivo e resumo. O código valida os campos e aplica regras adicionais. O rascunho vem da política ativa. Texto ambíguo ou inválido segue sem sugestão. Os filtros por expressão regular podem errar, especialmente em frases negativas.

**Falhas distintas.** Erro HTTP tratado usa o contador da fila. Uma interrupção antes de salvar deixa uma reserva temporária. O fluxo 03 recolhe as reservas esgotadas. O 04 registra erros de execução não tratados. Os quatro dependem da mesma infraestrutura.

**Revisão.** A função SQL bloqueia a linha e confere a versão lida pelo operador. A decisão e a mudança de estado ficam na mesma transação. O painel usa um webhook adicional de leitura opcional. Salvar no navegador não altera a decisão do banco.
