/* Anneau de feu (WebGL) */
// ---------- anneau de feu (objectif atteint) ----------
const flame=(()=>{
 const cv=$("flame"),still=matchMedia("(prefers-reduced-motion: reduce)");
 const FS=`precision highp float;
uniform vec2 res;uniform float t,on;
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s/.9375;}
void main(){
 vec2 p=(gl_FragCoord.xy/res-.5)*1.5;float r=length(p);vec2 dir=p/max(r,1e-4);
 float an=atan(p.x,p.y),turn=fract(an/6.2831853+1.),lit=smoothstep(0.,.2,on*1.2-(1.-abs(an)/3.14159265));
 float d=(r-.425)/.18;
 float w=(fbm(vec3(dir*2.5+20.,r*5.-t*.8))-.5)*max(d,0.)*1.5,c=cos(w),s=sin(w);
 vec2 q=mat2(c,-s,s,c)*dir;
 float tall=(.3+.95*smoothstep(.25,.75,fbm(vec3(q*2.2+40.,t*.45))))*mix(.42,1.2,smoothstep(-1.,.35,dir.y));
 float n=fbm(vec3(q*6.5+60.,r*8.-t*2.5));
 float body=1.-max(d,0.)/tall;
 float f=clamp(body*1.15+(n-.5)*2.1*smoothstep(0.,.25,d)-.12,0.,1.);
 f*=smoothstep(-.12,.02,d)*(1.-smoothstep(.78,1.1,d));
 vec3 col=mix(vec3(.75,.1,.03),vec3(1.,.38,.06),smoothstep(.05,.4,f));
 col=mix(col,vec3(1.,.72,.25),smoothstep(.4,.75,f));col=mix(col,vec3(1.,.95,.75),smoothstep(.78,1.,f));
 float a=smoothstep(.02,.42,f);
 float glow=exp(-abs(d)*3.2)*.3*(.85+.15*noise(vec3(t*3.,0.,0.)))*(1.-smoothstep(.7,1.1,d));
 float sp=0.;
 for(int k=0;k<2;k++){float fk=float(k),N=26.+fk*14.,id=floor(turn*N),h=hash(vec3(id,fk*9.+1.,3.));
  float life=fract(t*(.22+.25*h)+h*13.),x=(fract(turn*N)-.5-(h-.5)*.5-.15*sin(life*7.+h*30.))/N*6.2831853*r,y=r-(.46+life*.25);
  sp+=step(.45,h)*smoothstep(.0055,.001,length(vec2(x,y)))*(1.-life)*smoothstep(0.,.1,life);}
 vec3 o=col*a+vec3(1.,.42,.1)*glow*(1.-a)+vec3(1.,.8,.45)*sp;
 float al=clamp(a+glow*(1.-a)+sp,0.,1.);
 gl_FragColor=vec4(min(o,vec3(al)),al)*lit;
}`;
 let gl=null,U={},want=false,seen=true,raf=0,t0=0,last=0,dur=1.3;
 function init(){
  gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;
  const pr=gl.createProgram();
  for(const[ty,src]of[[gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"],[gl.FRAGMENT_SHADER,FS]]){const sh=gl.createShader(ty);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(pr,sh)}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null;return}
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const l=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  U={res:gl.getUniformLocation(pr,"res"),t:gl.getUniformLocation(pr,"t"),on:gl.getUniformLocation(pr,"on")};
 }
 function draw(now){
  const px=Math.round(cv.clientWidth*Math.min(devicePixelRatio||1,1.5));if(!px)return;
  if(cv.width!==px){cv.width=cv.height=px;gl.viewport(0,0,px,px)}
  const s=(now-t0)/1000,k=still.matches?1:Math.min(1,s/dur);
  gl.uniform2f(U.res,px,px);gl.uniform1f(U.t,still.matches?8:8+s%3600);gl.uniform1f(U.on,1-(1-k)*(1-k));gl.drawArrays(gl.TRIANGLES,0,3);
 }
 function loop(now){
  raf=0;if(!want||!seen||!gl)return;
  if(now-last>=15&&$("fo").hidden&&$("pauseEcran").hidden){last=now;draw(now)}
  if(!still.matches)raf=requestAnimationFrame(loop);
 }
 const kick=()=>{if(want&&seen&&!raf)raf=requestAnimationFrame(loop)};
 cv.addEventListener("webglcontextlost",e=>{e.preventDefault();gl=null});
 cv.addEventListener("webglcontextrestored",()=>{init();kick()});
 if(window.IntersectionObserver)new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;kick()}).observe(cv);
 addEventListener("resize",kick);still.addEventListener?.("change",kick);
 return{set(v,fast){if(v&&!want){if(!gl)init();t0=performance.now();dur=fast?.45:1.3}want=v;kick()}};
})();
