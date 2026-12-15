(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const drive=id=>'https://drive.google.com/file/d/'+id+'/preview';
const thumb=(id,w=600)=>'https://drive.google.com/thumbnail?id='+id+'&sz=w'+w;

/* ───────────── DATA ───────────── */
const SOURCES=[
 'Үрия (Ұлбосын) Тұрдықұлова: өмірбаяндық анықтама (Word құжаты). «УРИЯ» қоры, Google Drive. Материалдар журналист Айдар Жоранов мұрағатынан алынған.',
 'Отбасы мүшелерінің ауызша куәлігі (2026): туған жылы, қайтыс болған күні және туған ауылдың қазіргі атауы туралы.',
 'Қазақ ССР Жоғарғы Кеңесі Президиумының «Қазақ ССР-інің халық әртісі» куәлігі: жарлық 16.03.1939, қайта берілген 05.08.1975, қол қойған С. Ниязбеков. Мұрағат шифры: Ф.90. Оп.5. Д.6445. Л.52.',
 '«Артисты Казахстана с фронтовиками-орденоносцами С.З.Ф.» фотосуреті. Фото М. Терешкин, 23.VII.1942.',
 'КазФотоИздат, 1941. «Алтын астық», «Ер Тарғын», «Кармен» спектакльдеріне арналған фотожинақ. Фото Невзорова, бағасы 50 тиын, таралымы 3000.',
 'Қарағанды облыстық филармониясы. Әртіс Үрия Тұрдықұлованың «Репертуарный паспорты». Drive қоры.',
 'Қазақстан КП ОК бірінші хатшысы Д. А. Қонаевқа жолданған құттықтау жеделхатының куәландырылған көшірмесі, Алматы. Drive қоры.',
 'Аягөз ауданы Қарақол кеңшарының шопандары мен ұжымының Жамбыл атындағы филармония ұжымына алғыс хаты. Drive қоры.',
 'Сахналық фотосуреттер мен альбом беттеріндегі жазулар: «Үрия Тұрдықұлова», «Афиша», «Турдыкулова» бумалары. Drive қоры.',
 'Мұрағат құжаттарының көшірмелері: Ф.2148, Ф.1864, Ф.1630, Ф.1753, Ф.1756, Ф.1761 (Drive қорындағы файл атаулары бойынша).',
 'Ашық интернет анықтамалары (соның ішінде Уикипедия санаты). Онда туған жылы 1911, қайтыс болған жылы 1991 деп көрсетілген.'
];
const TL=[
 ['1910','Дүниеге келді','Сарыағаш ауданы, Қапланбек ауылы. Күні туралы деректер әртүрлі.'],
 ['1922','Ташкент','«Киргизинпрос» даярлық курсы. Ғани Мұратбаевтың көмегі, Құрманбек Жандарбековтың хоры.'],
 ['1925','Қашаубаевтың кеңесі','Парижден оралған Әміре Қашаубаев Мәскеуге оқуға баруға кеңес береді.'],
 ['1926','Мәскеу','1926–1930: Шығыс еңбекшілерінің коммунистік университетінің дайындық бөлімі.'],
 ['1931','Консерватория','1931–1933: Мәскеу консерваториясы. Онда оқыған алғашқы қазақ әйелі.'],
 ['1933','Алматы','Қазақ драма театрының әнші-актрисасы.'],
 ['1936','Еңбегі сіңген әртіс','«Құрмет белгісі» орденімен марапатталады.'],
 ['1939','Халық әртісі','16 наурыздағы жарлықпен Қазақ ССР-інің халық әртісі атағы беріледі.'],
 ['1942','Майдан','Солтүстік-батыс майданы, 64 концерт. 4 қыркүйектегі №116 бұйрықпен алғыс.'],
 ['1950','Атағынан айыру','Халық әртісі атағынан айырылып, Опера және балет театрынан шығарылады.',1],
 ['1950','Қарағанды','1950–1953: облыстық драма театры, облыстық филармония.'],
 ['1953','Филармония','М. Базарбаевтың шақыруымен Алматыға оралады. 1953–1972: Жамбыл атындағы филармония.'],
 ['1972','Құрметті демалыс','1 қазанда зейнеткерлікке шығады.'],
 ['1975','Атағы қайтарылды','5 тамызда халық әртісі куәлігі қайта беріледі.'],
 ['1992','Соңғы сапар','Алматыда қайтыс болды. Отбасы дерегі бойынша 6 тамызда.']
];
const ROLES=[
 ['carmen-fan','Кармен','«Кармен», Ж. Бизе','',''],
 ['carmen-kenzhetaev','Кармен','Эскамильо — Қ. Кенжетаев','',''],
 ['kamka-1943','Қамқа','«Жалбыр», Е. Брусиловский','1943',''],
 ['kamka-role','Қамқа','кейінгі жылдар','',''],
 ['akzhunis','Ақжүніс','«Ер Тарғын», Е. Брусиловский','','Ер Тарғын — Қ. Байсейітов'],
 ['er-targyn-akzhunis','Ақжүніс','«Ер Тарғын»','',''],
 ['tana-1953','Тана','«Алтын астық», Е. Брусиловский','1953','Сапар — М. Абдуллин'],
 ['aiman-sholpan','«Айман – Шолпан»','М. Әуезов','',''],
 ['zhalbyr-1945','Қарлығаш','«Жалбыр»','1945',''],
 ['karlygash-abai','Қарлығаш','файл атауында «Абай»','',''],
 ['chio-chio-san','Сузуки','«Чио-Чио-сан», Дж. Пуччини','',''],
 ['teren-kol','«Терең көл»','альбом беті · Раушат — К. Байсейітова','','']
];
const REP=[
 ['Кармен','«Кармен»','Ж. Бизе','анықтама, фото'],
 ['Сузуки','«Чио-Чио-сан»','Дж. Пуччини','анықтама, фото'],
 ['Няня','«Евгений Онегин»','П. И. Чайковский','анықтама'],
 ['Аналық; Дүрия (Жібектің жеңгесі)','«Қыз Жібек»','Е. Брусиловский','анықтама, фото 1968'],
 ['Қамқа','«Жалбыр»','Е. Брусиловский','анықтама, фото 1943'],
 ['Ақжүніс','«Ер Тарғын»','Е. Брусиловский','анықтама, фото, 1941 ж. фотожинақ'],
 ['Тана','«Алтын астық»','Е. Брусиловский','1941 ж. фотожинақ, фото 1953'],
 ['Ажар','«Гвардия, алға!»','Е. Брусиловский','анықтама'],
 ['Теңге','«Айман – Шолпан»','М. Әуезов','анықтама, фото'],
 ['Фекла Ивановна','«Үйлену»','Н. В. Гоголь','анықтама'],
 ['Наташа','«Терең көл»','—','анықтама, альбом беті'],
 ['Шынасыл','«Бекет»','—','анықтама'],
 ['Қарлығаш','«Жалбыр» / «Абай»','—','фото жазулары (сәйкес емес)']
];
const CAST=[
 ['Ғани Мұратбаев','Ташкентте Халық ағарту институтының дайындық курсына түсуіне көмектесті (1922).'],
 ['Құрманбек Жандарбеков','Оны хорға алды; қазақ кәсіби театрының негізін қалаушылардың бірі.'],
 ['Әміре Қашаубаев','1925 жылы Мәскеуге барып оқуға кеңес берді.'],
 ['Күләш Байсейітова','Сахналас әріптесі; 1937 жылы Ленинградта бірге түскен суреті бар.'],
 ['Қанабек Байсейітов','Драма театрындағы әріптесі; «Ер Тарғында» Тарғын рөлін орындаған.'],
 ['Манарбек Ержанов','Қазақ драма театрындағы әріптесі.'],
 ['Шара Жиенқұлова','Биші; 1937 жылғы Ленинград суретінде бірге.'],
 ['Е. Брусиловский','Әнші рөл сомдаған «Қыз Жібек», «Жалбыр», «Ер Тарғын», «Алтын астық» операларының композиторы.'],
 ['Қ. Кенжетаев','«Кармен» қойылымындағы Эскамильо.'],
 ['Н. Куклина, З. Розмұхамедова, Ж. Омарова','1942 жылғы майдандық сапардағы серіктері.'],
 ['Мүсілім Базарбаев','1953 жылы филармонияға шақырды, 1975 жылы атағының қайтарылуына үлес қосты.'],
 ['Б. Төлегенова, Н. Нүсіпжанов','Жаназасына қатысты; Нүсіпжанов Қазаннан оның 3–4 әнін алып келген.'],
 ['Айдар Жоранов','Журналист; материалдар оның мұрағатынан алынған.']
];
const VIDEOS=[
 ['1ICSGhyKTyw9egWxp-7YrLTt1y_MKaytT','«Таңшолпан»','DVD · 305 МБ'],
 ['1PC7_e0o_P-xNGfe_fensn_Kd2QwL4wl2','Үрия Тұрдықұлова','DVD · 203 МБ'],
 ['185NGZ_ADlgYOkEN64TSv68B0kYmoaHk8','Екінші бөлім','DVD · 480 МБ'],
 ['1Xp11LyFYNqoANi5s19idr5_loOPSVS8X','Бейнежазба','MP4']
];
const AUDIOS=[
 ['1SLaRP99LJL-j_on0Vsd2P0FHqVFnivCs','Жазба 1','0:33 · көшірме','audio/rec/zhazba-1.mp3'],
 ['1ivnsq3od9_AKbxLsOx03bNJK0Bi7cN0O','Жазба 2','0:28 · көшірме','audio/rec/zhazba-2.mp3'],
 ['1FmH1ZP21kmTp8v7UhDlhjcyUM-G6yDQY','Жазба 3','0:44 · көшірме','audio/rec/zhazba-3.mp3'],
 ['14tmSqmub-IQuyB2VJtDibKy4S1mi-ON3','Жазба 4','2:57 · көшірме','audio/rec/zhazba-4.mp3'],
 ['1x1tMm0DMyHu9SvfkoFrfOvzK3o1PCBkf','Жазба 5','0:43 · көшірме','audio/rec/zhazba-5.mp3'],
 ['13O8tVLg_S-DidgAXWt4KaqFGuCp-awtm','«Үрия»','толық жинақ · Google Drive-та ашылады','']
];
const LOCAL=[['portrait-medals','Портрет, «Құрмет белгісі» ордені'],['leningrad-1937','Ленинград, 1937'],['front-1942','Майданда, 1942'],['front-szf-1942','С.-З.Ф., 23.VII.1942'],['troupe-1930s','Қазақ сахнасының алғашқы буыны'],['komsomol-lake','Комсомол көлінің құрылысшылары алдында'],['carmen-1948-scene','«Кармен», 1948'],['kyz-zhibek-1968','«Қыз Жібек», 1968'],['karlygash-abai','Қарлығаш'],['zhalbyr-1945','«Жалбыр», 1945'],['kamka-1943','Қамқа, 1943'],['tana-1953','Тана, 1953'],['akzhunis','Ақжүніс'],['aiman-sholpan','«Айман – Шолпан»'],['carmen-fan','Кармен'],['carmen-kenzhetaev','Кармен мен Эскамильо'],['chio-chio-san','«Чио-Чио-сан»'],['er-targyn-akzhunis','«Ер Тарғын»'],['kamka-role','Қамқа'],['teren-kol','«Терең көл», альбом беті'],['afisha-1941','КазФотоИздат, 1941'],['certificate-1939-1975','Халық әртісі куәлігі'],['telegram-kunaev','Д. А. Қонаевқа жеделхат'],['letter-shepherds','Шопандардың алғыс хаты'],['repertoire-passport','Репертуарлық паспорт'],['borovoe','Бурабай'],['family-001','Отбасылық фото'],['family-003','Отбасылық фото'],['grandson-nurlan','Немересі Нұрлан'],['semero-smelyh','«Семеро смелых»']];
const LOCAL_CAT={'certificate-1939-1975':'doc','telegram-kunaev':'doc','letter-shepherds':'doc','repertoire-passport':'doc','afisha-1941':'bill','borovoe':'family','family-001':'family','family-003':'family','grandson-nurlan':'family','semero-smelyh':'family'};
['carmen-1948-scene','kyz-zhibek-1968','karlygash-abai','zhalbyr-1945','kamka-1943','tana-1953','akzhunis','aiman-sholpan','carmen-fan','carmen-kenzhetaev','chio-chio-san','er-targyn-akzhunis','kamka-role','teren-kol'].forEach(k=>LOCAL_CAT[k]='stage');

/* ───────────── AUDIO ───────────── */
const Snd={ctx:null,on:false,nodes:null,el:null,want:false,openP:null,op:null,
  /* the opening's sound: the hall talking, the ovation as the curtains part, her voice from the film clip, then the TV speaker */
  openLoad(){const c=this.ctx;if(!c)return Promise.resolve(null);
    return this.openP||(this.openP=fetch('audio/opening.mp3',{priority:'low'}).then(r=>r.ok?r.arrayBuffer():null)
      .then(a=>a&&new Promise(ok=>c.decodeAudioData(a,ok,()=>ok(null)))).catch(()=>null))},
  openPlay(){const c=this.ctx;if(!c||!this.want)return;c.resume&&c.resume();const t=performance.now();
    this.openLoad().then(b=>{if(!b||finished)return;const off=(performance.now()-t)/1000;if(off>b.duration-.5)return;
      const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=.32;s.connect(g).connect(c.destination);s.start(0,off);this.op={s,g}})},
  openStop(){if(!this.op)return;const {s,g}=this.op,c=this.ctx;this.op=null;g.gain.cancelScheduledValues(c.currentTime);g.gain.setValueAtTime(g.gain.value,c.currentTime);g.gain.linearRampToValueAtTime(0,c.currentTime+.7);setTimeout(()=>{try{s.stop()}catch(e){}},800)},
  /* changing the channel: the knob's clunk and a burst of snow */
  zap(){const c=this.ctx;if(!c||!this.want)return;const len=c.sampleRate*.6|0,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++){const e=i<len*.12?1:Math.exp(-(i-len*.12)/(len*.22));d[i]=(Math.random()*2-1)*e*.13}
    const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=1100;s.connect(f).connect(c.destination);s.start();this.click()},
  init(){if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();},
  start(){this.init();const c=this.ctx;if(!c)return;c.resume&&c.resume();
    const len=c.sampleRate*2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++){let v=(Math.random()*2-1)*.012;if(Math.random()<.0009)v+=(Math.random()*2-1)*.7;if(Math.random()<.00006)v+=(Math.random()>.5?1:-1);d[i]=v}
    const s=c.createBufferSource();s.buffer=b;s.loop=true;
    const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.5;
    const hum=c.createOscillator();hum.frequency.value=50;const hg=c.createGain();hg.gain.value=.006;hum.connect(hg);
    const g=c.createGain();g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.07,c.currentTime+1.2);
    s.connect(bp).connect(g);hg.connect(g);g.connect(c.destination);s.start();hum.start();
    this.nodes={s,hum,g};
    /* her singing (from the film clip in the family archive), with only a faint crackle under it */
    if(!this.el){const a=new Audio('audio/song78.mp3');a.preload='auto';a.loop=true;a.volume=.9;this.el=a}
    const rp=document.querySelector('#player audio');if(rp)rp.pause();
    this.el.play().catch(()=>{});
  },
  stop(){if(this.nodes){const {s,hum,g}=this.nodes,c=this.ctx;g.gain.linearRampToValueAtTime(0,c.currentTime+.6);setTimeout(()=>{try{s.stop();hum.stop()}catch(e){}},700);this.nodes=null}
    if(this.el)this.el.pause();},
  click(){this.init();const c=this.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=90;g.gain.setValueAtTime(.08,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.08);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+.1)},
  whoosh(){this.init();const c=this.ctx;if(!c)return;const len=c.sampleRate*.9,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/len)*.35;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=700;s.connect(f).connect(c.destination);s.start()}
};
let playing=false;
function setPlaying(v){playing=v;document.body.classList.toggle('playing',v);$('#snd').setAttribute('aria-pressed',v);
  $$('[data-play]').forEach(b=>b.lastChild.textContent=v?'Дыбысты өшіру':'Пластинканы тыңдау');
  v?Snd.start():Snd.stop();}

