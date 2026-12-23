#!/usr/bin/env node
import fs from 'node:fs'
import {randomUUID} from 'node:crypto'
import {pathToFileURL} from 'node:url'

import {manifest,parse,ok,text,validName} from './schema.mjs'
export {manifest,parse}

function tone(node){
  if('tone' in node){
    text(node.tone,24)
    ok(['neutral','ok','warning','danger'].includes(node.tone))
  }
}
export function snapshot(m,s){
  if(m.runtime.kind==='local-json'){
    const {field,min,max}=m.runtime
    for(const key of field){
      ok(s && typeof s==='object' && !Array.isArray(s) && Object.hasOwn(s,key))
      s=s[key]
    }
    ok(Number.isFinite(s)&&s>=min&&s<=max)
    return
  }
  text(s.summary,256,true);text(s.activityId,64)
  ok(!('notice' in s)&&!('compact' in s)&&Number.isSafeInteger(s.seq)&&s.seq>=0&&
    Number.isInteger(s.leaseSeconds)&&s.leaseSeconds>=30&&s.leaseSeconds<=3600&&
    typeof s.observedAt==='string'&&/T.*(Z|[+-]\d\d:\d\d)$/.test(s.observedAt)&&Number.isFinite(Date.parse(s.observedAt)))
  if(m.runtime.kind==='file-snapshot')ok(s.dataVersion===1)
  const fraction=n=>ok(Number.isFinite(n)&&n>=0&&n<=1)
  if('rightSplit' in s){
    ok(m.slots.includes('right_split'));text(s.rightSplit.text,16);tone(s.rightSplit)
    if('ringValue' in s.rightSplit)fraction(s.rightSplit.ringValue)
  }
  if('card' in s){
    ok(m.slots.includes('expanded_card')&&Array.isArray(s.card.blocks)&&s.card.blocks.length<=6)
    for(const b of s.card.blocks){
      ok(!('blocks' in b))
      if(b.type==='progress_bar'){
        text(b.label,80);fraction(b.value);tone(b)
        if('valueText' in b)text(b.valueText)
      }else if(b.type==='text'){
        text(b.content,256,true)
        if('muted' in b)ok(typeof b.muted==='boolean')
      }else if(b.type==='header'){
        text(b.title,80)
        if('subtitle' in b)text(b.subtitle)
        if('badge' in b){text(b.badge.text,24);tone(b.badge)}
        if('icon' in b){
          text(b.icon,128)
          ok(['gauge','clock','info'].includes(b.icon) ||
             validName(b.icon)&&/^(?:[\w-]+\/)*[\w-]+\.png$/i.test(b.icon))
        }
      }
      else {ok(b.type==='actions'&&m.permissions.actions.includes('invoke')&&b.items.length===1&&b.items[0].kind==='invoke'&&b.items[0].id==='refresh');text(b.items[0].label,32)}
    }
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [meta,input,flag,out,...extra]=process.argv.slice(2)
  if(!meta||extra.length||((flag||out)&&(!out||flag!=='--write')))throw Error('shima-plugin-validate manifest.json [snapshot.json [--write test.json]]')
  const read=p=>{ok(fs.statSync(p).size<=65536);return fs.readFileSync(p)}
  const m=manifest(parse(read(meta)))
  if(input){
    const bytes=read(input)
    snapshot(m,parse(bytes))
    if(out){
      const tmp=out+'.'+randomUUID()
      const fd=fs.openSync(tmp,'wx')
      try{
        try{fs.writeFileSync(fd,bytes)}finally{fs.closeSync(fd)}
        fs.renameSync(tmp,out)
      }finally{fs.rmSync(tmp,{force:true})}
    }
  }
  console.log('PASS SEP v1 · '+m.id+' '+m.version)
}
