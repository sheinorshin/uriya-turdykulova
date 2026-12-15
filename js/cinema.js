/* Үрия Тұрдықұлова — motion layer.
   One record spins behind the whole site. Everything that moves it works the same way:
   input only changes a TARGET, and every frame each value glides to its target on a damped spring.
   Page changes are played through the turntable: the needle lifts, the camera dives onto the label,
   the title card cuts in, the camera pulls back to the new act and the needle drops. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const ACTS={home:['Пролог','ҮРИЯ ТҰРДЫҚҰЛОВА'],omir:['I перде','Өмір жолы'],sakhna:['II перде','Сахна'],maidan:['III перде','Майдан мен замандастар'],oralu:['IV перде','Үнсіз жылдар'],muragat:['V перде','Мұрағат']};
const YEARS={home:'1910 — 1992',omir:'1910 — 1950',sakhna:'1934 — 1950',maidan:'1941 — 1945',oralu:'1950 — 1975',muragat:'Алтын қор'};

/* ───────────── deck ───────────── */
const cv=$('#deck');
const deck=makeDeck({createCanvas:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}});
deck.attach(cv);
const S=deck.S, PR=deck.PRESETS;
let act='home', base=PR.home, W=innerWidth, H=innerHeight, Q=1;
const DPR=()=>Math.min(devicePixelRatio||1,2)*Q;
function resize(){W=innerWidth;H=innerHeight;deck.resize(W,H,DPR());}
resize();addEventListener('resize',()=>{resize();if(!built)return;});

/* targets and springs: [angular frequency, damping ratio] — the same three feels as the references:
   firm (13, 1), bouncy (6.2, .66), slow (3.3, .86) */
const T={};const V={};
const SPR={x:[5.2,1],y:[5.2,1],ax:[4.6,1],az:[4,.92],s:[4.8,1],scrollAz:[3.4,1],
  lift:[13,.62],armA:[6.2,.62],cue:[9,.75],dim:[6,1],mx:[2.6,1],my:[2.6,1],rpm:[2.2,1],beam:[3,1],warm:[3,1],fog:[3,1],glow:[8,1],close:[6,1]};
Object.keys(SPR).forEach(k=>{T[k]=S[k];V[k]=0});
const FEEL={firm:{x:[5.2,1],y:[5.2,1],ax:[4.6,1],az:[4,.92],s:[4.8,1]},
  dive:{x:[7.5,1],y:[7.5,1],ax:[7,1],az:[6,1],s:[7.5,1]},
  slow:{x:[2.4,.95],y:[2.4,.95],ax:[2.2,.95],az:[2,.95],s:[2.3,.95]}};
function feel(n){Object.assign(SPR,FEEL[n])}
function aim(p,extra){Object.assign(T,{x:p.x,y:p.y,ax:p.ax,az:p.az,s:p.s},extra||{})}
function snap(){Object.keys(SPR).forEach(k=>{S[k]=T[k];V[k]=0})}

/* ───────────── sound effects (WebAudio, only after the visitor has clicked) ───────────── */
let AC=null;const ac=()=>{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}if(AC&&AC.state==='suspended')AC.resume();return AC};
let soundOn=false;
addEventListener('pointerdown',()=>{soundOn=true;ac()},{once:true,capture:true});
function noise(dur,shape){const c=ac();if(!c||!soundOn)return null;const n=c.sampleRate*dur|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*shape(i/n);const s=c.createBufferSource();s.buffer=b;return s}
const FX={
  lift(){const c=ac();if(!c||!soundOn)return;const s=noise(.12,t=>Math.exp(-t*9)*.5);if(!s)return;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=1800;s.connect(f).connect(c.destination);s.start()},
  swish(){const c=ac();if(!c||!soundOn)return;const s=noise(1.1,t=>Math.sin(Math.PI*t)**2*.32);if(!s)return;const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=.8;
    f.frequency.setValueAtTime(300,c.currentTime);f.frequency.exponentialRampToValueAtTime(2600,c.currentTime+.75);f.frequency.exponentialRampToValueAtTime(500,c.currentTime+1.1);s.connect(f).connect(c.destination);s.start()},
  hit(){const c=ac();if(!c||!soundOn)return;const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(120,c.currentTime);o.frequency.exponentialRampToValueAtTime(38,c.currentTime+.5);
    g.gain.setValueAtTime(.55,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.9);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+1);
    const s=noise(.5,t=>Math.exp(-t*7)*.4);if(s){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=900;s.connect(f).connect(c.destination);s.start()}},
  drop(){const c=ac();if(!c||!soundOn)return;const s=noise(.35,t=>(t<.02?1:Math.exp(-t*10))*.55);if(!s)return;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;s.connect(f).connect(c.destination);s.start();
    const o=c.createOscillator(),g=c.createGain();o.frequency.value=62;g.gain.setValueAtTime(.3,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.4);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.45)}
};