/* ───────────── SOUND CONTROLS ───────────── */
let current={act:'home',label:''};
$('#snd').addEventListener('click',()=>setPlaying(!playing));
document.addEventListener('click',e=>{if(e.target.closest('[data-play]'))setPlaying(!playing)});

/* ───────────── RENDER CONTENT ───────────── */
$('#timeline').innerHTML='<div class="tl-track">'+TL.map(([y,t,d,dark])=>`<div class="tl${dark?' dark':''}"><b>${y}</b><strong>${esc(t)}</strong><p>${esc(d)}</p></div>`).join('')+'</div>';
/* the chronicle strip moves by itself: the section holds still while you scroll, and the film strip slides along */
(function tlPin(){const tl=$('#timeline');if(!tl)return;const RMq=matchMedia('(prefers-reduced-motion:reduce)');
  const pin=document.createElement('div');pin.className='tl-pin';const st=document.createElement('div');st.className='tl-sticky';
  tl.parentNode.insertBefore(pin,tl);pin.appendChild(st);st.appendChild(tl);
  const tr=tl.firstElementChild;let dist=0,cur=0,tgt=0,run=false;
  const measure=()=>{if(RMq.matches){pin.style.height='';tr.style.transform='';dist=0;return}dist=Math.max(0,tr.scrollWidth-tl.clientWidth);pin.style.height=dist?(st.offsetHeight+dist*1.1)+'px':''};
  const step=()=>{cur+=(tgt-cur)*.2;if(Math.abs(tgt-cur)<.3)cur=tgt;tr.style.transform=`translate3d(${(-cur).toFixed(1)}px,0,0)`;if(cur!==tgt)requestAnimationFrame(step);else run=false};
  const onS=()=>{if(!dist)return;const r=pin.getBoundingClientRect(),top=parseFloat(getComputedStyle(st).top)||0,span=r.height-st.offsetHeight;
    tgt=Math.min(1,Math.max(0,(top-r.top)/(span||1)))*dist;if(!run){run=true;requestAnimationFrame(step)}};
  addEventListener('scroll',onS,{passive:true});addEventListener('resize',()=>{measure();onS()});
  if(window.ResizeObserver)new ResizeObserver(()=>{measure();onS()}).observe(tl);measure()})();
