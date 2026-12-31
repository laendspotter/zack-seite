const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

/* feder: wird mittendrin umgelenkt, bleibt das tempo erhalten (wie in zack) */
const live=new Set();
function spring(set,x=0,response=.4,damping=1){
  const s={x,v:0,to:x,response,damping};
  s.go=(to,d=s.damping)=>{s.to=to;s.damping=d;if(calm){s.x=to;s.v=0;set(to);return}live.add(s)};
  s.jump=v=>{live.delete(s);s.x=s.to=v;s.v=0;set(v)};
  s.step=dt=>{const w=2*Math.PI/s.response;
    for(let i=0;i<4;i++){const h=dt/4;s.v+=(-w*w*(s.x-s.to)-2*s.damping*w*s.v)*h;s.x+=s.v*h}
    if(Math.abs(s.x-s.to)<.05&&Math.abs(s.v)<.5){s.x=s.to;s.v=0;live.delete(s)}set(s.x)};
  return s;
}
let last=0;
requestAnimationFrame(function loop(t){const dt=Math.min((t-last)/1000,1/30)||0;last=t;live.forEach(s=>s.step(dt));requestAnimationFrame(loop)});

/* wallpaper: leuchtende wellen */
const cv=$('#wall'),cx=cv.getContext('2d');let W,H;
const size=()=>{W=cv.width=innerWidth/2;H=cv.height=innerHeight/2;if(calm)wall(0)};
function wall(t){
  cx.fillStyle='#05060f';cx.fillRect(0,0,W,H);
  const hue=225+scrollY/30%110;
  for(let i=0;i<7;i++){
    cx.beginPath();cx.moveTo(0,H);
    for(let x=0;x<=W+20;x+=20)cx.lineTo(x,H*(.25+i*.12)+Math.sin(x/W*4+t/4000+i*.7)*H*.11-x*.18*H/W);
    cx.lineTo(W,H);
    const g=cx.createLinearGradient(0,H*(i*.1),0,H*(.5+i*.12));
    g.addColorStop(0,`hsla(${hue+i*6},75%,55%,.28)`);g.addColorStop(.25,`hsla(${hue+i*6},70%,18%,.5)`);g.addColorStop(1,'#05060f00');
    cx.fillStyle=g;cx.fill();
  }
}
addEventListener('resize',size);size();
if(!calm)(function f(t=0){if(!document.hidden)wall(t);requestAnimationFrame(f)})();

/* dynamic island */
const isl=$('#isl'),box=$('#island');
const states=[
  '<div class="mini"><span>♫ polarlicht</span><span class="eq"><i></i><i></i><i></i><i></i></span></div>',
  '<img src="assets/claude.webp" alt="claude arbeitet, 72 prozent">',
  '<img src="assets/choice.webp" alt="claude fragt: matt oder glas" id="choice">',
  '<img src="assets/call.webp" alt="anruf läuft">'];
const iw=spring(v=>box.style.width=v+'px',200,.45,.75), ih=spring(v=>box.style.height=v+'px',36,.45,.75);
let state=0,auto;
function show(n){
  state=n;isl.classList.add('out');
  setTimeout(()=>{
    isl.innerHTML=states[n];const img=isl.querySelector('img');
    const fit=()=>{iw.go(isl.offsetWidth);ih.go(isl.offsetHeight);isl.classList.remove('out')};
    img?img.decode().then(fit,fit):fit();
  },calm?0:140);
}
function next(e){
  clearInterval(auto);
  // bei der frage: links matt, rechts glas, beides ändert den desktop
  if(state===2&&e&&e.target.id==='choice'){
    const r=e.target.getBoundingClientRect();
    if(e.clientY>r.top+r.height*.55)$('#stage').classList.toggle('light',e.clientX>r.left+r.width/2);
  }
  show((state+1)%states.length);idle();
}
/* aufgeklappt nur kurz, damit die insel nix verdeckt */
let back;const idle=()=>{clearTimeout(back);back=setTimeout(()=>show(0),5000)};
addEventListener('scroll',()=>{if(state&&scrollY>80){clearInterval(auto);clearTimeout(back);show(0)}},{passive:true});
box.onclick=next;box.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}};
show(0);if(!calm)auto=setInterval(()=>{if(scrollY<80&&!document.hidden)show((state+1)%states.length)},4000);

