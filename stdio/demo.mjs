import {createInterface} from 'node:readline'
const send = data => console.log(JSON.stringify({ jsonrpc:'2.0', ...data }))
let seq=0, ready=false, paused=false
function publish(){
  if(ready && !paused) send({method:'state.upsert', params:{
    activityId:'task', seq:++seq, observedAt:new Date().toISOString(), leaseSeconds:300,
    summary:'Task 74%', rightSplit:{text:'74%',ringValue:.74},
    card:{blocks:[{type:'progress_bar', label:'Task', value:.74}]}
  }})
}
for await (const line of createInterface({input:process.stdin})) {
  const {id,method,params}=JSON.parse(line)
  if(method==='initialize' && params.protocolMajors.includes(1)){
    send({id,result:{protocolMajor:1,slots:['expanded_card','right_split'],blocks:['progress_bar'],actions:[]}})
    ready=true
    paused=!!params.suspended
    publish()
  } else if(method==='lifecycle.suspend') paused=true
  else if(method==='lifecycle.resume'){paused=false;publish()}
}
