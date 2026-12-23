import {test} from 'node:test'
import assert from 'node:assert/strict'
import {manifest,snapshot,parse} from './validate.mjs'
import fs from 'node:fs'
const load=p=>manifest(parse(fs.readFileSync(p+'shima-plugin.json')))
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
 for(const extra of [{seq:-1},{summary:''},{compact:{}},{card:{blocks:[{type:'actions'}]}}])assert.throws(()=>snapshot(m,{...s,...extra}))
})