/* dock vergrößerung */
const dock=$('#dock');
const names=['launchpad','suche','dateien','editor','fenster','terminal','task manager','downloads','papierkorb'];
const icons=names.map((n,i)=>{const im=new Image();im.src=`assets/i${i}.webp`;im.alt=im.title=n;im.draggable=false;dock.append(im);
  const sc=spring(v=>{const b=matchMedia('(max-width:700px)').matches?9:5.6;im.style.width=im.style.height=b*v/100+'cqw'},100,.25,.9);
  const hop=spring(v=>im.style.transform=`translateY(${v}px)`,0,.4,.35);
  im.onclick=()=>{hop.v=-420;hop.go(0);if(i===1)openSearch();if(i===0){show(1);idle()}};
  return{im,sc}});
dock.onpointermove=e=>icons.forEach(({im,sc})=>{const r=im.getBoundingClientRect();
  const d=Math.abs(e.clientX-r.left-r.width/2)/(dock.offsetWidth*.2);sc.go(100+75*Math.max(0,Math.cos(Math.min(d,1)*Math.PI/2))**2)});
dock.onpointerleave=dock.onpointerup=()=>icons.forEach(i=>i.sc.go(100));

/* widgets: ziehen, werfen, gummiband am rand */
let z=10;
$$('.drag').forEach(el=>{
  let x=0,y=0,drag,hist=[];
  const paint=()=>el.style.transform=`translate(${x}px,${y}px)`;
  const sx=spring(v=>{x=v;paint()},0,.45,.8), sy=spring(v=>{y=v;paint()},0,.45,.8);
  const bounds=()=>{const p=el.parentElement;return[-el.offsetLeft,p.clientWidth-el.offsetLeft-el.offsetWidth,p.clientHeight*.07-el.offsetTop,p.clientHeight-el.offsetTop-el.offsetHeight]};
  const band=(v,a,b)=>v<a?a-(a-v)*.3:v>b?b+(v-b)*.3:v;
  const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
  el.draggable=false;
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.style.zIndex=++z;
    live.delete(sx);live.delete(sy);drag={dx:e.clientX-x,dy:e.clientY-y};hist=[[e.clientX,e.clientY,e.timeStamp]]};
  el.onpointermove=e=>{if(!drag)return;const[a,b,c,d]=bounds();
    x=band(e.clientX-drag.dx,a,b);y=band(e.clientY-drag.dy,c,d);paint();
    hist.push([e.clientX,e.clientY,e.timeStamp]);hist=hist.filter(h=>e.timeStamp-h[2]<90)};
  el.onpointerup=el.onpointercancel=e=>{if(!drag)return;drag=null;
    const h=hist[0],dt=(e.timeStamp-h[2])/1000,vx=dt>0?(e.clientX-h[0])/dt:0,vy=dt>0?(e.clientY-h[1])/dt:0;
    const[a,b,c,d]=bounds();
    sx.x=x;sy.x=y;sx.v=vx;sy.v=vy;
    sx.go(clamp(x+vx*.2,a,b));sy.go(clamp(y+vy*.2,c,d));};
});

/* uhr + menüleiste */
const clock=$('#clock');
clock.innerHTML='<circle r="49" fill="#f7f7fa"/>'+Array.from({length:12},(_,i)=>`<text x="${38*Math.sin((i+1)*Math.PI/6)}" y="${-38*Math.cos((i+1)*Math.PI/6)+3.5}" text-anchor="middle" font-size="10" font-weight="600" fill="#222">${i+1}</text>`).join('')+
 '<line id="hh" y2="-22" stroke="#222" stroke-width="4" stroke-linecap="round"/><line id="mm" y2="-34" stroke="#222" stroke-width="3" stroke-linecap="round"/><line id="ss" y1="7" y2="-38" stroke="#f90" stroke-width="1.2"/><circle r="3" fill="#f90"/>';
function tick(){const d=new Date(),s=d.getSeconds(),m=d.getMinutes()+s/60,h=d.getHours()%12+m/60;
  $('#hh').setAttribute('transform',`rotate(${h*30})`);$('#mm').setAttribute('transform',`rotate(${m*6})`);$('#ss').setAttribute('transform',`rotate(${s*6})`);
  $('#mtime').textContent=d.toLocaleTimeString(lang==='en'?'en-GB':'de-DE',{hour:'2-digit',minute:'2-digit'})}
