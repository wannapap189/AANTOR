import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {books,categories} from '../dist/data.js'
import {stores,RATE} from '../dist/rewards-data.js'
import {campaigns,live,landing} from '../dist/lead-campaigns.js'
import {programs,rateFor} from '../dist/affiliate-model.js'

const file=name=>new URL('../'+name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8').replace(/^\uFEFF/,'').replaceAll('\r\n','\n')
const base='https://aan-tor-library.enjoyableheath1.chatgpt.site/'
const short=read('dist/llms.txt'), full=read('dist/llms-full.txt')

test('Thai guides are recognizable as UTF-8 on static hosts without a charset header',()=>{
  for(const name of ['llms.txt','llms-full.txt','dist/llms.txt','dist/llms-full.txt','dist/library.md']){
    const bytes=readFileSync(file(name))
    assert.equal(bytes.subarray(0,3).toString('hex'),'efbbbf',name)
    const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
    assert.match(text,/^# /)
    assert.match(text,/[\u0e01-\u0e5b]/)
  }
})

test('published and GitHub guides match the public data',()=>{
  execFileSync(process.execPath,[fileURLToPath(file('scripts/generate-library-docs.mjs')),'--check'])
  assert.equal(short,read('llms.txt'))
  assert.equal(full,read('llms-full.txt'))
  assert.ok(short.startsWith('# MEE REWARDS\n\n> '))
  assert.ok(short.includes(base+'llms-full.txt'))
  for(const text of [short,full,read('dist/library.md')]){
    assert.doesNotMatch(text,/undefined|\[object Object\]|127\.0\.0\.1|localhost|[?&](ref|token|job)=/)
    for(const [,href] of text.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(href.startsWith(base)||href==='https://github.com/wannapap189/AANTOR',href)
  }
})

test('the full guide covers stores, titles, active campaigns and per-item example rates',()=>{
  assert.ok(full.includes(RATE+' แต้มเปลี่ยนเป็น 1 MEE Point'))
  for(const {id} of stores)assert.ok(full.includes(base+'#/store/'+id+')'),id)
  for(const {id} of categories)assert.ok(full.includes(base+'#/books?category='+id+')'),id)
  for(const {id} of books)assert.ok(full.includes(base+'#/reader/'+id+')'),id)
  for(const c of campaigns)assert.equal(full.includes(base+landing(c)+')'),live(c),c.key)
  for(const p of programs)for(const [id,name] of p.choices)
    assert.ok(full.includes(`[${name}](${base}#/promote/${p.key}?choice=${encodeURIComponent(id)}) · ${rateFor(p.key,id)}%`),name)
})

test('link previews refer to public URLs and bundled JPEGs',()=>{
  for(const [name,page] of [['index.html',''],['smartgift.html','smartgift.html']]){
    const html=read('dist/'+name)
    assert.ok(html.includes('href="./llms.txt"'))
    assert.ok(html.includes(`property="og:url" content="${base+page}"`))
    assert.ok(html.includes('property="og:title"'))
    const url=html.match(/property="og:image" content="([^"]+)"/)[1]
    assert.ok(url.startsWith(base))
    assert.equal(readFileSync(file('dist/'+url.slice(base.length))).readUInt16BE(0),0xffd8)
  }
})