$('#roles').innerHTML=ROLES.map(([img,r,w,y,x])=>`<figure class="role" data-lb data-cap="${esc(r+' · '+w+(x?' · '+x:'')+(y?' · '+y:''))}"><img src="img/${img}.webp" alt="${esc(r)}" loading="lazy">${y?`<span class="yr">${y}</span>`:''}<div><b>${esc(r)}</b><small>${esc(w)}</small>${x?`<i>${esc(x)}</i>`:''}</div></figure>`).join('');
$('#repTable tbody').innerHTML=REP.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td><small>${esc(r[3])}</small></td></tr>`).join('');
$('#cast').innerHTML=CAST.map(([n,d])=>`<div class="person rv"><span class="ini">${esc(n.replace(/^[^А-ЯӘҒҚҢӨҰҮҺІA-Z]*/,'')[0])}</span><div><b>${esc(n)}</b><span>${esc(d)}</span></div></div>`).join('');
$('#sources').innerHTML=SOURCES.map((s,i)=>`<li id="src-${i+1}">${esc(s)}</li>`).join('');

/* videos */
$('#videos').innerHTML=VIDEOS.map(([id,t,s])=>`<div class="screen rv"><div class="sc"><button data-id="${id}" aria-label="Көру: ${esc(t)}">Көру</button></div><p>${esc(t)}<small>${esc(s)}</small></p></div>`).join('');
$('#videos').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;if(playing)setPlaying(false);
  const f=document.createElement('iframe');f.src=drive(b.dataset.id);f.allow='autoplay; fullscreen';f.allowFullscreen=true;f.title=b.getAttribute('aria-label');b.replaceWith(f)});
/* audio: radio dial + discs */
$('#audios').innerHTML=`<div class="radio-face" id="rface"><div class="scale"></div>${AUDIOS.map(([,t],i)=>`<span class="st" style="left:${8+i*84/(AUDIOS.length-1)}%">${esc(t.replace(/[«»]/g,''))}</span>`).join('')}<i class="ndl"></i><span class="band">ДВ · СВ · КВ · УКВ</span></div>`+
  AUDIOS.map(([id,t,s,f])=>f?`<button class="disc" data-src="${f}"><span class="vin"></span><span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`
    :`<a class="disc ext" href="https://drive.google.com/file/d/${id}/view" target="_blank" rel="noopener"><span class="vin"></span><span><b>${esc(t)}</b><small>${esc(s)} ↗</small></span></a>`).join('')+
  '<div class="player" id="player"><audio controls preload="none"></audio><p class="now"></p></div>';
{const au=$('#player audio');
 au.addEventListener('play',()=>{if(playing)setPlaying(false);$$('.disc[data-src]').forEach(r=>r.classList.toggle('on',r.dataset.src===au.getAttribute('src')))});
 au.addEventListener('pause',()=>$$('.disc').forEach(r=>r.classList.toggle('on',false)));
 au.addEventListener('ended',()=>{const all=$$('.disc[data-src]'),i=all.findIndex(r=>r.dataset.src===au.getAttribute('src'));if(all[i+1])all[i+1].click()});
 $('#audios').addEventListener('click',e=>{const b=e.target.closest('.disc[data-src]');if(!b)return;
  const all=$$('.disc'),i=all.indexOf(b);$('#rface').style.setProperty('--x',(8+i*84/(AUDIOS.length-1))+'%');
  if(au.getAttribute('src')===b.dataset.src&&!au.paused){au.pause();return}
  if(au.getAttribute('src')!==b.dataset.src){au.src=b.dataset.src;$('#player .now').textContent=$('b',b).textContent}
  au.play().catch(()=>{})});}

/* gallery */
let ARCH=[];const CATS={all:'Барлығы',stage:'Сахна',photo:'Фото',doc:'Құжаттар',bill:'Афишалар',family:'Отбасы'};
let cat='all',shown=0;const PAGE=24;
const items=()=>{const loc=LOCAL.map(([k,c])=>({loc:k,t:c,c:LOCAL_CAT[k]||'photo'}));return [...loc,...ARCH].filter(x=>cat==='all'||x.c===cat)};
function renderChips(){const n=k=>[...LOCAL.map(([k2])=>({c:LOCAL_CAT[k2]||'photo'})),...ARCH].filter(x=>k==='all'||x.c===k).length;
  $('#chips').innerHTML=Object.entries(CATS).map(([k,v])=>`<button data-k="${k}" aria-pressed="${k===cat}">${v}<small>${n(k)}</small></button>`).join('')}
function card(x){if(x.loc)return `<figure class="gi" data-lb data-cap="${esc(x.t)}"><img src="img/${x.loc}.webp" alt="${esc(x.t)}" loading="lazy"><figcaption>${esc(x.t)}</figcaption></figure>`;
  return `<figure class="gi" data-lb data-full="${esc(thumb(x.id,1600))}" data-cap="${esc(x.t)}" data-id="${x.id}"><img src="${esc(thumb(x.id,500))}" alt="${esc(x.t)}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${esc(x.t)}</figcaption></figure>`}