tick();setInterval(tick,1000);
const cc=$('#cc');$('#ccbtn').onclick=()=>cc.classList.toggle('off');cc.classList.add('off');

/* suche mit rechner, ohne eval */
function calc(s){
  s=s.toLowerCase().replace(/,/g,'.').replace(/\s/g,'').replace(/(\d+(\.\d+)?)%(von|of)/g,'$1/100*').replace(/(?:wurzel|sqrt)(\d+(\.\d+)?)/g,'$1^0.5');
  if(!/^[\d.+\-*\/^()]+$/.test(s)||!/[+\-*\/^]/.test(s))return null;
  let i=0;
  const num=()=>{if(s[i]==='-'){i++;return-num()}if(s[i]==='('){i++;const v=add();i++;return v}const m=/^\d+(\.\d+)?/.exec(s.slice(i));if(!m)return NaN;i+=m[0].length;return+m[0]};
  const pow=()=>{let v=num();if(s[i]==='^'){i++;v=v**pow()}return v};
  const mul=()=>{let v=pow();while(s[i]==='*'||s[i]==='/'){const o=s[i++],b=pow();v=o==='*'?v*b:v/b}return v};
  const add=()=>{let v=mul();while(s[i]==='+'||s[i]==='-'){const o=s[i++],b=mul();v=o==='+'?v+b:v-b}return v};
  const v=add();return i>=s.length&&isFinite(v)?+v.toFixed(8):null;
}
const sb=$('#search'),q=$('#q'),res=$('#res');
const items=[['ausprobieren','#desk'],['features','#features'],['ai insel','#ai'],['joshos installer holen','#holen']];
function render(){
  res.innerHTML='';const r=calc(q.value);
  const list=r!==null?[[`= ${r.toLocaleString(lang==='en'?'en-GB':'de-DE')}`,null]]:items.filter(i=>tr(i[0]).includes(q.value.toLowerCase()));
  list.forEach(([t,h])=>{const li=document.createElement('li');li.textContent=tr(t);li.onclick=()=>{if(h){sb.hidden=true;$(h).scrollIntoView()}};res.append(li)});
}
function openSearch(){sb.hidden=false;q.value='';render();q.focus()}
q.oninput=render;$('#spot').onclick=openSearch;
sb.onclick=e=>{if(e.target===sb)sb.hidden=true};
addEventListener('keydown',e=>{
  if(e.altKey&&e.code==='Space'||(e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();openSearch()}
  if(e.key==='Escape')sb.hidden=true;
  if(e.key==='Enter'&&!sb.hidden)res.firstChild?.click();
});

/* einblenden + tilt */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
$$('.rv').forEach(e=>io.observe(e));
if(!calm)$$('.tilt').forEach(t=>{
  t.onpointermove=e=>{const r=t.getBoundingClientRect();t.style.transform=`perspective(900px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*8}deg)`};
  t.onpointerleave=()=>t.style.transform='';
});

/* immer die neueste version aus joshos-downloads */
fetch('https://raw.githubusercontent.com/laendspotter/joshos-downloads/main/catalog.json').then(r=>r.json()).then(c=>{
  const l=c.launcher,zk=c.modules.find(m=>m.id==='zack');
  if(l.url.startsWith('https://github.com/laendspotter/')){
    $$('.dl').forEach(a=>a.href=l.url);$('#vl').textContent='joshos '+l.version;$('#sha').textContent=l.sha256;
  }
  if(zk)$('#vz').textContent='zack '+zk.version;
  const rest=c.modules.filter(m=>m.id!=='zack');
  if(rest.length)$('#mods').replaceChildren(...rest.map(m=>{const li=document.createElement('li'),b=document.createElement('b');
    b.textContent=m.name+(m.status==='dev'?' (dev)':'');li.append(b,m.desc);return li}));
  translate($('#mods'));
}).catch(()=>{});
/* hero-button springt nicht nur runter, sondern lädt direkt */
$('.hero .dl').href=$('#holen .dl').href;

$('#lang').onclick=()=>{setLang(lang==='en'?'de':'en');tick();if(!sb.hidden)render()};
setLang(lang);
