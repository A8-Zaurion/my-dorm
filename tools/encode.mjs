// Pack the GPU attributes used by the game. Three.js derives normals in the
// fragment shader; only the chrome highlight uses the original Z normal.
import { MeshoptEncoder as encoder } from 'meshoptimizer';
import { readFileSync,writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
await encoder.ready;
const src = gunzipSync(readFileSync('assets/room.gz'));
const mats = JSON.parse(readFileSync('assets/mats.json'));
let cursor=0;
function take(bytes){const p=src.subarray(cursor,cursor+bytes);cursor+=bytes;return p}
const parts=[];
for (const [name,m] of mats){
 const n=m.v, b=n>65535?4:2;
 const p=take(n*6), normal=take(n*3), luminance=take(n), uv=take(n*4), tri=take(m.l*b);
 const indices=Uint32Array.from({length:m.l},(_,i)=>tri.readUIntLE(i*b,b));
 const [remap,count]=encoder.reorderMesh(indices,true,true);
 if(count!==n)throw Error('Unused vertex in '+name);
 const stride=m.tex||name.includes('面砖')||name.includes('防滑砖')||name.includes('地砖')?12:8;
 const vertex=Buffer.alloc(n*stride);
 for(let i=0;i<n;i++){
   const dst=remap[i]*stride;
   p.copy(vertex,dst,i*6,i*6+6);
   vertex[dst+6]=luminance[i];
   vertex[dst+7]=name==='镀铬'||name==='铝合金'?normal[3*i+2]:0;
   if(stride===12)uv.copy(vertex,dst+8,i*4,i*4+4);
 }
 const vv=encoder.encodeVertexBuffer(vertex,n,stride);
 const ii=encoder.encodeIndexBuffer(new Uint8Array(indices.buffer),m.l,4);
 const bounds=Buffer.alloc(12);
 [vv.length,ii.length,stride].forEach((x,i)=>bounds.writeUInt32LE(x,i*4));
 parts.push(bounds,vv,ii);
}
if(cursor!==src.length)throw Error('Unexpected stream length');
const packed=gzipSync(Buffer.concat(parts),{level:9});
writeFileSync('cache/geometry.bin',packed);
console.log('Game mesh in bytes',src.length,packed.length);