/* ───────────── frame loop ───────────── */
let built=false,last=0,slowFrames=0,running=true,scrollV=0;
function springs(dt){
  const n=dt>.02?2:1,h=dt/n;
  for(let i=0;i<n;i++)for(const k in SPR){const [w,z]=SPR[k];const a=-2*z*w*V[k]-w*w*(S[k]-T[k]);V[k]+=a*h;S[k]+=V[k]*h}
}
function frame(now){
  if(!running){last=0;return}
  requestAnimationFrame(frame);
  if(window.__filmOn){last=0;return}
  const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;
  scrollTick(dt);
  springs(dt);
  if(Reel.ok){Reel.tick();par()}else if(built){deck.draw(dt);par()}
  magTick(dt);ringTick(dt);
  /* if frames run long, draw fewer pixels (and come back up when they are fast again) */
  if(dt>.028)slowFrames++;else slowFrames=Math.max(0,slowFrames-.5);
  if(slowFrames>40&&Q>.55){Q=Math.max(.55,Q*.82);slowFrames=0;resize()}
}
document.addEventListener('visibilitychange',()=>{running=!document.hidden;if(running)requestAnimationFrame(frame)});

/* ───────────── smooth scroll: the wheel moves a target; the page glides to it ───────────── */
let sy=scrollY, sTarget=scrollY, selfScroll=false, smoothOn=!RM&&matchMedia('(pointer:fine)').matches;
function maxY(){return Math.max(0,document.documentElement.scrollHeight-innerHeight)}
function scrollable(el,dy){for(let n=el;n&&n!==document.body&&n.nodeType===1;n=n.parentElement){const cs=getComputedStyle(n);
  if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight+1){if(dy>0?n.scrollTop+n.clientHeight<n.scrollHeight-1:n.scrollTop>0)return true}}return false}
addEventListener('wheel',e=>{
  if(!smoothOn||e.ctrlKey||document.body.classList.contains('intro-on')||busy)return;
  if(scrollable(e.target,e.deltaY)||e.target.closest('#lb'))return;
  e.preventDefault();
  const d=e.deltaMode===1?e.deltaY*36:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;
  sTarget=clamp(sTarget+d,0,maxY());
},{passive:false});
addEventListener('scroll',()=>{if(selfScroll){selfScroll=false;return}sy=sTarget=scrollY},{passive:true});
let lastY=scrollY;
function scrollTick(dt){
  if(smoothOn&&Math.abs(sTarget-sy)>.4){sy+= (sTarget-sy)*(1-Math.exp(-dt*7.5));selfScroll=true;scrollTo(0,sy)}
  const y=scrollY,vel=(y-lastY)/Math.max(dt,.001);lastY=y;scrollV=lerp(scrollV,vel,1-Math.exp(-dt*6));
  /* the camera follows reading: a slow orbit, a gentle dolly and a little tilt */
  const p=clamp(y/Math.max(1,maxY()),0,1);
  if(!busy){
    T.scrollAz=-12+38*p;
    T.ax=base.ax+9*Math.sin(p*Math.PI);
    T.s=base.s*(1+.10*Math.sin(p*Math.PI));
    T.y=base.y-.05*p;
    const read=clamp((y-H*.35)/(H*.9),0,1);
    T.dim=act==='home'?read*.35:.18+read*.32;
    T.beam=1-read*.45;
    /* scrolling fast spins the record faster, like a hand pushing the platter */
    T.rpm=78+clamp(Math.abs(scrollV)*.09,0,190);
    if(S.lift<.2&&T.lift===0)T.armA=deck.trackAngle(act,p);
  }
  skew(dt);
}

/* mouse: a slight parallax of the whole set */
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;T.mx=e.clientX/W-.5;T.my=e.clientY/H-.5},{passive:true});

