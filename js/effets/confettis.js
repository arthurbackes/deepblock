/* Confettis, messages volants, compteur animé */
// ---------- animations ----------
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fx=$("fx"),cx=fx.getContext("2d");let P=[],raf=0;
function burst(x,y,cols,N,power){
 const dpr=devicePixelRatio||1;fx.width=innerWidth*dpr;fx.height=innerHeight*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
 for(let i=0;i<N;i++){const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.4,v=power*(.45+Math.random()*.75);
  P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*4,c:cols[i%cols.length],l:1,d:.008+Math.random()*.012,sq:Math.random()<.4,rot:Math.random()*6,vr:(Math.random()-.5)*.3})}
 if(!raf)raf=requestAnimationFrame(frame);
}
function frame(){
 cx.clearRect(0,0,innerWidth,innerHeight);
 P=P.filter(p=>p.l>0);
 for(const p of P){p.vy+=.18;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.l-=p.d;p.rot+=p.vr;
  cx.globalAlpha=Math.max(0,p.l);cx.fillStyle=p.c;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);
  if(p.sq)cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);else{cx.beginPath();cx.arc(0,0,p.r,0,7);cx.fill()}cx.restore()}
 cx.globalAlpha=1;raf=P.length?requestAnimationFrame(frame):0;
}
function toast(txt,x,y,cls){const t=document.createElement("div");t.className="toast"+(cls?" "+cls:"");t.textContent=txt;t.style.left=x+"px";t.style.top=y+"px";document.body.appendChild(t);const w=t.offsetWidth/2+8;if(w*2<innerWidth)t.style.left=Math.max(w,Math.min(innerWidth-w,x))+"px";setTimeout(()=>t.remove(),1900)}
function again(el,c){el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
function countUp(from,to){
 const el=$("todayH"),t0=performance.now(),D=900;
 const f=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3),m=Math.round(from+(to-from)*e);el.innerHTML=`<b>${Math.floor(m/60)}</b> h ${pad(m%60)}`;if(k<1)requestAnimationFrame(f)};
 requestAnimationFrame(f);
}
function celebrate(k,prev,now,len,subj){
 const b=$("addBtn").getBoundingClientRect(),bx=b.left+b.width/2,by=b.top;
 toast("+"+len+" min · "+subj,bx,by-34);
 again($("addBtn"),"done");
 if(RM)return;
 burst(bx,by+b.height/2,["#f4b183","#7fc8b8",col(subj),"#e8f1ee"],46,9);
 if(k!==TODAY)return;
 countUp(prev,now);again($("todayH"),"bump");if(!goalShow)again(document.querySelector(".ringbox"),"pop");
}
