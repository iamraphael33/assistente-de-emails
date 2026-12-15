const assert=require('node:assert/strict'),{nodes}=require('./Email.json')
let items=[]
for(const n of nodes.slice(1)){
 const prev=items
 items=new Function('$input',n.parameters.jsCode)({all:()=>prev})
}
const resultado=items.map(i=>i.json)
assert.deepEqual(resultado.map(m=>m.setor),['Suporte','Financeiro','Comercial','Revisão'])
assert.equal(resultado.filter(m=>m.urgente).length,1)
assert.equal(resultado[3].rascunho,null)
assert.equal(resultado.filter(m=>m.rascunho).length,3)
console.table(resultado)
