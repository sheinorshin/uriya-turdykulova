/* Үрия Тұрдықұлова — the record behind the whole site.
   One big disk on half the screen, spinning; every page has its own pressing:
   its own vinyl colour, label colour and photograph of her in the centre.
   Materials are painted pixel by pixel once per disk (grooves, label paper, foil print);
   light is added every frame so the groove reflections stay with the lamp while the disk turns.
   Works in the browser and in Node (for frame checks) through the env argument. */
(function(root){
'use strict';
const TAU=Math.PI*2, D2R=Math.PI/180;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* ── noise ── */
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const PERM=(()=>{const r=rng(1910),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}const q=new Uint8Array(512);for(let i=0;i<512;i++)q[i]=p[i&255];return q})();
function n2(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),X=xi&255,Y=yi&255;
  const a=PERM[PERM[X]+Y],b=PERM[PERM[X+1]+Y],c=PERM[PERM[X]+Y+1],d=PERM[PERM[X+1]+Y+1];return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)/255}
function fbm(x,y,o){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*n2(x*f,y*f);f*=2.03;a*=.5}return s}
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

/* ── geometry (record radius 500 units) ── */
const G={
  R:500, label:166, portrait:104, mat:512,
  P:{x:400,y:-640}, L:770,
  armZ:40, liftZ:56, recZ:14, thick:3.2,
  rest:{a:18},
  tracks:{home:482,omir:448,sakhna:390,maidan:330,oralu:270,muragat:212},
  gaps:[468,418,358,298,240,186]
};
const ORDER=['home','omir','sakhna','maidan','oralu','muragat'];
/* the photographic plates were rendered from these cameras (see plate.py) */
const PLATE={d:{W:1920,H:1080,cx:1536,cy:572.4,sc:1.152,ax:36,az:-10,anchor:.78},
             m:{W:828,H:1792,cx:563,cy:1505,sc:.958,ax:36,az:-10,anchor:.68}};

/* every page has its own pressing */
const DISCS={
  home:   {vinyl:[11,11,12],clear:0, label:['#b0162a','#7a0b16'], ink:'gold', photo:'portrait-medals', fx:.41,fy:.33,fw:.78,
           top:'ҮРИЯ ТҰРДЫҚҰЛОВА', bot:'ҚАЗАҚ КСР ХАЛЫҚ ӘРТІСІ  ·  1910 — 1992', mark:'ПРОЛОГ', no:'№ 1939'},
  omir:   {vinyl:[96,46,10],clear:.55, label:['#f3e8cc','#ddc99a'], ink:'brown', photo:'zhalbyr-1945', fx:.5,fy:.2,fw:.42,
           top:'ӨМІР ЖОЛЫ', bot:'ҚАПЛАНБЕК · МӘСКЕУ · АЛМА-АТА  ·  1910 — 1950', mark:'I ПЕРДЕ', no:'№ 1931'},
  sakhna: {vinyl:[128,8,24],clear:.6, label:['#1d1b1a','#0f0e0d'], ink:'gold', photo:'chio-chio-san', fx:.43,fy:.44,fw:.42,
           top:'САХНА', bot:'КАРМЕН · ҚАМҚА · АҚЖҮНІС · ЧИО-ЧИО-САН', mark:'II ПЕРДЕ', no:'№ 1934'},
  maidan: {vinyl:[44,52,24],clear:.45, label:['#a3955f','#7d7042'], ink:'cream', photo:'kamka-1943', fx:.58,fy:.36,fw:.46,
           top:'МАЙДАН', bot:'С.-З. МАЙДАНЫ · 64 КОНЦЕРТ  ·  1941 — 1945', mark:'III ПЕРДЕ', no:'№ 1942'},
  oralu:  {vinyl:[14,26,70],clear:.55, label:['#e6e9ee','#b8bfc9'], ink:'navy', photo:'karlygash-abai', fx:.55,fy:.25,fw:.44,
           top:'ҮНСІЗ ЖЫЛДАР', bot:'1950 · ҚАРАҒАНДЫ · 1975 · АҚТАЛУ', mark:'IV ПЕРДЕ', no:'№ 1975'},
  muragat:{vinyl:[24,22,20],clear:0, marble:1, label:['#f6dd96','#c99d45'], ink:'black', photo:'carmen-fan', fx:.35,fy:.19,fw:.3,
           top:'МҰРАҒАТ', bot:'АЛТЫН ҚОР · ФОТО · ДЫБЫС · ҚҰЖАТ', mark:'V ПЕРДЕ', no:'№ 1992'}
};
const INK={gold:['#8a6420','#f6e2a2','#c79a42','#fff0c4','#9c7428'],brown:['#3a2208','#6b4518','#4a2c0c','#7a5020','#3a2208'],
  cream:['#d8cfa8','#fff6d8','#cbbf90','#fffbe8','#b9ad7e'],navy:['#0d1a3a','#24396b','#132552','#2e4a85','#0d1a3a'],black:['#0e0b06','#2c2414','#140f08','#3a2e18','#0e0b06']};

function armAngle(r){
  const {P,L}=G, dx=-P.x, dy=-P.y, d=Math.hypot(dx,dy), ux=dx/d, uy=dy/d;
  const a=(L*L-r*r+d*d)/(2*d), h=Math.sqrt(Math.max(0,L*L-a*a));
  const c1={x:P.x+a*ux-h*uy,y:P.y+a*uy+h*ux}, c2={x:P.x+a*ux+h*uy,y:P.y+a*uy-h*ux};
  const ang=c=>Math.atan2(c.y-P.y,c.x-P.x)/D2R, A1=ang(c1),A2=ang(c2);
  const df=A=>Math.abs(((A-G.rest.a)%360+540)%360-180);
  return df(A1)<df(A2)?A1:A2;
}
const PRESETS={
  home:   {x:.30,y:.03,ax:36,az:-10,s:1.12},
  omir:   {x:.31,y:.05,ax:40,az:-16,s:1.15},
  sakhna: {x:.29,y:.01,ax:32,az:-4, s:1.18},
  maidan: {x:.31,y:.06,ax:44,az:-20,s:1.12},
  oralu:  {x:.30,y:.04,ax:38,az:-12,s:1.14},
  muragat:{x:.29,y:.02,ax:34,az:-8, s:1.10},
  label:  {x:0,y:0,ax:0,az:0,s:0}
};

