// A swarm of dots that flies between shapes.
function Swarm(cv,N){
  const x=cv.getContext("2d"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let W,H,shape,color="#ff6a45",m={x:-999,y:-999};
  const p=Array.from({length:N},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,vx:0,vy:0,tx:0,ty:0,r:1.6,s:Math.random()*6.3}));
  function aim(){if(!shape||!W)return;const t=shape(W,H,N);p.forEach((d,i)=>{const q=t[i%t.length];d.tx=q[0];d.ty=q[1];d.r=q[2]||1.6})}
  function size(){const k=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*k;cv.height=H*k;x.setTransform(k,0,0,k,0,0);aim()}
  new ResizeObserver(size).observe(cv);
  addEventListener("pointermove",e=>{const b=cv.getBoundingClientRect();m={x:e.clientX-b.left,y:e.clientY-b.top}});
  addEventListener("pointerdown",()=>p.forEach(d=>{const a=d.x-m.x,b=d.y-m.y,l=Math.hypot(a,b)||1;if(l<220){d.vx+=a/l*14;d.vy+=b/l*14}}));
  (function run(t){x.clearRect(0,0,W,H);x.fillStyle=color;x.beginPath();
    for(const d of p){const a=d.x-m.x,b=d.y-m.y,l=a*a+b*b;
      if(!calm&&l<8100){d.vx+=a*60/(l+200);d.vy+=b*60/(l+200)}
      d.vx=(d.vx+(d.tx-d.x)*.012)*.88;d.vy=(d.vy+(d.ty-d.y)*.012)*.88;
      if(calm){d.x=d.tx;d.y=d.ty}else{d.x+=d.vx+Math.sin(t/700+d.s)*.15;d.y+=d.vy+Math.cos(t/900+d.s)*.15}
      x.moveTo(d.x+d.r,d.y);x.arc(d.x,d.y,d.r,0,6.3)}
    x.fill();requestAnimationFrame(run)})(0);
  return {to(f,c){shape=f;if(c)color=c;aim()}};
}
// shapes: each returns a list of [x, y, radius]
const Shape={
  text:s=>(W,H)=>{const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");let f=H*.6;g.font=`800 ${f}px "Bricolage Grotesque",sans-serif`;f*=Math.min(1,W*.9/g.measureText(s).width);g.font=`800 ${f}px "Bricolage Grotesque",sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(s,W/2,H/2);const d=g.getImageData(0,0,c.width,c.height).data,o=[];for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4)if(d[(y*c.width+x)*4+3]>128)o.push([x,y]);return o.length?o.sort(()=>Math.random()-.5):[[W/2,H/2]]},
  spiral:v=>(W,H)=>v.map((n,i)=>{const r=Math.min(W,H)*.46*Math.sqrt((i+1)/v.length),a=i*2.39996;return[W/2+r*Math.cos(a),H/2+r*Math.sin(a),n?Math.min(8,2.5+Math.sqrt(n)):1]}),
  bars:v=>(W,H,N)=>{const max=Math.max(1,...v),all=v.reduce((a,b)=>a+b,0)||1,o=[];v.forEach((n,i)=>{const k=Math.ceil(n/all*N);for(let j=0;j<k;j++)o.push([W*(.08+.84*(i+Math.random()*.7)/v.length),H*.85-Math.random()*n/max*H*.7])});return o.length?o:[[W/2,H/2]]},
  clock:v=>(W,H,N)=>{const max=Math.max(1,...v),R=Math.min(W,H)*.46;return Array.from({length:N},(_,i)=>{const h=i%24,a=h/24*6.283-1.571+(Math.random()-.5)*.18,r=R*(.3+Math.random()*(.05+.65*v[h]/max));return[W/2+r*Math.cos(a),H/2+r*Math.sin(a)]})},
  burst:()=>(W,H,N)=>Array.from({length:N},()=>[Math.random()*W,Math.random()*H])
};
