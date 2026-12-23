import {test} from 'node:test'
import assert from 'node:assert/strict'
import {manifest,snapshot,parse} from './validate.mjs'
import fs from 'node:fs'
const load=p=>manifest(parse(fs.readFileSync(p+'shima-plugin.json')))
const meta=fs.readFileSync('shima-plugin.json','utf8')

test('SEP v1 matches desktop version, trust, control and device rules',()=>{
  const m=manifest(JSON.parse(meta))
  for(const id of ['con','nul','aux','com1','lpt9'])assert.throws(()=>manifest({...m,id}))
  for(const version of ['1234567.0.1','1.0','1.0.-1','1.0.1-beta']){
    assert.throws(()=>manifest({...m,version}))
    assert.throws(()=>manifest({...m,minShimaVersion:version}))
  }
  for(const name of ['未经官方审核','Reviewed','Unverified','a\x7f','b\x81','c\x9f'])
    assert.throws(()=>manifest({...m,name:{...m.name,en:name}}))
  for(const summary of ['3 PRs reviewed','previewed','2 unverified tasks'])
    manifest({...m,summary:{...m.summary,en:summary},minShimaVersion:'1.7.0'})
  const executable=entry=>manifest({...m,runtime:{kind:'stdio',protocolMajor:1,entry:{'win-x64':entry,'win-arm64':entry}}})
  executable('v1.0/demo.exe')
  for(const entry of ['.hidden.exe','..exe','nul/test.exe','a.'.repeat(4)+'/demo.exe','a'.repeat(101)+'/demo.exe'])
    assert.throws(()=>executable(entry))
})

test('read-only field lookup checks sample values and rejects missing or malformed fields',()=>{
  const m=load('')
  snapshot(m,parse(fs.readFileSync('example.json')))
  for(const input of [{},{task:null},{task:{progress:-1}},{task:{progress:101}},{task:{progress:'25'}}])
    assert.throws(()=>snapshot(m,input))
})
test('snapshot types, icon and label boundaries',()=>{
  const m=load('snapshot/'),s={dataVersion:1,activityId:'x',seq:1,leaseSeconds:300,summary:'test',observedAt:new Date().toISOString()}
  const check=block=>snapshot(m,{...s,card:{blocks:[block]}})
  const header={type:'header',title:'h'.repeat(80),subtitle:'s'.repeat(256),icon:'img/icon.png',badge:{text:'ok',tone:'ok'}}
  const bar={type:'progress_bar',label:'t'.repeat(80),value:0.2,valueText:'v'.repeat(256)}
  check(header);check(bar)
  for(const b of [{...header,badge:{}},{...header,badge:{text:'h',tone:2}},{...header,icon:4},
      {...header,icon:'../unsafe.png'},{...header,title:'h'.repeat(81)},{...bar,tone:'invalid'},
      {...bar,valueText:'t'.repeat(257)},{type:'text',content:'ok',muted:'true'}])assert.throws(()=>check(b))
  assert.throws(()=>snapshot(m,{...s,rightSplit:{text:'x',tone:4}}))
})
test('strict JSON',()=>{
 for(const t of ['{"a":1,"a":2}','{"a":1,"\\u0061":2}','['.repeat(13)+']'.repeat(13),' '.repeat(65537)]) assert.throws(()=>parse(Buffer.from(t)))
})
test('manifest capabilities',()=>{
 load('stdio/'); load('snapshot/')
 for(const extra of [{path:'file'},{field:['*']},{min:100},{script:'a'},{source:2}]) {
   const m=load(''); Object.assign(m.runtime,extra); assert.throws(()=>manifest(m))
 }
})
test('no action or compact in snapshots',()=>{
 const m=load('snapshot/'),s={dataVersion:1,activityId:'x',seq:1,leaseSeconds:300,summary:'test',observedAt:new Date().toISOString()}
 snapshot(m,s)
 snapshot(m,{...s,summary:'unverified'})
 for(const extra of [{seq:-1},{summary:''},{compact:{}},{card:{blocks:[{type:'actions'}]}}])assert.throws(()=>snapshot(m,{...s,...extra}))
})