function renderGal(reset){const list=items();if(reset){shown=0;$('#gallery').innerHTML=''}
  const next=list.slice(shown,shown+PAGE);shown+=next.length;$('#gallery').insertAdjacentHTML('beforeend',next.map(card).join(''));
  $$('#gallery img:not([data-w])').forEach(im=>{im.dataset.w=1;im.addEventListener('error',()=>{const f=im.closest('.gi');f.innerHTML=`<div class="card"><b>Мұрағат карточкасы · ${esc(CATS[(ARCH.find(a=>a.id===f.dataset.id)||{}).c]||'')}</b>${esc(f.dataset.cap)}<br><small>Сурет жарияланған сайтта Google Drive арқылы ашылады</small></div>`;f.removeAttribute('data-lb')},{once:true})});
  $('#more').style.display=shown<list.length?'':'none';}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.k;renderChips();renderGal(true)});
$('#more').addEventListener('click',()=>renderGal(false));
function fonds(){const m={};ARCH.filter(x=>x.c==='doc').forEach(x=>{const r=x.t.replace(/\s+/g,'').match(/^(\d{2,4})ф|^Ф\.?(\d+)/i);if(!r)return;const f=r[1]||r[2];const tt=x.t.replace(/\s+/g,''),d=(tt.match(/[Дд]\.?(\d+)/)||tt.match(/(\d+)д/)||[])[1];
    (m[f]=m[f]||{d:new Set(),n:0}).n++;if(d)m[f].d.add(d)});
  $('#fonds tbody').innerHTML=Object.entries(m).sort((a,b)=>b[1].n-a[1].n).map(([f,o])=>`<tr><td>Ф. ${f}</td><td>${[...o.d].sort((a,b)=>a-b).map(d=>'Д. '+d).join(', ')||'—'}</td><td>${o.n}</td></tr>`).join('')}
