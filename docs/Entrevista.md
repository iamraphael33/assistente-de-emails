# Demonstração técnica

Comece com um incidente geral e uma mensagem ambígua. Mostre como a primeira ganha prioridade e como o operador trata um rascunho vazio. Abra os indicadores e explique o que fica registrado após uma decisão.

## Por que quatro workflows?

Gmail, agendamento e Error Trigger iniciam trabalhos diferentes. A recuperação precisa continuar mesmo quando a triagem é interrompida. O custo dessa separação é configurar quatro fluxos e manter o contrato da fila.

## Como evitar duplicidade?

O ID único protege a entrada. A reserva reduz concorrência e a validação da tentativa impede gravação tardia. Uma chamada ao modelo pode se repetir após expiração.

## Por que usar políticas SQL?

A equipe controla a redação por setor. A classificação ainda pode estar errada, por isso a revisão é obrigatória.

## Como medir qualidade?

Compare setor e prioridade com rótulos humanos independentes. Meça a cobertura, os incidentes críticos perdidos e a proporção de edições. Os 100 casos sintéticos exercitam sete padrões e não comprovam precisão em produção.