/* ───────────── scroll-linked parallax for pictures and act strips ───────────── */
let parEls=[];
function collectPar(){parEls=$$('.page.on .act-bg img, .page.on .role img, .page.on .act-card img')}
function par(){
  for(const el of parEls){const r=el.parentElement.getBoundingClientRect();if(r.bottom<-50||r.top>H+50)continue;
    const c=(r.top+r.height/2-H/2)/H;el.style.transform=`translate3d(0,${(c*-7).toFixed(2)}%,0) scale(1.14) skewY(${sk.toFixed(3)}deg)`}
}

/* ───────────── studio methods ───────────── */
/* pictures lean with the speed of the scroll and settle back on a spring */
let sk=0,skv=0;
function skew(dt){const tgt=clamp(-scrollV*.0016,-3.2,3.2);skv+=(-2*.8*9*skv-81*(sk-tgt))*dt;sk+=skv*dt;
  const v=Math.abs(sk)<.01?'0deg':sk.toFixed(3)+'deg';document.documentElement.style.setProperty('--skew',v)}
/* magnetic buttons: pulled 30% toward the pointer, sprung back on leave */
const mags=new Map();
function magnet(el){if(mags.has(el))return;const m={x:0,y:0,vx:0,vy:0,tx:0,ty:0};mags.set(el,m);
  el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=el.getBoundingClientRect();m.tx=(e.clientX-r.left-r.width/2)*.3;m.ty=(e.clientY-r.top-r.height/2)*.3});
  el.addEventListener('pointerleave',()=>{m.tx=0;m.ty=0})}
function magTick(dt){for(const [el,m] of mags){m.vx+=(-2*.55*14*m.vx-196*(m.x-m.tx))*dt;m.vy+=(-2*.55*14*m.vy-196*(m.y-m.ty))*dt;m.x+=m.vx*dt;m.y+=m.vy*dt;
  if(Math.abs(m.x)+Math.abs(m.y)+Math.abs(m.vx)+Math.abs(m.vy)>.02)el.style.transform=`translate3d(${m.x.toFixed(2)}px,${m.y.toFixed(2)}px,0)`;else if(el.style.transform)el.style.transform=''}}
/* cursor ring: follows with a 0.15 lerp, grows over anything clickable or a picture */
const fine=matchMedia('(pointer:fine)').matches&&!RM;
let ring=null,rx=-100,ry=-100,px_=-100,py_=-100,rs=1,rsT=1;
if(fine){ring=document.createElement('div');ring.className='cring';ring.innerHTML='<i></i>';document.body.appendChild(ring);
  addEventListener('pointermove',e=>{px_=e.clientX;py_=e.clientY;const t=e.target;rsT=t.closest&&t.closest('a,button,[data-lb],.gi,.role,.act-card,input,label')?2.4:1;ring.classList.toggle('on',true)},{passive:true});
  addEventListener('pointerdown',()=>{rs*=.7});document.addEventListener('mouseleave',()=>ring.classList.remove('on'))}
function ringTick(dt){if(!ring)return;const k=1-Math.pow(.85,dt*60);rx+=(px_-rx)*k;ry+=(py_-ry)*k;rs+=(rsT-rs)*(1-Math.pow(.82,dt*60));
  ring.style.transform=`translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0) scale(${rs.toFixed(3)})`}
function hookUI(){$$('.btn,.snd,#nav a,.mono,.menu-btn,.chips button').forEach(magnet)}
/* blur reveal: every letter of a big title comes out of a blur, in a random order */
function blurSplit(el){if(!el||el.dataset.bs)return;el.dataset.bs=1;const txt=el.textContent.trim();el.setAttribute('aria-label',txt);el.textContent='';
  const n=[...txt.replace(/\s+/g,'')].length,ord=[...Array(n).keys()].sort(()=>Math.random()-.5);let i=0;
  txt.split(/\s+/).forEach((w,k)=>{if(k)el.appendChild(document.createTextNode(' '));const b=document.createElement('span');b.className='bw';b.setAttribute('aria-hidden','true');
    [...w].forEach(c=>{const s=document.createElement('span');s.className='bch';s.textContent=c;s.style.setProperty('--d',(ord[i++]*.045).toFixed(3)+'s');b.appendChild(s)});el.appendChild(b)});fitWords(el)}
