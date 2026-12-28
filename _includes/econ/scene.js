{
// Particle scenes behind the opening. Plain canvas, no library, so the page stays light on slow connections.
const stage=document.querySelector('.stage'),cv=document.querySelector('.sky canvas'),calm=matchMedia('(prefers-reduced-motion:reduce)'),g2=cv.getContext('2d');
const N=innerWidth<900?3400:7600,R=Math.random,TAU=Math.PI*2,{sin,cos,exp,sqrt}=Math;
const g=()=>(R()+R()+R()+R()-2)*.9; // bell-shaped noise
const make=f=>{const a=new Float32Array(N*4);for(let i=0;i<N;i++)a.set(f(i/N,i),i*4);return a};
const disc=n=>Array.from({length:n},(_,i)=>{const r=Math.sqrt((i+.5)/n),t=i*2.39996;return[r*Math.cos(t),r*Math.sin(t)]});
const shapes={
 field(){return make(()=>[(R()-.5)*7.5,-.95,(R()-.5)*5.2-.4,R()<.05?1:0])},
 layers(){const c=disc(24),y=[.85,0,-.85];return make(()=>{
  const k=c[R()*24|0],o=c[R()*24|0];
  if(R()<.36){const s=R()<.5?0:1,u=R(),e=u*u*(3-2*u),q=Math.hypot(k[0]-o[0],k[1]-o[1])<.75?o:k;
   return[(k[0]+(q[0]-k[0])*e)*1.15+g()*.008,y[s]+(y[s+1]-y[s])*u,(k[1]+(q[1]-k[1])*e)*1.15+g()*.008,1]}
  const l=R()*3|0,m=.055;return[k[0]*1.15+g()*m,y[l]+g()*m*.7,k[1]*1.15+g()*m,0]})},
 arcs(){const T=Array.from({length:19},(_,i)=>{const r=.5+.85*((i*7%19)/18),t=i*TAU/19;return[r*Math.cos(t),r*Math.sin(t),r]});return make(()=>{
  const p=R(),k=T[R()*19|0];
  if(p<.12)return[g()*.09,-.6+g()*.09,g()*.09,1];
  if(p<.56){const u=R();return[k[0]*u+g()*.006,-.6+k[2]*3.4*u*(1-u),k[1]*u+g()*.006,0]}
  if(p<.76)return[k[0]+g()*.05,-.6+g()*.05,k[1]+g()*.05,1];
  const r=(1+(R()*6|0))*.23,t=R()*TAU;return[r*Math.cos(t),-.62,r*Math.sin(t),0]})},
 block(){const n=N<4000?12:16,s=1.25;return make((u,i)=>{
  if(R()<.17){const t=R()*TAU,z=R()*2-1,r=1.15+R()*.75,q=Math.sqrt(1-z*z);return[r*q*Math.cos(t),r*z*.85,r*q*Math.sin(t),1]}
  return[((i%n)/(n-1)-.5)*s,(((i/n|0)%n)/(n-1)-.5)*s,(((i/n/n|0)%n)/(n-1)-.5)*s,0]})},
 sheets(){const L=20,ends=Array.from({length:7*L},()=>.55+R()*.4);return make(()=>{
  const k=R()*7|0,x0=(k-3)*.2,z0=(3-k)*.3,l=R()*L|0;let x,y,a=0;
  if(R()<.2){const e=R()*4|0,u=R();x=e<2?u:e-2;y=e<2?e:u}
  else{const w=l<2?.72:ends[k*L+l];x=.1+R()*(w-.1);if(l>1&&Math.sin(x*46+l*7+k)>.72)x+=.018;y=.92-l*.044;a=l<2||(l===7+k%4||l===13)?1:0}
  return[x0+(x-.5)*.95,(y-.5)*1.5+g()*.003,z0,a]})}
};
const turn={layers:[.35,.5],arcs:[.2,.4],block:[.5,.45],sheets:[.42,.16]};
const order=['field',...[...document.querySelectorAll('.scene')].map(e=>e.dataset.shape)];
const sets=order.map(n=>shapes[n]()),rnd=Float32Array.from({length:N},R);
// Points are drawn in groups that share a colour and a strength, so the browser switches style only ten times a frame.
const LV=5,ink=['204,227,250','255,143,163'].flatMap(c=>Array.from({length:LV},(_,i)=>`rgba(${c},${(.16+.8*i/(LV-1)).toFixed(2)})`));
const bx=ink.map(()=>new Float32Array(N*3)),bn=new Int32Array(ink.length);
const wave=(x,z,T)=>sin(x*1.5+T*.55)*.16+sin(z*2.3-T*.4+x*.7)*.13+sin((x+z)*3.4+T*.8)*.05;
let W=0,H=0,cur=0,on=true,mx=9,my=9,tx=9,ty=9,px=0,raf=0,step=1,slow=0;
const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;g2.setTransform(d,0,0,d,0,0);kick()};
const goal=()=>{const y=scrollY+innerHeight*.5,s=[...stage.querySelectorAll('.hero,.scene')];let v=0;
 for(let i=0;i<s.length-1;i++){const c=s[i].offsetTop+s[i].offsetHeight/2,d=s[i+1].offsetTop+s[i+1].offsetHeight/2;if(y>=c)v=i+Math.min(1,(y-c)/(d-c))}return v};