fetch('archive.json').then(r=>r.json()).then(a=>{ARCH=a;fonds();renderChips();renderGal(true)}).catch(()=>{renderChips();renderGal(true)});

/* ───────────── FOOTNOTE TIPS ───────────── */
const tip=$('#tip');
document.addEventListener('mouseover',e=>{const a=e.target.closest('.fn');if(!a)return;const n=+a.textContent;tip.innerHTML=`<b>Дереккөз [${n}]</b>${esc(SOURCES[n-1]||'')}`;
  const r=a.getBoundingClientRect();tip.style.left=Math.min(innerWidth-360,Math.max(10,r.left-20))+'px';tip.style.top=(r.bottom+10)+'px';tip.classList.add('on')});
document.addEventListener('mouseout',e=>{if(e.target.closest('.fn'))tip.classList.remove('on')});
document.addEventListener('click',e=>{const a=e.target.closest('.fn');if(!a)return;e.preventDefault();const n=+a.textContent;tip.innerHTML=`<b>Дереккөз [${n}]</b>${esc(SOURCES[n-1]||'')}`;
  const r=a.getBoundingClientRect();tip.style.left=Math.min(innerWidth-360,Math.max(10,r.left-20))+'px';tip.style.top=(r.bottom+10)+'px';tip.classList.add('on');clearTimeout(tip._t);tip._t=setTimeout(()=>tip.classList.remove('on'),5000)});