/* a title wraps only between whole words; if its longest word is wider than the column, the font shrinks until it fits */
function fitWords(el){if(!el)return;el.style.fontSize='';const ws=el.querySelectorAll('.bw');if(!ws.length)return;const W=el.clientWidth;if(!W)return;
  let m=0;ws.forEach(w=>{m=Math.max(m,w.offsetWidth)});if(m>W){const fs=parseFloat(getComputedStyle(el).fontSize);el.style.fontSize=Math.floor(fs*W/m*.97)+'px'}paintGold(el)}
/* each letter carries its own slice of the title's gold, so the gradient reads as one across the word */
function paintGold(el){const W=el.offsetWidth;if(!W)return;el.style.setProperty('--tw',W+'px');
  el.querySelectorAll('.ch,.bch').forEach(s=>{let x=0,n=s;while(n&&n!==el){x+=n.offsetLeft;n=n.offsetParent}s.style.setProperty('--ox',x+'px')})}
addEventListener('resize',()=>{document.querySelectorAll('.act-title[data-bs],.tc-t').forEach(fitWords)});document.fonts&&document.fonts.ready.then(()=>document.querySelectorAll('.act-title[data-bs],.tc-t').forEach(fitWords));
/* every title is split at once, so a page never shows its title as plain text before the reveal;
   the reveal waits for the title's own font (at most 1.2 s), sizes the words, then starts */
document.querySelectorAll('.act-title').forEach(blurSplit);
const fontFor=el=>document.fonts&&document.fonts.load?Promise.race([document.fonts.load('800 60px Playfair',el.getAttribute('aria-label')||el.textContent),new Promise(r=>setTimeout(r,1200))]).catch(()=>{}):Promise.resolve();
let revealN=0;
function blurIn(){const n=++revealN;$$('.page:not(.on) .act-title').forEach(el=>{clearTimeout(el._dn);el.classList.remove('bin','done')});
  $$('.page.on .act-title').forEach(el=>{blurSplit(el);if(el.classList.contains('bin'))return;el.classList.remove('done');
    fontFor(el).then(()=>{if(n!==revealN||!el.closest('.page.on'))return;fitWords(el);void el.offsetWidth;el.classList.add('bin');
      let m=0;el.querySelectorAll('.bch').forEach(c=>{m=Math.max(m,parseFloat(c.style.getPropertyValue('--d'))||0)});clearTimeout(el._dn);el._dn=setTimeout(()=>el.classList.add('done'),(m+1.05)*1000)})})}
document.addEventListener('cinema:settled',blurIn);

/* ───────────── the reel: real 3D renders as video ───────────── */
/* each pressing has three clips rendered in Blender at the same camera:
   loop-KEY (spinning, needle down), out-KEY (needle up, disk flies off), in-KEY (disk lands, needle drops).
   The last frame of every out clip and the first of every in clip show the same empty mat, so clips chain cleanly. */