function makeDeck(env){
  const {createCanvas}=env;
  const S={x:.3,y:.03,ax:36,az:-10,s:1.12, rot:0, rpm:78, lift:1, armA:G.rest.a,
    shake:0, ripple:0, rippleA:0, flash:0, dim:0, scrollAz:0, mx:0, my:0, glow:0, beam:1, warm:0, fog:0, close:0, cue:1, burst:0,
    cur:'home', nxt:null,
    a:{dx:0,dy:0,dz:0,tilt:0,o:1}, b:{dx:-1800,dy:-900,dz:400,tilt:30,o:0,rot:0,spin:0}};
  let W=1,H=1,dpr=1,cv=null,ctx=null,tex=null,phase=0,strobe=0,assets=null,plates=null,pTop=null,pUnder=null,pFade=1;
  const mobile=()=>W<760;

  /* ───────────── materials ───────────── */
  const Q=()=>env.quality||(mobile()?.62:1);
  function build(a){
    assets=a||{};
    plates=assets.plates||null;
    tex={discs:{}};const t0=Date.now();
    tex.rings=ringsTex(Math.round(900*Q()+200));
    tex.dots=dotsTex(Math.round(800*Q()+200));
    tex.arm=armTex(Q(),false); tex.armSh=armTex(Q(),true);
    tex.bokeh=bokehTex(); tex.flare=flareTex();
    tex.sheen=createCanvas(tex.rings.c.width,tex.rings.c.height);
    disc(S.cur);
    tex.ms=Date.now()-t0;
  }
  function disc(key){if(!tex)return null;if(!tex.discs[key]){const t=recordTex(DISCS[key]||DISCS.home,Math.round(1300*Q()+300));t.live=liveTex(t);tex.discs[key]=t}return tex.discs[key]}
  /* what turns on top of a photographic plate: the label, dust specks, and marble veins (they turn with the disk) */
  function liveTex(t){
    const D=t.D,T=t.T,k=t.k,C=T/2,c=createCanvas(T,T),g=c.getContext('2d');
    if(D.marble){const im=g.createImageData(T,T),d=im.data;
      for(let y=0;y<T;y++)for(let x=0;x<T;x++){const dx=(x-C+.5)/k,dy=(y-C+.5)/k,r=Math.hypot(dx,dy);if(r>G.R-1||r<G.label)continue;
        const m=fbm(dx*.004+fbm(dx*.006,dy*.006,3)*2.2,dy*.004+fbm(dy*.006,dx*.006,3)*2.2,5);
        const v=clamp(((1-sm(0,.022,Math.abs(m-.5)))*.85+(1-sm(0,.012,Math.abs(m-.42)))*.5)*1.2,0,1);
        if(v<.02)continue;const i=(y*T+x)*4;d[i]=196;d[i+1]=140;d[i+2]=60;d[i+3]=v*105}
      g.putImageData(im,0,0)}
    g.save();g.beginPath();g.arc(C,C,(G.label+.5)*k,0,TAU);g.clip();g.drawImage(t.c,0,0);g.restore();
    g.translate(C,C);g.scale(k,k);
    for(let i=0;i<120;i++){const a=hash(i+.3)*TAU,r=G.label+20+hash(i+9.1)*(G.R-G.label-30);g.fillStyle=`rgba(255,248,236,${.06+hash(i*2.7)*.22})`;
      g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,.35+hash(i*4.4)*.9,0,TAU);g.fill()}
    g.lineCap='round';[[30,-18,402,.4,1.05,.10],[-60,40,300,3.3,3.7,.06]].forEach(([x,y,r,a0,a1,al])=>{g.strokeStyle=`rgba(255,244,228,${al})`;g.lineWidth=.6;g.beginPath();g.arc(x,y,r,a0,a1);g.stroke()});
    return c;
  }
  function ready(key){return !!(tex&&tex.discs[key])}
  function px(T,fn){const c=createCanvas(T,T),g=c.getContext('2d'),im=g.createImageData(T,T),d=im.data;fn(d,T);g.putImageData(im,0,0);return {c,g}}

  /* groove profile along the radius */
  const GR=new Float32Array(Math.ceil(G.R*8)+8);
  (function(){for(let i=0;i<GR.length;i++){const r=i/8;
    const e=.55+.45*Math.sin(r*.071+1.1)*Math.sin(r*.0131+.4)+.15*(fbm(r*.05,3.3,3)-.5);
    let v=e*(.55+.45*hash(Math.floor(r*5)));
    for(const g of G.gaps){const d=Math.abs(r-g);if(d<5)v*=sm(1.5,5,d)*.9+(d<1.2?0:.1)}
    if(r>G.R-5||r<G.label+8)v*=.15;
    GR[i]=clamp(v,0,1)}})();
  const groove=r=>GR[Math.min(GR.length-1,Math.max(0,r*8|0))];

  function recordTex(D,T){
    const k=T/(2*G.R+8),C=T/2,[vr,vg,vb]=D.vinyl,cl=D.clear||0,lab=D.label.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
    const {c,g}=px(T,(d,T)=>{
      for(let y=0;y<T;y++)for(let x=0;x<T;x++){
        const dx=(x-C+.5)/k,dy=(y-C+.5)/k,r=Math.hypot(dx,dy),i=(y*T+x)*4;
        if(r>G.R+.5){d[i+3]=0;continue}
        let R_,G_,B_;
        if(r>G.label){
          const gv=groove(r),ang=Math.atan2(dy,dx);
          const micro=(hash(Math.floor(r*13)+.37)-.5)*.5*gv+(n2(ang*40,r*.9)-.5)*.25*gv;
          let f=.82+gv*.28+micro+cl*.25*sm(G.label,G.R,r);
          if(D.marble){const m=fbm(dx*.004+fbm(dx*.006,dy*.006,3)*2.2,dy*.004+fbm(dy*.006,dx*.006,3)*2.2,5),s_=(1-sm(0,.022,Math.abs(m-.5)))*.85+(1-sm(0,.012,Math.abs(m-.42)))*.5;
            R_=lerp(vr,150,s_)*f;G_=lerp(vg,116,s_)*f;B_=lerp(vb,60,s_)*f}
          else{R_=vr*f;G_=vg*f;B_=vb*f}
          if(r>G.R-2.6){const e=(r-(G.R-2.6))/2.6;R_=lerp(R_,R_*1.8+30,e);G_=lerp(G_,G_*1.8+30,e);B_=lerp(B_,B_*1.8+30,e)}
          if(r<G.label+3){R_*=.6;G_*=.6;B_*=.6}
        }else{
          const f=fbm(dx*.08,dy*.08,3),fib=n2(dx*.9,dy*.07)*.5+n2(dx*.07,dy*.9)*.5,t=r/G.label,edgeF=1-.22*sm(.7,1,t);
          const c0=lab[0],c1=lab[1],mix=t*.8,m=.86+.22*f;
          R_=(lerp(c0[0],c1[0],mix)*m+fib*8)*edgeF;G_=(lerp(c0[1],c1[1],mix)*m+fib*6)*edgeF;B_=(lerp(c0[2],c1[2],mix)*m+fib*5)*edgeF;
        }
        d[i]=clamp(R_,0,255);d[i+1]=clamp(G_,0,255);d[i+2]=clamp(B_,0,255);d[i+3]=255*clamp(G.R+.5-r,0,1);
      }});
    g.translate(C,C);g.scale(k,k);
    for(let i=0;i<120;i++){const a=hash(i+.3)*TAU,r=G.label+20+hash(i+9.1)*(G.R-G.label-30);g.fillStyle=`rgba(255,248,236,${.10+hash(i*2.7)*.35})`;
      g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,.35+hash(i*4.4)*.9,0,TAU);g.fill()}
    g.lineCap='round';
    [[30,-18,402,.4,1.05,.16],[-60,40,300,3.3,3.7,.09],[10,25,446,4.7,5.0,.07]].forEach(([x,y,r,a0,a1,al])=>{g.strokeStyle=`rgba(255,244,228,${al})`;g.lineWidth=.6;g.beginPath();g.arc(x,y,r,a0,a1);g.stroke()});
    const ik=INK[D.ink]||INK.gold,foil=g.createLinearGradient(-G.label,-G.label,G.label,G.label);
    [0,.3,.5,.7,1].forEach((o,i)=>foil.addColorStop(o,ik[i]));
    const shade=D.ink==='gold'||D.ink==='cream'?'rgba(20,0,4,.55)':'rgba(255,255,255,.35)';
    const ring=(r,w)=>{g.lineWidth=w;g.strokeStyle=shade;g.beginPath();g.arc(.6,.8,r,0,TAU);g.stroke();g.strokeStyle=foil;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()};
    ring(G.label-6,2);ring(G.label-10,.7);ring(G.portrait+7,1.2);
    const long=[...D.top].length>12;
    arcText(g,D.top,G.label-24,-Math.PI/2,`600 ${long?20:24}px Oswald`,foil,shade,long?5:9);
    arcText(g,D.bot,G.label-20,Math.PI/2,'500 10.5px Oswald',foil,shade,2.2,true);
    g.save();g.font='500 8px Oswald';g.textAlign='center';g.textBaseline='middle';g.fillStyle=foil;
    g.save();g.rotate(1.25);g.translate(0,-(G.label-24));g.fillText(D.mark,0,0);g.restore();
    g.save();g.rotate(-1.25);g.translate(0,-(G.label-24));g.fillText(D.no,0,0);g.restore();g.restore();
    const im=assets&&assets.photos&&assets.photos[D.photo];
    if(im&&im.width){g.save();g.beginPath();g.arc(0,0,G.portrait,0,TAU);g.clip();
      const iw=im.width,ih=im.height,sc=(G.portrait*2)/(D.fw*iw);
      try{g.filter='grayscale(1) sepia(.55) contrast(1.15) brightness(.98)'}catch(e){}
      g.drawImage(im,-D.fx*iw*sc,-D.fy*ih*sc,iw*sc,ih*sc);g.filter='none';
      const gr=g.createRadialGradient(0,0,G.portrait*.55,0,0,G.portrait);gr.addColorStop(0,'rgba(40,20,10,0)');gr.addColorStop(1,'rgba(30,12,6,.55)');
      g.fillStyle=gr;g.fillRect(-G.portrait,-G.portrait,G.portrait*2,G.portrait*2);g.restore();}
    ring(G.portrait,2.2);
    g.fillStyle='rgba(8,6,6,.9)';g.beginPath();g.arc(0,0,3.6,0,TAU);g.fill();
    return {c,k,T,D};
  }
  function arcText(g,txt,r,mid,font,col,shade,track,bottom){
    g.save();g.font=font;g.textAlign='center';g.textBaseline='middle';
    const chars=[...txt],w=chars.map(ch=>g.measureText(ch).width+track),tot=w.reduce((a,b)=>a+b,0);
    let a=bottom?mid+tot/r/2:mid-tot/r/2;
    chars.forEach((ch,i)=>{const da=w[i]/r,ac=bottom?a-da/2:a+da/2;g.save();g.rotate(ac);g.translate(r,0);g.rotate(bottom?-Math.PI/2:Math.PI/2);
      g.fillStyle=shade;g.fillText(ch,.7,.9);g.fillStyle=col;g.fillText(ch,0,0);g.restore();a=bottom?a-da:a+da});
    g.restore();
  }
  function ringsTex(T){
    const k=T/(2*G.R),C=T/2;
    return Object.assign(px(T,(d,T)=>{for(let y=0;y<T;y++)for(let x=0;x<T;x++){const r=Math.hypot(x-C+.5,y-C+.5)/k,i=(y*T+x)*4;
      let a=0;if(r>G.label+6&&r<G.R-1)a=.18+.82*groove(r)*(.75+.25*hash(Math.floor(r*13)));
      d[i]=255;d[i+1]=246;d[i+2]=232;d[i+3]=a*255}}),{k});
  }
  function dotsTex(T){
    const c=createCanvas(T,T),g=c.getContext('2d'),k=T/(2*(G.mat+8));g.translate(T/2,T/2);g.scale(k,k);
    for(let i=0;i<120;i++){g.save();g.rotate(i/120*TAU);g.fillStyle='rgba(30,26,22,.9)';g.fillRect(G.mat+1.5,-2,3.6,4);g.restore()}
    return {c,k};
  }
  function armTex(q,shadow){
    const L=G.L,x0=-200,x1=L+70,y0=-90,y1=90,k=.85*q+.3,pad=shadow?40:0;
    const c=createCanvas(Math.round((x1-x0+pad*2)*k),Math.round((y1-y0+pad*2)*k)),g=c.getContext('2d');
    g.scale(k,k);g.translate(-x0+pad,-y0+pad);
    const chrome=(ya,yb)=>{const gr=g.createLinearGradient(0,ya,0,yb);gr.addColorStop(0,'#1d1c1a');gr.addColorStop(.18,'#8b877f');gr.addColorStop(.3,'#ffffff');gr.addColorStop(.38,'#d9d4ca');gr.addColorStop(.62,'#3e3b37');gr.addColorStop(.85,'#a9a49a');gr.addColorStop(1,'#2a2825');return gr};
    if(shadow)g.filter='blur(16px)';
    const F=f=>{g.fillStyle=shadow?'#000':f};
    F(chrome(-46,46));rr(g,-190,-44,108,88,12);g.fill();
    if(!shadow){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;for(let i=0;i<20;i++){g.beginPath();g.moveTo(-184+i*5,-44);g.lineTo(-184+i*5,44);g.stroke()}
      const gold=g.createLinearGradient(0,-44,0,44);gold.addColorStop(0,'#6b4a14');gold.addColorStop(.3,'#fff0c4');gold.addColorStop(1,'#8a6420');
      g.fillStyle=gold;g.fillRect(-92,-44,7,88);g.fillStyle='#111';g.fillRect(-82,-16,12,32)}
    const bend=x=>x>L*.55?Math.sin((x-L*.55)/(L*.4)*Math.PI)*10:0;
    F(chrome(-12,12));g.beginPath();g.moveTo(-60,-11);
    for(let x=-60;x<=L-140;x+=10)g.lineTo(x,-11+bend(x));
    for(let x=L-140;x>=-60;x-=10)g.lineTo(x,11+bend(x));g.closePath();g.fill();
    F(shadow?'#000':'#141312');g.beginPath();g.moveTo(L-150,-22);g.lineTo(L+34,-30);g.lineTo(L+46,30);g.lineTo(L-150,22);g.closePath();g.fill();
    if(!shadow){let gr=g.createLinearGradient(0,-30,0,30);gr.addColorStop(0,'#45423e');gr.addColorStop(.35,'#e9e4da');gr.addColorStop(.55,'#8c877e');gr.addColorStop(1,'#2a2825');g.fillStyle=gr;
      g.beginPath();g.moveTo(L-142,-17);g.lineTo(L+26,-23);g.lineTo(L+31,23);g.lineTo(L-142,17);g.closePath();g.fill();
      ['#c0392b','#e8e2d4','#2e7d32','#1f4e9a'].forEach((col,i)=>{g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();g.moveTo(L-130,-7+i*4.6);g.bezierCurveTo(L-100,-14+i*7,L-80,-10+i*6,L-58,-9+i*6);g.stroke()});
      gr=g.createLinearGradient(0,-15,0,15);gr.addColorStop(0,'#5e0a12');gr.addColorStop(.4,'#b51c2a');gr.addColorStop(1,'#3d050b');
      g.fillStyle=gr;rr(g,L-58,-15,66,30,3);g.fill();g.fillStyle='#f4dc9a';g.font='600 11px Oswald';g.textAlign='center';g.textBaseline='middle';g.fillText('ҮТ',L-25,1)}
    F(chrome(18,62));g.beginPath();g.moveTo(L-30,22);g.quadraticCurveTo(L-8,66,L+36,61);g.lineTo(L+36,53);g.quadraticCurveTo(L-4,55,L-20,22);g.closePath();g.fill();
    const gr=g.createRadialGradient(-16,-18,3,0,0,58);gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#b4afa5');gr.addColorStop(.8,'#3a3833');gr.addColorStop(1,'#15140f');
    F(gr);g.beginPath();g.arc(0,0,52,0,TAU);g.fill();
    if(!shadow){const gold=g.createLinearGradient(-40,-40,40,40);gold.addColorStop(0,'#fff0c4');gold.addColorStop(.5,'#8a6420');gold.addColorStop(1,'#f2d58a');
      g.strokeStyle=gold;g.lineWidth=3;g.beginPath();g.arc(0,0,40,0,TAU);g.stroke();g.fillStyle='#111';g.beginPath();g.arc(0,0,15,0,TAU);g.fill();
      g.fillStyle='#f4dc9a';g.beginPath();g.arc(L,0,3.2,0,TAU);g.fill()}
    g.filter='none';
    return {c,k,x0:x0-pad,y0:y0-pad};
  }
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  function bokehTex(){const c=createCanvas(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,'rgba(255,220,160,.40)');gr.addColorStop(.6,'rgba(255,210,150,.16)');gr.addColorStop(.82,'rgba(255,200,140,.30)');gr.addColorStop(.88,'rgba(255,200,140,0)');
    g.fillStyle=gr;g.fillRect(0,0,128,128);return c}
  function flareTex(){const c=createCanvas(512,64),g=c.getContext('2d');let gr=g.createLinearGradient(0,0,512,0);
    gr.addColorStop(0,'rgba(255,190,110,0)');gr.addColorStop(.5,'rgba(255,236,200,1)');gr.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=gr;g.fillRect(0,28,512,8);
    gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.5,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');
    g.globalCompositeOperation='destination-out';g.fillStyle=gr;g.fillRect(0,0,512,64);return c}

  /* ───────────── per frame ───────────── */
  const dust=[];for(let i=0;i<90;i++)dust.push({x:Math.random(),y:Math.random(),z:Math.random(),v:.004+Math.random()*.012,p:Math.random()*9});
  const bok=[];for(let i=0;i<6;i++)bok.push({x:Math.random(),y:Math.random(),r:.05+Math.random()*.1,d:.4+Math.random()*1.4,a:.2+Math.random()*.4});
  const puffs=[];
  function fit(){return Math.min(W/1500,H/1050)}
  function cam(){
    let x=S.x,y=S.y,s=S.s;
    if(mobile()){const k=clamp(1-S.close,0,1);x=lerp(S.x,.18,k);y=lerp(S.y,.34,k);s=lerp(S.s,S.s*1.55,k)}
    const t=phase,sh=S.shake;
    const jx=sh*(Math.sin(t*61)+Math.sin(t*37))*6, jy=sh*(Math.sin(t*53)+Math.cos(t*29))*6;
    const bx=Math.sin(t*.31)*3+Math.sin(t*.17)*2, by=Math.cos(t*.23)*2.4;
    const ax=clamp(S.ax+S.my*3+Math.sin(t*.13)*.6,0,82)*D2R, az=(S.az+S.scrollAz+S.mx*4+Math.sin(t*.11)*.5)*D2R, sc=s*fit();
    return {cx:W/2+x*W+jx+bx+S.mx*-10, cy:H/2+y*H+jy+by+S.my*-6, ax, az, sc, ca:Math.cos(ax), sa:Math.sin(ax), co:Math.cos(az), si:Math.sin(az)};
  }
  function setPlane(c,z,ox,oy){ox=ox||0;oy=oy||0;const X=c.cx+c.sc*(c.co*ox-c.si*oy),Y=c.cy+c.sc*c.ca*(c.si*ox+c.co*oy)-z*c.sc*c.sa;
    ctx.setTransform(dpr*c.sc*c.co, dpr*c.sc*c.ca*c.si, -dpr*c.sc*c.si, dpr*c.sc*c.ca*c.co, dpr*X, dpr*Y)}
  function toScreen(c,x,y,z){return {x:c.cx+c.sc*(c.co*x-c.si*y), y:c.cy+c.sc*c.ca*(c.si*x+c.co*y)-z*c.sc*c.sa}}
  const LX=-.55,LY=.83;
  function edge(c,ox,oy,r,z0,z1,col,n){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,am=(a0+a1)/2,nx=Math.cos(am),ny=Math.sin(am);
      const vy=c.si*nx+c.co*ny;if(vy<=0)continue;const vx=c.co*nx-c.si*ny,dif=Math.max(0,vx*LX+vy*LY),sh=.3+.7*dif+Math.pow(dif,16)*.6;
      const A=toScreen(c,ox+Math.cos(a0)*r,oy+Math.sin(a0)*r,z1),B=toScreen(c,ox+Math.cos(a1)*r,oy+Math.sin(a1)*r,z1),Bb=toScreen(c,ox+Math.cos(a1)*r,oy+Math.sin(a1)*r,z0),Ab=toScreen(c,ox+Math.cos(a0)*r,oy+Math.sin(a0)*r,z0);
      ctx.fillStyle=`rgb(${clamp(col[0]*sh,0,255)|0},${clamp(col[1]*sh,0,255)|0},${clamp(col[2]*sh,0,255)|0})`;
      ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.lineTo(Bb.x,Bb.y);ctx.lineTo(Ab.x,Ab.y);ctx.closePath();ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.7;ctx.stroke()}
  }
  function drawDisc(c,key,o,rot,la){
    const t=disc(key);if(!t)return;
    const z=G.recZ+o.dz, rs=G.R+4, op=o.o==null?1:o.o;
    const v=t.D.vinyl;
    /* a disk in the air throws a soft shadow on the mat */
    if(o.dz>2){setPlane(c,G.recZ-G.thick,o.dx+o.dz*.35,o.dy+o.dz*.5);ctx.save();ctx.globalAlpha=op*clamp(1-o.dz/600,0,1)*.7;
      ctx.shadowColor='rgba(0,0,0,1)';ctx.shadowBlur=Math.max(4,(20+o.dz*.25)*c.sc*dpr);ctx.fillStyle='rgba(0,0,0,.85)';
      ctx.beginPath();ctx.ellipse(0,0,G.R*.96,G.R*.96*Math.max(.1,Math.cos((o.tilt||0)*D2R)),0,0,TAU);ctx.fill();ctx.restore()}
    if(op>.98&&!o.tilt)edge(c,o.dx,o.dy,G.R,z-G.thick,z,[v[0]*2.2+30,v[1]*2.2+30,v[2]*2.2+30],96);
    setPlane(c,z,o.dx,o.dy);
    if(o.tilt)ctx.transform(1,0,0,Math.max(.05,Math.cos(o.tilt*D2R)),0,0);
    ctx.globalAlpha=op;
    ctx.save();ctx.rotate(rot*D2R);ctx.drawImage(t.c,-rs,-rs,rs*2,rs*2);
    const blur=clamp((S.rpm-130)/140,0,1);
    if(blur>0){for(let i=1;i<=8;i++){ctx.globalAlpha=blur*.13*op;ctx.rotate(-S.rpm*.011*D2R);ctx.drawImage(t.c,-rs,-rs,rs*2,rs*2)}}
    ctx.restore();ctx.globalAlpha=1;
    const sh=tex.sheen,sg=sh.getContext('2d'),T=sh.width;
    sg.globalCompositeOperation='copy';sg.drawImage(tex.rings.c,0,0);sg.globalCompositeOperation='destination-in';
    let gr;
    if(sg.createConicGradient){gr=sg.createConicGradient(la,T/2,T/2);
      [[0,0],[.045,.02],[.075,.62],[.09,.9],[.105,.5],[.14,.04],[.25,0],[.52,0],[.565,.03],[.59,.5],[.605,.7],[.625,.3],[.66,.02],[.75,0],[1,0]].forEach(([q,a])=>gr.addColorStop(q,`rgba(255,255,255,${a})`))}
    else{gr=sg.createLinearGradient(0,0,T,T);gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.6)');gr.addColorStop(.55,'rgba(255,255,255,0)')}
    sg.fillStyle=gr;sg.fillRect(0,0,T,T);sg.globalCompositeOperation='source-over';
    const cl=t.D.clear||0;
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.5+.15*cl)*(.55+.45*S.beam)*op;
    ctx.drawImage(sh,-G.R,-G.R,G.R*2,G.R*2);
    if(ctx.createConicGradient){ctx.globalAlpha=.10*op;gr=ctx.createConicGradient(la+.05,0,0);
      [[0,'rgba(0,0,0,0)'],[.06,'rgba(120,60,255,1)'],[.08,'rgba(60,200,255,1)'],[.1,'rgba(255,220,80,1)'],[.12,'rgba(255,80,40,1)'],[.15,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,0)']].forEach(([q,col])=>gr.addColorStop(q,col));
      ctx.save();ctx.beginPath();ctx.arc(0,0,G.R-4,0,TAU);ctx.arc(0,0,G.label+10,0,TAU,true);ctx.clip();ctx.fillStyle=gr;ctx.fillRect(-G.R,-G.R,G.R*2,G.R*2);ctx.restore()}
    if(cl>0){ctx.globalAlpha=cl*.35*op;const hx=c.co*-260+c.si*-320,hy=-c.si*-260+c.co*-320;
      gr=ctx.createRadialGradient(hx,hy,0,hx,hy,560);gr.addColorStop(0,`rgba(${Math.min(255,v[0]*2.6)|0},${Math.min(255,v[1]*2.6)|0},${Math.min(255,v[2]*2.6)|0},1)`);gr.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,G.R,0,TAU);ctx.arc(0,0,G.label,0,TAU,true);ctx.fill()}
    ctx.globalAlpha=op;ctx.globalCompositeOperation='screen';
    gr=ctx.createRadialGradient(-60,-70,0,-60,-70,G.label);gr.addColorStop(0,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,G.label,0,TAU);ctx.fill();
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }

  function plateCam(){
    const L=(W<760||W/H<.8)?PLATE.m:PLATE.d,imgs=plates&&plates[L===PLATE.m?'m':'d'];
    let k=Math.max(W/L.W,H/L.H);
    const zoom=clamp(1+(S.s/PRESETS.home.s-1)*.45,.96,1.07);k*=zoom;
    let ox=L.anchor*W-L.cx*k;ox=clamp(ox,W-L.W*k,0);let oy=(H-L.H*k)/2;
    ox+=S.mx*-12+Math.sin(phase*.31)*3;oy+=S.my*-8+Math.cos(phase*.23)*2.4;
    const t=phase,sh=S.shake;ox+=sh*(Math.sin(t*61)+Math.sin(t*37))*6;oy+=sh*(Math.sin(t*53)+Math.cos(t*29))*6;
    const ax=L.ax*D2R,az=L.az*D2R;
    return {L,imgs,k,ox,oy,cx:ox+L.cx*k,cy:oy+L.cy*k,sc:L.sc*k,ax,az,ca:Math.cos(ax),sa:Math.sin(ax),co:Math.cos(az),si:Math.sin(az)};
  }
  function drawPlates(dt){
    phase+=dt;
    const wow=1+.004*Math.sin(phase*.83)+.002*Math.sin(phase*3.1);
    S.rot=(S.rot+S.rpm*6*dt*wow)%360;
    if(S.b.spin)S.b.rot=(S.b.rot+S.b.spin*dt)%360;
    const c=plateCam(),imgs=c.imgs;
    const rest=S.a.o>.99&&Math.abs(S.a.dz)<.5&&Math.abs(S.a.dx)<.5&&!S.nxt;
    const want=rest?S.cur:'mat';
    if(pTop===null){pTop=want;pFade=1}
    if(want!==pTop){pUnder=pTop;pTop=want;pFade=0}
    pFade=Math.min(1,pFade+dt/.14);
    ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#040202';ctx.fillRect(0,0,W*dpr,H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const pw=c.L.W*c.k,ph=c.L.H*c.k;
    if(pFade<1&&pUnder&&imgs[pUnder])ctx.drawImage(imgs[pUnder],c.ox,c.oy,pw,ph);
    if(imgs[pTop]){ctx.globalAlpha=pFade<1&&pUnder?pFade:1;ctx.drawImage(imgs[pTop],c.ox,c.oy,pw,ph);ctx.globalAlpha=1}
    /* the turning layer: label, photo, dust, marble */
    const t=disc(S.cur);
    if(rest&&t){
      const showLive=(pTop===S.cur)?(pFade<1?pFade:1):0;
      if(showLive<1)drawDisc(c,S.cur,Object.assign({},S.a,{o:1-showLive}),S.rot,-c.az-0.95);
      if(showLive>0){setPlane(c,G.recZ);ctx.globalAlpha=showLive;const rs=G.R+4;ctx.save();ctx.rotate(S.rot*D2R);ctx.drawImage(t.live,-rs,-rs,rs*2,rs*2);
        const blur=clamp((S.rpm-130)/140,0,1);if(blur>0){for(let i=1;i<=8;i++){ctx.globalAlpha=blur*.13*showLive;ctx.rotate(-S.rpm*.011*D2R);ctx.drawImage(t.live,-rs,-rs,rs*2,rs*2)}}
        ctx.restore();
        /* the label sits in the same light: a soft falloff away from the key and a lacquer gloss */
        ctx.globalAlpha=showLive;let gr=ctx.createRadialGradient(-80,-110,10,0,0,G.label);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.38)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,G.label,0,TAU);ctx.fill();
        ctx.globalCompositeOperation='screen';gr=ctx.createRadialGradient(-70,-80,0,-70,-80,G.label*.9);gr.addColorStop(0,'rgba(255,240,220,.16)');gr.addColorStop(1,'rgba(255,240,220,0)');
        ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,G.label,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
    }else{
      if(S.a.o>0.01)drawDisc(c,S.cur,S.a,S.rot,-c.az-0.95);
    }
    if(S.nxt&&S.b.o>0.01)drawDisc(c,S.nxt,S.b,S.b.rot,-c.az-0.95);
    setPlane(c,G.recZ+10);ctx.fillStyle='#b9b4aa';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();
    overlay(c,dt);
  }
  function draw(dt){
    if(!ctx||!tex)return;
    {const lk=(W<760||W/H<.8)?'m':'d';if(plates&&plates[lk]&&plates[lk].mat&&ORDER.every(k=>plates[lk][k])){drawPlates(dt);return}}
    phase+=dt;
    const wow=1+.004*Math.sin(phase*.83)+.002*Math.sin(phase*3.1);
    S.rot=(S.rot+S.rpm*6*dt*wow)%360;
    if(S.b.spin)S.b.rot=(S.b.rot+S.b.spin*dt)%360;
    strobe=(strobe+(S.rpm-78)*6*dt)%360;
    const c=cam();
    ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.fillStyle='#040202';ctx.fillRect(0,0,W*dpr,H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const D=(DISCS[S.cur]||DISCS.home),v=D.vinyl,ctr0=toScreen(c,0,0,0);
    let gr=ctx.createRadialGradient(ctr0.x,ctr0.y,0,ctr0.x,ctr0.y,G.R*c.sc*1.9);
    gr.addColorStop(0,`rgba(${40+v[0]*.3|0},${20+v[1]*.25|0},${14+v[2]*.3|0},1)`);gr.addColorStop(.5,'rgba(16,8,6,1)');gr.addColorStop(1,'rgba(4,2,2,1)');
    ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    setPlane(c,-30);ctx.save();ctx.shadowColor='rgba(0,0,0,.95)';ctx.shadowBlur=Math.max(6,80*c.sc*dpr);ctx.shadowOffsetY=30*c.sc*dpr;
    ctx.fillStyle='rgba(0,0,0,.9)';ctx.beginPath();ctx.arc(30,40,G.mat+10,0,TAU);ctx.fill();ctx.restore();
    edge(c,0,0,G.mat+8,-10,G.recZ-G.thick-1,[120,116,110],120);
    setPlane(c,G.recZ-G.thick-1);
    gr=ctx.createRadialGradient(0,0,0,0,0,G.mat+8);gr.addColorStop(0,'#1d1917');gr.addColorStop(.97,'#141110');gr.addColorStop(.975,'#9b978f');gr.addColorStop(1,'#4d4a45');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,G.mat+8,0,TAU);ctx.fill();
    ctx.save();ctx.rotate((S.rot-strobe)*D2R);ctx.drawImage(tex.dots.c,-(G.mat+8),-(G.mat+8),(G.mat+8)*2,(G.mat+8)*2);ctx.restore();
    const la=-c.az-0.95+S.mx*.25;
    if(S.a.o>0.01)drawDisc(c,S.cur,S.a,S.rot,la);
    if(S.nxt&&S.b.o>0.01)drawDisc(c,S.nxt,S.b,S.b.rot,la);
    setPlane(c,G.recZ+10);ctx.fillStyle='#b9b4aa';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();

    overlay(c,dt);
  }
  function overlay(c,dt){
    let gr;
    const wob=.18*Math.sin(S.rot*D2R)*(1-S.lift), az=(S.armA+wob)*D2R;
    const tip={x:G.P.x+Math.cos(az)*G.L,y:G.P.y+Math.sin(az)*G.L};
    if(S.rippleA>0.003){setPlane(c,G.recZ+1);ctx.globalCompositeOperation='lighter';
      for(let k=0;k<3;k++){const r=S.ripple*(380-k*110);if(r<=0)continue;ctx.strokeStyle=`rgba(255,214,140,${S.rippleA*(1-k*.3)})`;ctx.lineWidth=(6-k*1.5)/Math.max(.4,c.sc);ctx.beginPath();ctx.arc(tip.x,tip.y,r,0,TAU);ctx.stroke()}
      ctx.globalCompositeOperation='source-over'}
    if(S.burst>0.5){S.burst=0;for(let i=0;i<26;i++){const a=Math.random()*TAU,v_=20+Math.random()*90;puffs.push({x:tip.x,y:tip.y,z:G.recZ+2,vx:Math.cos(a)*v_,vy:Math.sin(a)*v_,vz:40+Math.random()*90,t:0,l:.8+Math.random()*.9})}}

    const P=G.P;edge(c,P.x,P.y,70,-10,G.armZ*.8,[150,146,138],48);
    setPlane(c,G.armZ*.8);gr=ctx.createRadialGradient(P.x-20,P.y-24,4,P.x,P.y,72);gr.addColorStop(0,'#f2eee6');gr.addColorStop(.5,'#8f8a81');gr.addColorStop(1,'#2e2c28');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(P.x,P.y,70,0,TAU);ctx.fill();
    const lift=S.lift*G.liftZ+.4*Math.sin(S.rot*D2R*2)*(1-S.lift);
    setPlane(c,G.recZ*.5);ctx.save();ctx.translate(P.x+26+lift*.9,P.y+34+lift*1.2);ctx.rotate(az);ctx.globalAlpha=.6-.3*S.lift;
    const shd=tex.armSh;ctx.drawImage(shd.c,shd.x0,shd.y0,shd.c.width/shd.k,shd.c.height/shd.k);ctx.restore();ctx.globalAlpha=1;
    setPlane(c,G.armZ+lift);ctx.save();ctx.translate(P.x,P.y);ctx.rotate(az);
    const a=tex.arm;ctx.drawImage(a.c,a.x0,-90,a.c.width/a.k,a.c.height/a.k);
    const gl=((-c.az-az)%TAU+TAU)%TAU, gx=clamp(.5+.45*Math.cos(gl*2),.06,.94);
    ctx.globalCompositeOperation='lighter';gr=ctx.createLinearGradient(-60,0,G.L-140,0);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(gx-.06,'rgba(255,255,255,0)');gr.addColorStop(gx,'rgba(255,250,235,.55)');gr.addColorStop(gx+.06,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=gr;ctx.fillRect(-60,-5,G.L-80,6);ctx.globalCompositeOperation='source-over';ctx.restore();
    if(S.glow>0.01){const sp=toScreen(c,tip.x,tip.y,G.recZ);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='lighter';
      gr=ctx.createRadialGradient(sp.x,sp.y,0,sp.x,sp.y,46*c.sc+8);gr.addColorStop(0,`rgba(255,214,150,${.45*S.glow})`);gr.addColorStop(1,'rgba(255,210,140,0)');
      ctx.fillStyle=gr;ctx.fillRect(sp.x-90,sp.y-90,180,180);ctx.globalCompositeOperation='source-over'}
    if(puffs.length){ctx.setTransform(dpr,0,0,dpr,0,0);for(let i=puffs.length-1;i>=0;i--){const d=puffs[i];d.t+=dt;if(d.t>d.l){puffs.splice(i,1);continue}
      d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=60*dt;d.vx*=.97;d.vy*=.97;const s=toScreen(c,d.x,d.y,d.z),al=(1-d.t/d.l)*.8;
      ctx.fillStyle=`rgba(255,238,205,${al})`;ctx.beginPath();ctx.arc(s.x,s.y,1+1.5*(d.t/d.l),0,TAU);ctx.fill()}}

    ctx.setTransform(dpr,0,0,dpr,0,0);
    const ctr=toScreen(c,-60,-40,G.recZ), sx=W*.5, sy=-H*.3, flick=1+.03*Math.sin(phase*47)*Math.sin(phase*13);
    ctx.globalCompositeOperation='lighter';
    const ang=Math.atan2(ctr.y-sy,ctr.x-sx), Lb=Math.hypot(ctr.x-sx,ctr.y-sy), nx=-Math.sin(ang), ny=Math.cos(ang);
    for(let i=0;i<4;i++){const w0=18+i*18, w1=(G.R*c.sc)*(.55+i*.18);
      gr=ctx.createLinearGradient(sx,sy,ctr.x,ctr.y);gr.addColorStop(0,`rgba(255,226,170,${.04*S.beam*flick})`);gr.addColorStop(1,'rgba(255,226,170,0)');
      ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(sx+nx*w0,sy+ny*w0);ctx.lineTo(ctr.x+nx*w1,ctr.y+ny*w1);ctx.lineTo(ctr.x-nx*w1,ctr.y-ny*w1);ctx.lineTo(sx-nx*w0,sy-ny*w0);ctx.closePath();ctx.fill()}
    for(const d of dust){d.y=(d.y+d.v*dt*.2)%1;const t=d.y,off=(d.x-.5)*(.15+t*.7)*G.R*c.sc;
      const X=sx+Math.cos(ang)*Lb*t-Math.sin(ang)*off+Math.sin(phase*.7+d.p)*8, Y=sy+Math.sin(ang)*Lb*t+Math.cos(ang)*off;
      ctx.fillStyle=`rgba(255,236,200,${(.2+.5*d.z)*Math.sin(Math.PI*t)*S.beam})`;ctx.beginPath();ctx.arc(X,Y,.4+d.z*1.5,0,TAU);ctx.fill()}
    for(const b of bok){const X=((b.x*W+(S.az+S.scrollAz)*b.d*3+S.mx*40*b.d)%(W+300)+W+300)%(W+300)-150, Y=b.y*H+S.my*30*b.d, r=b.r*Math.min(W,H)*(1+S.fog*.4);
      ctx.globalAlpha=b.a*(.06+.5*S.fog);ctx.drawImage(tex.bokeh,X-r,Y-r,r*2,r*2)}
    ctx.globalAlpha=1;
    if(S.flash>0.01){const sp=toScreen(c,tip.x,tip.y,G.recZ),fw=W*1.4*S.flash;ctx.globalAlpha=S.flash;
      ctx.drawImage(tex.flare,sp.x-fw/2,sp.y-28*(.6+S.flash),fw,56*(.6+S.flash));
      gr=ctx.createRadialGradient(sp.x,sp.y,0,sp.x,sp.y,220*S.flash+30);gr.addColorStop(0,'rgba(255,240,210,.9)');gr.addColorStop(1,'rgba(255,200,140,0)');ctx.fillStyle=gr;ctx.fillRect(sp.x-260,sp.y-260,520,520);ctx.globalAlpha=1}
    ctx.globalCompositeOperation='source-over';
    gr=ctx.createRadialGradient(W*.62,H*.5,Math.min(W,H)*.25,W*.5,H*.5,Math.max(W,H)*.85);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.75)');
    ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
    if(S.dim>0.002){ctx.fillStyle=`rgba(6,4,3,${S.dim})`;ctx.fillRect(0,0,W,H)}
  }

  function resize(w,h,ratio){W=w;H=h;dpr=ratio;if(cv){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}PRESETS.label.s=(.40*Math.min(W,H))/(G.label*fit())}
  function attach(canvas){cv=canvas;ctx=canvas.getContext('2d')}
  function trackAngle(act,p){const r0=G.tracks[act]||G.tracks.home,i=ORDER.indexOf(act),inner=G.gaps[i]!=null?G.gaps[i]+6:r0-30;
    return armAngle(r0-(p||0)*Math.max(0,r0-inner-4))}
  return {S,G,PRESETS,ORDER,DISCS,armAngle,build,draw,resize,attach,trackAngle,disc,ready,get ms(){return tex&&tex.ms}};
}
root.makeDeck=makeDeck;
if(typeof module!=='undefined')module.exports={makeDeck};
})(typeof window!=='undefined'?window:globalThis);