addEventListener('scroll',()=>tip.classList.remove('on'),{passive:true});

/* ───────────── ROUTER ───────────── */
const ACT_NAMES={home:'Пролог',omir:'I · Өмір жолы',sakhna:'II · Сахна',maidan:'III · Майдан мен замандастар',oralu:'IV · Үнсіз жылдар',muragat:'V · Мұрағат'};
function parse(){const h=location.hash.replace(/^#\/?/,'');const [a,anchor]=h.split('#');return {act:ACT_NAMES[a]?a:'home',anchor}}
let first=true;
function show(act,anchor){
  $$('.page').forEach(p=>p.classList.toggle('on',p.dataset.act===act));
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.act===act));
  document.body.classList.remove('menu-open');$('#menuBtn').setAttribute('aria-expanded','false');
  current.act=act;buildToc(act);observe();
  document.title=(act==='home'?'':ACT_NAMES[act]+' · ')+'Үрия Тұрдықұлова (1910–1992)';
  requestAnimationFrame(()=>{const t=anchor&&document.getElementById(anchor);if(t)t.scrollIntoView({behavior:first?'auto':'smooth'});else scrollTo(0,0)});
}
function route(){const {act,anchor}=parse();
  if(!first&&act===(current.next||current.act)){const t=anchor&&document.getElementById(anchor);t?t.scrollIntoView({behavior:'smooth'}):scrollTo({top:0,behavior:'smooth'});return}
  if(first){show(act,anchor);Cinema.setAct(act,!document.body.classList.contains('intro-on'));first=false;return}
  current.next=act;Cinema.go(act,()=>{show(act,anchor);if(current.next===act)current.next=null});}
function go(act,anchor){location.hash='#/'+act+(anchor?'#'+anchor:'')}
addEventListener('hashchange',route);
$('#menuBtn').addEventListener('click',()=>{const o=document.body.classList.toggle('menu-open');$('#menuBtn').setAttribute('aria-expanded',o)});
/* in-page anchor links like #/omir#dau */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('fn'))return;const h=a.getAttribute('href');
  if(h==='#facts'){e.preventDefault();$('#facts').scrollIntoView({behavior:'smooth'})}});

/* table of contents */
function buildToc(act){const p=$('#p-'+act);const ol=p&&$('.toc ol',p);if(!ol||ol.dataset.done)return;ol.dataset.done=1;
  ol.innerHTML=$$('.body h3[id]',p).map(h=>`<li><a href="#/${act}#${h.id}" data-t="${h.id}">${esc(h.textContent)}</a></li>`).join('')}
const tocIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const id=e.target.id;$$('.page.on .toc a').forEach(a=>a.classList.toggle('on',a.dataset.t===id))}}),{rootMargin:'-20% 0px -70% 0px'});
$$('.body h3[id]').forEach(h=>tocIO.observe(h));

/* reveal: headings rise word by word */
$$('.body h3, .prog-h h2, .manifest .lede').forEach(h=>{if(h.dataset.sw)return;h.dataset.sw=1;h.classList.add('rv','sw');let i=0;
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}
      const o=document.createElement('span');o.className='w';const q=document.createElement('span');q.textContent=w;q.style.setProperty('--i',i++);o.appendChild(q);f.appendChild(o)});c.replaceWith(f)}else if(c.nodeType===1&&!c.classList.contains('fn'))walk(c)})};walk(h)});
document.addEventListener('cinema:settled',()=>{collectFig();observe()});
function collectFig(){$$('.page.on .fig, .page.on .role, .page.on .gi').forEach(f=>f.classList.add('rv'))}
collectFig();
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
function observe(){if(!document.body.classList.contains('ready'))return;$$('.page.on .rv:not(.in)').forEach(el=>io.observe(el))}