const mix=(a,b,k)=>a+(b-a)*k;
const draw=now=>{raf=0;const t0=performance.now();const T=calm.matches?4:now/1000,target=goal();cur=calm.matches?Math.round(target):mix(cur,target,Math.abs(target-cur)<.0005?1:.09);
 const i=Math.min(order.length-2,Math.floor(cur)),f=Math.min(1,Math.max(0,(cur-i-.18)/.64)),small=W<900,A=sets[i],B=sets[i+1];
 if(tx!==9){mx=mix(mx,tx,.12);my=mix(my,ty,.12)}px=mix(px,tx===9?0:tx/W*2-1,.04);
 const o=i===0?f*f*(3-2*f):1,aim=k=>turn[k]?turn[k][0]+sin(T*.22)*turn[k][1]:0,e=f*f*(3-2*f),rot=mix(aim(order[i]),aim(order[i+1]),e)+px*.18,tilt=mix(.12,.3,o),cr=cos(rot),sr=sin(rot),ct=cos(tilt),st=sin(tilt);
 const zoom=(small?mix(1,.5*Math.min(1,W/H*1.7),o):mix(1,Math.min(1.12,W/H*.68),o))*H*1.05,ox=W*(.5+(small?0:.21*o)),oy=H*(.5-(small?.25*o:0)),near=H*.16;
 bn.fill(0);
 for(let n=0,j=0;n<N;n+=step,j+=4*step){
  const r=rnd[n];let m=(f-r*.42)/.58;m=m<0?0:m>1?1:m;m=m*m*(3-2*m);
  let ax=A[j],ay=A[j+1],az=A[j+2];if(i===0)ay+=wave(ax,az,T);
  let x=ax+(B[j]-ax)*m,y=ay+(B[j+1]-ay)*m,z=az+(B[j+2]-az)*m;
  if(m>0&&m<1){const k=m*(1-m)*1.36,X=x;x+=k*sin(r*61+y*3);y+=k*cos(r*47+X*3);z+=k*sin(r*83+X*2)}
  x+=.006*sin(T+r*90);y+=.006*cos(T*1.1+r*70);
  const X=cr*x+sr*z,Z=cr*z-sr*x,Y=ct*y-st*Z,D=3.6-(st*y+ct*Z);if(D<.5)continue;
  let u=ox+X*zoom/D,v=oy-Y*zoom/D;
  if(mx!==9){const dx=u-mx,dy=v-my,q=(dx*dx+dy*dy)/(near*near);if(q<5){const w=exp(-q)*near*.34/(sqrt(dx*dx+dy*dy)+1);u+=dx*w;v+=dy*w}}
  if(u<-4||v<-4||u>W+4||v>H+4)continue;
  let l=(1.5-D*.27)*LV|0;l=l<0?0:l>=LV?LV-1:l;const c=(mix(A[j+3],B[j+3],m)>.5?LV:0)+l,b=bx[c],e=bn[c]++*3;
  b[e]=u;b[e+1]=v;b[e+2]=Math.min(4.5,(1+r*1.1)*(small?2.7:3.4)/D);
 }
 g2.clearRect(0,0,W,H);
 for(let c=0;c<ink.length;c++){g2.fillStyle=ink[c];const b=bx[c];g2.beginPath();for(let e=0,M=bn[c]*3;e<M;e+=3){const s=b[e+2];g2.rect(b[e]-s/2,b[e+1]-s/2,s,s)}g2.fill()}
 // Slow machine: draw half the points
 slow=performance.now()-t0>11?slow+1:0;if(slow>15&&step<4){step*=2;slow=0}
 if(on&&!document.hidden&&!calm.matches)kick()};
const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
new ResizeObserver(size).observe(cv);
new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)kick()}).observe(stage);
document.addEventListener('visibilitychange',kick);
addEventListener('scroll',()=>{if(on)kick()},{passive:true});
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;if(mx===9){mx=tx;my=ty}});
stage.addEventListener('pointerleave',()=>{tx=ty=mx=my=9});
}
{
// Abstract and citation buttons
document.addEventListener('click',e=>{const b=e.target.closest('button[aria-controls]');if(!b)return;const open=b.getAttribute('aria-expanded')!=='true';
 b.parentNode.querySelectorAll('button').forEach(x=>{const y=x===b&&open;x.setAttribute('aria-expanded',y);document.getElementById(x.getAttribute('aria-controls')).hidden=!y})});
// Menu: solid once past the opening, and marks the section in view
const top=document.querySelector('.top'),stage=document.querySelector('.stage'),links=[...top.querySelectorAll('a[href^="#"]')].filter(a=>!a.classList.contains('me')),secs=links.map(a=>document.querySelector(a.getAttribute('href')));
const mark=()=>{top.classList.toggle('solid',stage.getBoundingClientRect().bottom<60);let k=-1;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.35)k=i});if(innerHeight+scrollY>=document.body.scrollHeight-4)k=secs.length-1;links.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
addEventListener('scroll',mark,{passive:true});mark();
// Journal cover that follows the pointer over the paper list
if(matchMedia('(hover:hover)').matches){const c=document.querySelector('.cover'),img=c.firstElementChild;let x=0,y=0,cx=0,cy=0,raf=0,row=null;
 const step=()=>{cx+=(x-cx)*.16;cy+=(y-cy)*.16;c.style.transform=`translate(${cx}px,${cy}px)`;img.style.setProperty('--r',Math.max(-9,Math.min(9,(x-cx)*.09))+'deg');raf=row||Math.abs(x-cx)>.5?requestAnimationFrame(step):0};
 document.querySelectorAll('.paper[data-cover]').forEach(p=>{
  p.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;row=p;img.src=p.dataset.cover;if(!c.classList.contains('on')){cx=e.clientX+26;cy=e.clientY-120}c.classList.add('on');if(!raf)raf=requestAnimationFrame(step)});
  p.addEventListener('pointermove',e=>{c.classList.toggle('on',!e.target.closest('.acts'));x=Math.min(e.clientX+26,innerWidth-190);y=Math.min(Math.max(70,e.clientY-120),innerHeight-260)});
  p.addEventListener('pointerleave',()=>{row=null;c.classList.remove('on')})})}
}
