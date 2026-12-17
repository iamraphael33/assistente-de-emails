> **Mailflow 3** · [Guia da nova triagem](../docs/Mailflow-3.md). A aprovação persistente usa o terminal e uma transação no banco. O texto abaixo descreve a versão anterior.

# Como apresentar o projeto

**Em 30 segundos** — O assistente organiza uma fila de atendimento e sugere respostas para uma pessoa revisar. Na demonstração, quatro mensagens fictícias geram três rascunhos e uma abstenção. A versão avançada usa um agente com consulta a regras locais e registra a saída em um banco.

**Demonstração** — Abra index.html, classifique a fila e selecione “Uma pergunta”. Mostre a ausência de rascunho e contraste com a falha de sistema. Explique por que uma revisão evita promessas incorretas. A demonstração usa Naive Bayes e modelos de texto fixos.

## Perguntas técnicas

**Por que usar um agente?** Ele pode consultar uma regra e adaptar a redação. Um modelo estatístico simples é mais barato para categorias estáveis. Eu compararia os dois pelo tempo de revisão e pela taxa de correções. O prompt pede consulta à ferramenta, mas a chamada depende do modelo.

**Como evitar concorrência?** Uma instrução SQL seleciona e reserva a linha com SKIP LOCKED. A gravação exige o mesmo número de tentativa. Uma execução lenta pode repetir trabalho após expirar a reserva, mas não deve substituir o resultado de uma tentativa mais recente.

**Como isolar a memória?** Cada ID de mensagem tem sua própria sessão para novas tentativas. Não há memória compartilhada de clientes. A ferramenta apenas lê um dicionário de regras. O agente não controla a conexão SQL.

**Quais são os limites?** Validar JSON detecta problemas de formato, não garante uma resposta correta. Testaria linguagem ambígua, instruções maliciosas no corpo e indisponibilidade do modelo. Mediria erros de prioridade e abstenções por categoria em dados rotulados.