/* reading progress */
addEventListener('scroll',()=>{const h=document.documentElement;const p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);$('#prog').style.width=(p*100)+'%'},{passive:true});

/* fact counters */
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const b=e.target,n=+b.dataset.n,s=n>1000?n-40:0,t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/1400),v=Math.round(s+(n-s)*(1-Math.pow(1-k,3)));b.textContent=v;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}));
$$('.fact b[data-n]').forEach(b=>cio.observe(b));

/* ───────────── LIGHTBOX ───────────── */
let lbList=[],lbI=0;const lb=$('#lb');
function lbShow(i){lbI=(i+lbList.length)%lbList.length;const f=lbList[lbI];const img=$('img',f);
  $('#lb img').src=f.dataset.full||img.currentSrc||img.src;$('#lb img').alt=img.alt;
  $('#lb figcaption').innerHTML=f.dataset.cap?esc(f.dataset.cap):($('figcaption',f)?$('figcaption',f).innerHTML:'');}
document.addEventListener('click',e=>{const f=e.target.closest('[data-lb]');if(!f||e.target.closest('a'))return;
  lbList=$$('.page.on [data-lb]').filter(x=>$('img',x));lbI=lbList.indexOf(f);if(lbI<0)return;lbShow(lbI);lb.hidden=false;document.body.style.overflow='hidden'});
const lbClose=()=>{lb.hidden=true;document.body.style.overflow=''};
$('.lb-x').onclick=lbClose;$('.lb-p').onclick=()=>lbShow(lbI-1);$('.lb-n').onclick=()=>lbShow(lbI+1);
lb.addEventListener('click',e=>{if(e.target===lb)lbClose()});
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')lbClose();if(e.key==='ArrowLeft')lbShow(lbI-1);if(e.key==='ArrowRight')lbShow(lbI+1)});

/* ───────────── GRAIN + DUST ───────────── */
(function grain(){const c=$('#grain'),x=c.getContext('2d');let w,h;const rs=()=>{w=c.width=innerWidth/2|0;h=c.height=innerHeight/2|0};rs();addEventListener('resize',rs);
  const img=x.createImageData(256,256);let fr=0;
  (function loop(){if(!window.__filmOn&&fr++%3===0){for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255|0;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255}
     for(let yy=0;yy<h;yy+=256)for(let xx=0;xx<w;xx+=256)x.putImageData(img,xx,yy);
     if(Math.random()<.04){x.fillStyle='rgba(255,255,255,.6)';x.fillRect(Math.random()*w,0,1,h)}}
   if(!RM)requestAnimationFrame(loop)})();})();
/* ───────────── COLD OPEN ───────────── */
const intro=$('#intro');let timers=[],started=false;
/* the opening's still pictures wait until the film has arrived, so they never slow it down */
(function(){const g=window.__intro?Promise.race([window.__intro,new Promise(r=>setTimeout(r,15000))]):Promise.resolve();
  g.then(()=>$$('#intro img[data-src]').forEach(im=>{im.decoding='async';im.src=im.dataset.src;delete im.dataset.src}))})();
const at=(ms,f)=>timers.push(setTimeout(f,ms));
function cls(...c){intro.className=c.join(' ')}
let finished=false;
function finish(){if(finished)return;finished=true;Snd.openStop();timers.forEach(clearTimeout);timers=[];const v=document.querySelector('.i-film');if(v)v.pause();window.__filmOn=false;document.dispatchEvent(new Event('intro:done'));intro.classList.add('gone');document.body.classList.remove('intro-on');document.body.classList.add('ready');intro.setAttribute('aria-hidden','true');
  Cinema.land();setTimeout(observe,1400);setTimeout(()=>{intro.style.display='none'},1300);}
