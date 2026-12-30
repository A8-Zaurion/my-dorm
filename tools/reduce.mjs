import fs from "node:fs";
import {MeshoptSimplifier as op} from 'meshoptimizer';
await op.ready;
const read=(n,T)=>{const b=fs.readFileSync(n);return new T(b.buffer,b.byteOffset,b.byteLength/4)};
for(let [i,[name,m]] of JSON.parse(fs.readFileSync("raw.json")).entries()){
 let a=read('g'+i,Float32Array),t=read('i'+i,Uint32Array);
 if(t.length<180||name.includes('文竹')) continue;
 let [tr]=op.simplify(t,a,8,Math.floor(t.length*.082/3)*3,(m.fine?.00038:m.outside?.006:/皮|棉|织格|帐|帘|椅|被|牛仔|遮光|床单|纱网|云朵/.test(name)?.00195:.0036),['ErrorAbsolute']);
 fs.writeFileSync('i'+i,tr);
}
