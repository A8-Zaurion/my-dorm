// Run with node --test tools/loader.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const src=readFileSync(new URL('../src/load.js',import.meta.url),'utf8');
for(const mode of ['resume','replace','badRange','reject']){
 test('recover truncated model part: '+mode,async()=>{
  const calls=[];
  const ctx=vm.createContext({
   location:{protocol:'https:'},window:{DecompressionStream:true},
   document:{querySelector:()=>({})},matchMedia:()=>({matches:true}),
   Uint8Array,AbortController,clearTimeout,setTimeout:(f,delay)=>delay<45000?queueMicrotask(f):undefined,
   requestAnimationFrame:queueMicrotask,
   embedded:'',files:[],geometrySize:5,parts:[['a',5,0]],geometry:null,
   fetch:async(url,{headers})=>{
    calls.push(headers.Range);
    if(calls.length===1)return new Response(Uint8Array.of(1,2));
    if(calls.length===2){
     if(mode==='resume')return new Response(Uint8Array.of(3,4,5),{status:206,headers:{'Content-Range':'bytes 2-4/5'}});
     if(mode==='badRange')return new Response(Uint8Array.of(6,7,8),{status:206,headers:{'Content-Range':'bytes 1-3/5'}});
     if(mode==='reject')return new Response(null,{status:416});
    }
    return new Response(Uint8Array.of(1,2,3,4,5));
   },
   runGame(){}
  });
  const load=vm.runInContext(src.replace('start().catch(fail);','start'),ctx);
  await load();
  assert.deepEqual([...ctx.geometry],[1,2,3,4,5]);
  const expected=[undefined,'bytes=2-'];
  if(mode==='badRange'||mode==='reject')expected.push(undefined);
  assert.deepEqual(calls,expected);
 });
}
