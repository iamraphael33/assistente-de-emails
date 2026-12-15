const assert=require('node:assert/strict')
const w=require('../workflows/Email-2.json')
const node=name=>w.nodes.find(n=>n.name===name)
assert.equal(w.active,false)
for(const [a,edges] of Object.entries(w.connections)){
 assert(node(a))
 for(const group of Object.values(edges))for(const list of group)for(const dest of list)assert(node(dest.node))
}
const validar=new Function('$','$input',node('Validar resposta').parameters.jsCode)
const run=output=>validar(()=>({first:()=>({json:{id:'demo',tentativas:1}})}),{first:()=>({json:{output}})})[0].json.resultado
const base={setor:'suporte',prioridade:'alta',resumo:'Queda',rascunho:'Quando começou?'}
assert.deepEqual(run(JSON.stringify(base)),base)
for(const x of ['erro','null',JSON.stringify({...base,setor:'revisao'}),JSON.stringify({...base,rascunho:'x'.repeat(601)}),JSON.stringify({...base,prioridade:'outra'})]){
 assert.equal(run(x).rascunho,'')
 assert.equal(run(x).setor,'revisao')
}
const politica=new Function('query',node('consultar_politica').parameters.jsCode)
assert.match(politica(' Financeiro '),/mês/)
assert.match(politica('__proto__'),/Não gere/)
console.log('Validação, conexões e regras locais OK')
