import { MeshoptDecoder } from 'meshoptimizer/meshopt_decoder.module.js';

// Read the vertex and triangle streams emitted by tools/encode.mjs.
// Return the same typed arrays as the original high-detail bake.
export async function reader(bytes) {
 const gz=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const [buf]=await Promise.all([new Response(gz).arrayBuffer(),MeshoptDecoder.ready]);
 const view=new DataView(buf);
 let offset=0;
 function take(n){const result=new Uint8Array(buf,offset,n);offset+=n;return result}
 return function read(material){
  const vs=view.getUint32(offset,true),is=view.getUint32(offset+4,true),stride=view.getUint32(offset+8,true);
  offset+=12;
  const n=material.v, vertices=new Uint8Array(n*stride);
  const ix=n>65535?new Uint32Array(material.l):new Uint16Array(material.l);
  MeshoptDecoder.decodeVertexBuffer(vertices,n,stride,take(vs));
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(ix.buffer),ix.length,ix.BYTES_PER_ELEMENT,take(is));
  const shorts=new Int16Array(vertices.buffer),P=new Int16Array(3*n),N=new Int8Array(n*3);
  const a=new Uint8Array(n),uv=new Uint16Array(n*2);
  for(let j=0;j<n;j++){
   const v=j*stride,k=v/2;
   P[3*j]=shorts[k];P[3*j+1]=shorts[k+1];P[3*j+2]=shorts[k+2];
   N[j*3+2]=vertices[v+7];a[j]=vertices[v+6];
   if(stride===12){uv[2*j]=shorts[k+4];uv[2*j+1]=shorts[k+5]}
  }
  return {P,N,a,uv,ix}
 }
}
