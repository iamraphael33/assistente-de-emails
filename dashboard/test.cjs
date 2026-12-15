const {spawn}=require('node:child_process'),http=require('node:http'),assert=require('node:assert/strict')
const mock=http.createServer((req,res)=>res.end(JSON.stringify(req.headers['x-dashboard-key']==='test'?require('./config.json').rows:[])))
mock.listen(0,'127.0.0.1',async()=>{
const server=spawn(process.execPath,['server.cjs'],{env:{...process.env,PORT:'49362',N8N_URL:'http://127.0.0.1:'+mock.address().port,N8N_KEY:'test'}})
try{
await new Promise(r=>setTimeout(r,700))
const url='http://127.0.0.1:49362/api/rows'
assert.equal((await (await fetch(url)).json()).length,28)
assert.equal((await fetch(url,{method:'POST'})).status,403)
console.log('OK')
}finally{server.kill();mock.close()}
})