const Reel={ok:false,cur:null,vids:[],top:0,dim:null,
  url:(c,k)=>'video/'+c+'-'+k+'.mp4',
  init(){
    const box=document.createElement('div');box.id='reel';box.setAttribute('aria-hidden','true');
    for(let i=0;i<2;i++){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.disablePictureInPicture=true;box.appendChild(v);this.vids.push(v)}
    this.dim=document.createElement('i');box.appendChild(this.dim);
    cv.after(box);
    return new Promise(res=>{const v=this.vids[0];let done=false;const fin=ok=>{if(done)return;done=true;this.ok=ok;if(ok){document.body.classList.add('reel-on')}res(ok)};
      v.addEventListener('loadeddata',()=>fin(true),{once:true});v.addEventListener('error',()=>fin(false),{once:true});setTimeout(()=>fin(false),7000);
      v.src=this.url('loop',act);v.load();});
  },
  /* warm the cache with every clip once the page is idle */
  prefetch(){const all=[];deck.ORDER.forEach(k=>['loop','in','out'].forEach(c=>all.push(this.url(c,k))));
    (function next(){const u=all.shift();if(!u)return;fetch(u).then(r=>r.blob()).catch(()=>{}).then(()=>setTimeout(next,80))})()},
  /* play a clip on the hidden element; when its first frame is up, it takes the front.
     Every call first clears what an earlier, unfinished call left on that element, so a late
     'loadeddata' or 'playing' can never start an old clip again. A clip that never sends 'ended'
     still finishes on a timer, so a page change can never hang. */
  play(src,loop,next){
    const a=this.vids[this.top],b=this.vids[1-this.top];
    if(b._off)b._off();
    return new Promise(res=>{
      const L=[];let shown=false,started=false,timer=0;
      const on=(ev,f)=>{b.addEventListener(ev,f);L.push([ev,f])};
      const off=()=>{L.forEach(([e,f])=>b.removeEventListener(e,f));L.length=0;clearTimeout(timer);if(b._off===off)b._off=null;res()};
      b._off=off;
      const show=()=>{if(shown)return;shown=true;
        b.style.zIndex=2;a.style.zIndex=1;b.classList.add('on');this.top=1-this.top;
        /* a short cross-dissolve hides any step between the camera's poses; then the old element
           is paused and, if we know what comes next, starts loading it */
        setTimeout(()=>{if(this.vids[this.top]!==b)return;a.classList.remove('on');a.pause();
          if(next&&a.getAttribute('src')!==next){a._off&&a._off();a.src=next;a.load()}},320);
        if(loop)off();
        else timer=setTimeout(off,((isFinite(b.duration)&&b.duration)||2)*1000/Math.max(.25,b.playbackRate||1)+1500)};
      const go_=()=>{if(started)return;started=true;
        b.currentTime=0;b.loop=!!loop;b.playbackRate=1;const p=b.play();(p&&p.catch)&&p.catch(()=>{});
        if(b.readyState>=3)requestAnimationFrame(show);else on('playing',show)};
      if(!loop)on('ended',off);
      on('error',off);
      if(b.getAttribute('src')===src&&b.readyState>=2)go_();
      else{on('loadeddata',go_);b.src=src;b.load()}
    })
  },
  /* one chain of clips at a time: a newer chain makes an older one stop at its next step */
  chain:0,
  loop(k,c){if(c===undefined)this.chain++;this.cur=k;return this.play(this.url('loop',k),true)},
  async swap(from,to,mid){
    const c=++this.chain;
    await this.play(this.url('out',from),false,this.url('in',to));
    if(c!==this.chain)return;
    mid&&mid();
    await this.play(this.url('in',to),false,this.url('loop',to));
    if(c!==this.chain)return;
    this.cur=to;
    /* the in clip ends one frame before loop frame 0 */
    await this.loop(to,c);
  },
  async land(k){const c=++this.chain;
    await this.play(this.url('in',k),false,this.url('loop',k));
    if(c!==this.chain)return;await this.loop(k,c)},
  tick(){if(!this.ok)return;const v=this.vids[this.top];if(v&&v.loop){const r=clamp(S.rpm/78,1,2.6);if(Math.abs(v.playbackRate-r)>.04)v.playbackRate=r}
    if(this.dim)this.dim.style.opacity=S.dim.toFixed(3)}
};

/* ───────────── title card ───────────── */
const card=$('#tcard');
function split(el,txt){el.innerHTML='';let i=0;txt.trim().split(/\s+/).forEach((w,k)=>{if(k)el.appendChild(document.createTextNode(' '));const b=document.createElement('span');b.className='bw';[...w].forEach(ch=>{const s=document.createElement('span');s.className='ch';s.style.setProperty('--i',i++);s.textContent=ch;b.appendChild(s)});el.appendChild(b)});fitWords(el)}
function showCard(a){
  $('.tc-n',card).textContent=ACTS[a][0];split($('.tc-t',card),ACTS[a][1]);$('.tc-y',card).textContent=YEARS[a];
  card.classList.remove('out');card.classList.add('on');
}
function hideCard(){card.classList.add('out');setTimeout(()=>card.classList.remove('on','out'),900)}

/* ───────────── page change through the record ───────────── */
let busy=false;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function pulse(key,from,to,ms,ease){return new Promise(res=>{const t0=performance.now();const e=ease||(t=>1-Math.pow(1-t,3));
  (function step(now){const t=clamp((now-t0)/ms,0,1);S[key]=from+(to-from)*e(t);if(t<1)requestAnimationFrame(step);else res()})(t0)})}