function runIntro(withSound){if(started)return;started=true;if(withSound){Snd.init();Snd.want=true;Snd.openLoad()}
  if(RM){finish();return}
  const num=$('#iNum');const L=$$('.i-lines p');
  cls('s-run','s-count');[3,2,1].forEach((n,i)=>at(i*800,()=>{num.textContent=n;Snd.click()}));
  const F=$('.i-film');let blobOk=false;
  /* the film plays only from the copy already held in memory */
  const film=()=>blobOk&&!!F&&!F.error&&F.readyState>=4;
  if(F){const use=u=>{if(window.__introOff)return;F.src=u;F.load();F.addEventListener('canplaythrough',()=>{blobOk=true},{once:true})};
    /* if the page may not fetch, the browser streams the file the usual way */
    (window.__intro||Promise.resolve(null)).then(u=>use(u||'video/intro.mp4'))}
  function montage(m0,keep){const M=$$('.i-montage img');
    at(m0,()=>{cls('s-run','s-stage','s-mont',...keep);Snd.whoosh()});
    let tt=m0;M.forEach((im,i)=>{at(tt,()=>{M.forEach(q=>q.classList.remove('on'));im.classList.add('on');if(i%2===0)Snd.click()});tt+=Math.max(70,150-i*8)});
    at(tt+120,()=>{cls('s-run','s-stage','s-slam',...keep);Cinema.FX.hit()});
    at(tt+1700,finish)}
  /* the opening is one Blender camera move: the hall, the curtains part on her silhouette, then the stage turns out to be on an old TV */
  /* the film and its TV overlay share one 1152x648 frame: cover on wide screens; on a tall phone the pull-back shrinks it so the whole set fits */
  const FR=$('.i-frame');let frMode='cover';
  function frLay(mode,ms){if(!FR)return;if(mode)frMode=mode;const P=FR.parentElement,W=P.clientWidth||innerWidth,H=P.clientHeight||innerHeight,sc=Math.max(W/1152,H/648);
    let s=sc,cx=576,cy=324;const ft=Math.min(W*.94/430,H*.9/470),fit=frMode!=='cover'&&ft<sc&&W<H*1.3;
    if(frMode!=='cover'){const b=fit?ft:sc;cx=682;cy=fit?262:324;s=b;if(frMode==='pic'){s=Math.max(b,Math.min(b*1.2,W*.94/400));cy=fit?262:285}}
    const ax=W/2,ay=H/2;
    let tx=ax-cx*s,ty=ay-cy*s;if(1152*s>=W)tx=Math.min(0,Math.max(W-1152*s,tx));else tx=(W-1152*s)/2;if(648*s>=H)ty=Math.min(0,Math.max(H-648*s,ty));
    FR.classList.toggle('fit',fit);FR.style.transition=ms?`transform ${ms}ms cubic-bezier(.4,0,.2,1)`:'none';FR.style.transform=`translate(${tx}px,${ty}px) scale(${s})`}
  frLay('cover',0);addEventListener('resize',()=>frLay(null,0));
  function filmPath(t0){cls('s-run','s-stage','s-film');frLay('cover',0);window.__filmOn=true;try{F.currentTime=0}catch(e){}const pr=F.play();if(pr&&pr.catch)pr.catch(()=>{});Snd.openPlay();
    L.forEach((p,i)=>at(t0+300+i*1450,()=>{L.forEach(q=>q.classList.remove('on'));void p.offsetWidth;p.classList.add('on')}));
    at(t0+6200,()=>L.forEach(q=>q.classList.remove('on')));
    at(t0+4400,()=>Snd.whoosh());
    at(t0+8500,()=>frLay('tv',3900));
    at(t0+10300,()=>cls('s-run','s-stage','s-film','s-vt'));
    at(t0+12100,()=>cls('s-run','s-stage','s-film','s-vt','s-vz'));
    /* at the end of the pull-back someone turns the knob: snow, then her and her friends on the screen, then the site */
    at(t0+12750,()=>{cls('s-run','s-stage','s-film','s-vz','s-zap');Snd.zap()});
    at(t0+13400,()=>{cls('s-run','s-stage','s-film','s-vz','s-pic');frLay('pic',4200)});
    at(t0+17600,finish)}
  function domPath(t0){
    at(t0,()=>cls('s-run','s-stage','s-sil'));at(t0+3250,()=>Snd.openPlay());at(t0+14500,()=>Snd.openStop());
    L.forEach((p,i)=>at(t0+500+i*1750,()=>{L.forEach(q=>q.classList.remove('on'));void p.offsetWidth;p.classList.add('on')}));
    at(t0+500+4*1750+300,()=>{cls('s-run','s-stage','s-open');Snd.whoosh()});
    at(t0+500+4*1750+900,()=>cls('s-run','s-stage','s-open','s-tv'));
    at(t0+500+4*1750+4200,()=>cls('s-run','s-stage','s-open','s-tv','s-chan'));
    at(t0+500+4*1750+4600,()=>cls('s-run','s-stage','s-open','s-tv','s-ttl'));
    at(t0+500+4*1750+6400,()=>cls('s-run','s-stage','s-open','s-tv','s-ttl','s-zoom'));
    montage(t0+500+4*1750+7000,[])}
  at(2400,()=>{if(film())return filmPath(0);
    /* wait for the whole film to arrive; on a very slow line fall back to the drawn stage */
    let done=false;const go=ok=>{if(done)return;done=true;if(ok)filmPath(0);else{window.__introStop&&window.__introStop();domPath(0)}};
    const poll=setInterval(()=>{if(film()){clearInterval(poll);go(true)}},100);timers.push(poll);
    setTimeout(()=>{clearInterval(poll);go(film())},12600)});
}
$('#iGo').addEventListener('click',()=>runIntro(true));
$('#iSkip').addEventListener('click',()=>{started=true;finish()});
at(5000,()=>runIntro(false));
$('#replay').addEventListener('click',()=>{started=false;finished=false;timers.forEach(clearTimeout);timers=[];Snd.openStop();intro.style.display='';intro.setAttribute('aria-hidden','false');$$('.i-montage img').forEach(q=>q.classList.remove('on'));{const v=$('.i-film');if(v){v.pause();try{v.currentTime=0}catch(e){}}}window.__filmOn=false;intro.className='';intro.classList.remove('gone');document.body.classList.add('intro-on');document.body.classList.remove('ready');$$('.i-lines p').forEach(p=>p.classList.remove('on'));scrollTo(0,0);setTimeout(()=>runIntro(true),50)});

route();
})();
