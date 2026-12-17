// Prueba sin navegador del movimiento del aprendiz (14 dic 2026): recorre todas las acciones y golpes y comprueba que no salga NaN y que el giro y el encogido queden moderados.
const src=require('fs').readFileSync(process.argv[2]||require('path').join(__dirname,'../../index.html'),'utf8');   // sin argumento: el index.html del juego
const a=src.indexOf('  jefeMueveAprendiz(J, time, lx) {'), b=src.indexOf('  // al soltar las tijeras',a);
const body=src.slice(a,b).trim().replace(/^jefeMueveAprendiz\(J, time, lx\) \{/,'').replace(/\}$/,'');
const s=v=>v*2; let rec;
const o={frame:{height:500},scaleX:0.35,scaleY:0.35,setScale(x,y){this.scaleX=x;this.scaleY=y;return this},setAngle(v){this.angle=v;return this},setFlipX(f){this.flipX=f;return this},setPosition(x,y){rec={x,y,sx:this.scaleX,sy:this.scaleY,ang:this.angle};return this}};
const scene={cameras:{main:{shake(){}}},jefeEcoAprendiz(){scene.eco=(scene.eco||0)+1}};
const f=new Function('s','J','time','lx',body);
let peor={dx:0,ang:0,sq:0},err=0;
for(const e of [null,'flotar','aviso','lanzar','descoser','ovillo','cansado','escudoCrea'])for(let tt=0;tt<1000;tt+=20)for(const g of [-9999,0,100,300]){
 const J={o,x:180,y:1600,escAp:0.35,activo:true,vencido:false,golpeT:5000+tt-g,accion:e?{e,t:5000}:null};
 f.call(scene,s,J,5000+tt,100);
 for(const k in rec) if(!isFinite(rec[k])) err++;
 peor.dx=Math.max(peor.dx,Math.abs(rec.x/2-180)); peor.ang=Math.max(peor.ang,Math.abs(rec.ang)); peor.sq=Math.max(peor.sq,Math.abs(rec.sy/0.35-1));
}
const J={o,x:180,y:1600,escAp:0.35,vencido:true,vencidoT:0,golpeT:-9999,accion:null};f.call(scene,s,J,2000,100);
console.log({err,peor,eco:scene.eco,vencido:rec});
if(err||peor.ang>25||peor.sq>0.2||peor.dx>25){console.log('FALLA');process.exit(1)} console.log('TODO CORRECTO');