function needleDrop(){
  T.cue=0;SPR.lift=[5.6,1];T.lift=0;
  return new Promise(res=>{const t0=performance.now();(function chk(){
    if(S.lift<.04||performance.now()-t0>1600){SPR.lift=[13,.62];FX.drop();S.burst=1;pulse('shake',.8,0,480);pulse('ripple',0,1,1300,t=>1-Math.pow(1-t,2));pulse('rippleA',.9,0,1300);pulse('flash',.75,0,850);T.glow=1;T.rpm=78;res()}
    else requestAnimationFrame(chk)})()})
}
/* tween any numeric fields of an object; resolves when done */
const E={in3:t=>t*t*t,out3:t=>1-Math.pow(1-t,3),outExpo:t=>t>=1?1:1-Math.pow(2,-10*t),inOut4:t=>t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2};
function tw(o,to,ms,ease){const from={};for(const k in to)from[k]=o[k];return new Promise(res=>{const t0=performance.now();
  (function step(now){const t=clamp((now-t0)/ms,0,1),e=ease(t);for(const k in to)o[k]=from[k]+(to[k]-from[k])*e;if(t<1)requestAnimationFrame(step);else res()})(t0)})}
const OFF_IN={dx:-1500,dy:-760,dz:460,tilt:58,o:0};
/* a new pressing arrives: it flies in spinning, lands on the mat with a small bounce */
async function dropIn(key,ms){
  deck.disc(key);
  Object.assign(S.b,OFF_IN,{rot:S.rot+90,spin:1100});S.nxt=key;
  tw(S.b,{o:1},ms*.35,E.out3);
  await tw(S.b,{dx:0,dy:0,dz:0,tilt:0},ms,E.outExpo);
  S.b.spin=0;S.cur=key;S.rot=S.b.rot;S.rpm=170;Object.assign(S.a,{dx:0,dy:0,dz:0,tilt:0,o:1});S.nxt=null;
  FX.hit();S.burst=0;pulse('shake',.7,0,420);T.rpm=78;
  await tw(S.a,{dz:9},120,E.out3);await tw(S.a,{dz:0},200,t=>t*t);
}
let want=null;
async function goReel(next,swap){
  busy=true;want=null;document.body.classList.add('turning');
  FX.lift();T.rpm=78;
  setTimeout(()=>{FX.swish();showCard(next)},520);
  const from=Reel.cur||act;
  const landAt=setTimeout(()=>{},0);
  await Reel.swap(from,next,()=>{swap();setAct(next,false);sy=sTarget=0;lastY=0;
    setTimeout(()=>{FX.hit();pulse('shake',.4,0,300)},740);setTimeout(hideCard,500);setTimeout(()=>FX.drop(),1150)});
  clearTimeout(landAt);
  document.body.classList.remove('turning');busy=false;
  reveal();
  /* a page picked while the record was turning plays after this one, once */
  if(want){const w=want;want=null;if(w.next!==act)goReel(w.next,w.swap);else w.swap()}
}
async function go(next,swap){
  if(Reel.ok&&!RM){if(busy){want={next,swap};return}return goReel(next,swap)}
  if(RM||!built){swap();setAct(next,true);S.cur=next;return}
  if(busy){swap();setAct(next,true);S.cur=next;return}
  busy=true;document.body.classList.add('turning');
  /* 1 · the cue lever rises, the needle comes up and the arm swings away */
  T.cue=1;await wait(120);
  FX.lift();T.lift=1;T.glow=0;
  await wait(220);T.armA=deck.G.rest.a;
  /* 2 · anticipation: the disk spins up and the camera leans back */
  T.rpm=240;T.s=base.s*.92;T.ax=base.ax+6;
  await wait(380);
  /* 3 · the old pressing lifts off and flies out of frame; the title card cuts in */
  FX.swish();showCard(next);
  await tw(S.a,{dz:300,dx:1500,dy:420,tilt:60},620,E.in3);S.a.o=0;
  swap();setAct(next,false);sy=sTarget=0;lastY=0;
  /* 4 · the camera settles on the new page's angle while the new pressing flies in */
  feel('firm');aim(base,{scrollAz:-12,close:0});
  await dropIn(next,900);
  hideCard();
  /* 5 · the arm swings to the track and the needle drops */
  T.armA=deck.trackAngle(next,0);
  await wait(560);await needleDrop();
  document.body.classList.remove('turning');busy=false;
  reveal();
}
function setAct(a,instant){
  act=a;if(instant&&built){S.cur=a;Object.assign(S.a,{dx:0,dy:0,dz:0,tilt:0,o:1});S.nxt=null}base=PR[a]||PR.home;document.body.dataset.act=a;collectPar();
  if(instant&&Reel.ok)Reel.loop(a);
  if(instant){aim(base,{scrollAz:-12});T.armA=deck.trackAngle(a,0);T.lift=0;T.cue=0;T.glow=1;reveal()}
}
function reveal(){document.dispatchEvent(new CustomEvent('cinema:settled',{detail:{act}}))}

