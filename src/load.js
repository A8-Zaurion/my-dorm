// The archive is split so a dropped connection only retries one small part.
async function start(){
 if(location.protocol==='file:' && !embedded){
  location.replace('offline.html');return
 }
 const progress=document.querySelector('#meter'),label=document.querySelector('#status');
 let bytes;
 if(embedded){
  bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(embedded):new Uint8Array([...atob(embedded)].map(c=>c.charCodeAt(0)));
 }else{
  const sizes=parts.map(()=>0),total=parts.reduce((n,t)=>n+t[1],0);
  let next=0;
  bytes=new Uint8Array(total);
  async function fetchPart(i){
   const [file,size,offset]=parts[i];
   for(let tries=0;tries<4;tries++){
    const control=new AbortController();
    let timer;
    function reset(){clearTimeout(timer);timer=setTimeout(()=>control.abort(),45000)}
    try{
     reset();
     // Each part has an immutable, content-addressed filename. Resume only
     // after validating the exact byte range, or accept a full replacement.
     const from=sizes[i];
     const headers=from?{Range:'bytes='+from+'-'}:{};
     const response=await fetch(file,{headers,signal:control.signal});
     if(!response.ok)throw Error('HTTP '+response.status);
     if(response.status===206){
      const expected='bytes '+from+'-'+(size-1)+'/'+size;
      if(response.headers.get('Content-Range')!==expected){
       sizes[i]=0;
       throw Error('下载区间不匹配');
      }
     }else{
      sizes[i]=0;
     }
     const stream=response.body.getReader();
     for(;;){
      const {value,done}=await stream.read();if(done)break;
      reset();
      if(sizes[i]+value.length>size)throw Error('数据长度异常');
      bytes.set(value,offset+sizes[i]);sizes[i]+=value.length;
      const valuePc=Math.floor(sizes.reduce((a,b)=>a+b,0)/total*98);
      progress.value=valuePc;label.textContent='正在载入寝室　'+valuePc+'%';
     }
     if(sizes[i]!==size)throw Error('文件未完整下载');
     return;
    }catch(err){
     control.abort();
     clearTimeout(timer);
     if(sizes[i]>=size||err.message==='HTTP 416')sizes[i]=0;
     if(tries===3)throw err;
     label.textContent='正在重连，已载入 '+progress.value+'%';
     await new Promise(done=>setTimeout(done,600*(tries+1)));
    }finally{clearTimeout(timer)}
   }
  }
  async function worker(){while(next<parts.length)await fetchPart(next++)}
  await Promise.all(Array.from({length:matchMedia('(pointer:coarse)').matches?3:5},worker));
 }
 label.textContent='正在布置房间…';progress.value=99;
 for(const [name,type,offset,length] of files){
   assets[name]=URL.createObjectURL(new Blob([bytes.subarray(offset,offset+length)],{type}));
 }
 geometry=bytes.subarray(0,geometrySize);
 if(!window.DecompressionStream)throw Error('请更新浏览器后再试');
 await new Promise(ok=>requestAnimationFrame(ok));
 runGame();
}
function fail(e){
 console.error(e);
 document.querySelector('#status').textContent='加载失败，检查网络或使用新版浏览器';
 document.querySelector('#retry').hidden=false;
}
document.querySelector('#retry').onclick=()=>location.reload();
start().catch(fail);