/* ───────────── the end of the opening: from the label to the whole deck ───────────── */
let landed=false;
function land(){
  if(landed)return;
  if(!reelReady&&!built&&!Reel.ok){pendingLand=true;return}
  if(Reel.ok){landed=true;if(RM){Reel.loop(act);reveal();return}Reel.land(act).then(reveal);setTimeout(()=>FX.drop(),1150);return}
  if(!built){pending=true;return}
  landed=true;S.cur=act;
  if(RM){aim(base);T.armA=deck.trackAngle(act,0);T.lift=0;T.cue=0;snap();return}
  /* the opening ends on an empty mat; her disk flies in and the needle drops */
  aim(base,{scrollAz:-12,close:0});T.s=base.s*.9;T.lift=1;T.armA=deck.G.rest.a;T.dim=0;snap();
  S.a.o=0;pulse('flash',.8,0,1200);
  feel('slow');aim(base,{scrollAz:-12,close:0});
  setTimeout(()=>{dropIn(act,1100).then(()=>{T.armA=deck.trackAngle(act,0);return wait(650)}).then(needleDrop).then(()=>{feel('firm');reveal()})},350);
}
let pending=false,reelReady=false,pendingLand=false;

/* ───────────── start ───────────── */
function build(){
  const names=[...new Set(Object.values(deck.DISCS).map(d=>d.photo))],photos={};
  const loads=names.map(n=>new Promise(r=>{const im=new Image();im.decoding='async';im.onload=()=>{photos[n]=im;r()};im.onerror=r;im.src='img/'+n+'.webp'}));
  /* photographic plates of each disk, rendered offline; the phone set is used on tall screens */
  const plates={d:{},m:{}},L=(innerWidth<760||innerWidth/innerHeight<.8)?'m':'d';
  const pl=[...deck.ORDER,'mat'].map(k=>new Promise(r=>{const im=new Image();im.decoding='async';im.onload=()=>{plates[L][k]=im;r()};im.onerror=r;im.src='img/plates/'+L+'-'+k+'.webp'}));
  const other=L==='d'?'m':'d';
  const fonts=document.fonts?Promise.race([document.fonts.load('600 25px Oswald'),wait(1500)]):Promise.resolve();
  Promise.all([Promise.race([Promise.all(loads.concat(pl)),wait(6000)]),fonts]).then(()=>{
    /* the other layout loads quietly, for rotation or resizing */
    [...deck.ORDER,'mat'].forEach(k=>{const im=new Image();im.onload=()=>{plates[other][k]=im};im.src='img/plates/'+other+'-'+k+'.webp'});
    deck.S.cur=act;deck.build({photos,plates});built=true;cv.classList.add('on');
    if(pending){pending=false;land()}
    /* press the other disks while the visitor is still watching the opening */
    const rest=deck.ORDER.filter(k=>!deck.ready(k));(function next(){const k=rest.shift();if(!k)return;
      (window.requestIdleCallback||(f=>setTimeout(f,120)))(()=>{deck.disc(k);setTimeout(next,60)})})();
  }).catch(e=>{console.error('deck',e)});
}
aim(PR.home,{scrollAz:-12});T.lift=1;T.armA=deck.G.rest.a;T.rpm=78;snap();
hookUI();requestAnimationFrame(frame);
/* the opening film downloads first; the disk clips wait for it, and the rest of them wait for the opening to end */
const introGate=window.__intro?Promise.race([window.__intro,wait(15000)]):Promise.resolve();
const afterIntro=f=>{if(!document.body.classList.contains('intro-on'))f();else document.addEventListener('intro:done',()=>setTimeout(f,2500),{once:true})};
introGate.then(()=>Reel.init()).then(ok=>{
  if(ok){reelReady=true;if(pendingLand){pendingLand=false;land()}else if(!document.body.classList.contains('intro-on'))Reel.loop(act);
    afterIntro(()=>Reel.prefetch())}
  else{if(pendingLand){pendingLand=false;pending=true}build()}
});

window.Cinema={go,setAct,land,deck,S,T,FX,get busy(){return busy},refresh:collectPar};
})();
