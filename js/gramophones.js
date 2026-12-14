/* Six hand-drawn SVG machines. Every one carries a spinning record (.rec) and a tonearm (.arm).
   Drawn in a 320×320 box so they scale crisply from 96 px (mobile dock) to 520 px (hero). */
(function(){
let uid=0;
const defs=p=>`<defs>
 <radialGradient id="${p}vin" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2a2522"/><stop offset=".36" stop-color="#0d0b0a"/><stop offset=".37" stop-color="#1b1715"/><stop offset="1" stop-color="#050404"/></radialGradient>
 <linearGradient id="${p}brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".25" stop-color="#e3b44f"/><stop offset=".55" stop-color="#8a5a12"/><stop offset=".8" stop-color="#d9a43c"/><stop offset="1" stop-color="#5a3608"/></linearGradient>
 <linearGradient id="${p}brassv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#b9821f"/><stop offset="1" stop-color="#4d2e06"/></linearGradient>
 <radialGradient id="${p}bell" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#1a0e04"/><stop offset=".55" stop-color="#5c3a0e"/><stop offset=".85" stop-color="#c8922e"/><stop offset="1" stop-color="#ffe7a0"/></radialGradient>
 <linearGradient id="${p}wood" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#6b3418"/><stop offset=".3" stop-color="#8e4a22"/><stop offset=".55" stop-color="#5a2a12"/><stop offset=".8" stop-color="#7d3f1d"/><stop offset="1" stop-color="#3e1b0a"/></linearGradient>
 <linearGradient id="${p}woodtop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a65c2c"/><stop offset="1" stop-color="#5b2b12"/></linearGradient>
 <pattern id="${p}grain" width="40" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 Q10 1 20 3 T40 3" fill="none" stroke="#00000033" stroke-width=".8"/></pattern>
 <linearGradient id="${p}chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfb"/><stop offset=".45" stop-color="#9a9a9a"/><stop offset=".55" stop-color="#5f5f5f"/><stop offset="1" stop-color="#d8d8d8"/></linearGradient>
 <linearGradient id="${p}leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d1a1f"/><stop offset="1" stop-color="#3b070b"/></linearGradient>
 <linearGradient id="${p}khaki" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f7448"/><stop offset="1" stop-color="#363a1f"/></linearGradient>
 <linearGradient id="${p}cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecd2"/><stop offset="1" stop-color="#c9b78e"/></linearGradient>
 <linearGradient id="${p}steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6366"/><stop offset="1" stop-color="#23272a"/></linearGradient>
 <linearGradient id="${p}sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="${p}glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff9c2a" stop-opacity="0"/></radialGradient>
 <filter id="${p}sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>`;

/* the record: perspective ellipse (ry = squash), grooves, label with curved text, white mark so the spin reads */
function record(p,cx,cy,r,sq,lab,txt){
  let g='';for(let k=.4;k<.98;k+=.045)g+=`<circle r="${(r*k).toFixed(1)}" fill="none" stroke="#fff" stroke-opacity="${(k*100|0)%2?'.07':'.035'}" stroke-width=".7"/>`;
  const lr=r*.33;
  return `<ellipse cx="${cx}" cy="${cy+r*sq*.18}" rx="${r*1.02}" ry="${r*sq*1.02}" fill="#000" opacity=".55" filter="url(#${p}sh)"/>
  <g transform="translate(${cx} ${cy}) scale(1 ${sq})">
   <circle r="${r*1.04}" fill="#1c1c1c" stroke="#777" stroke-width="1.2"/>
   <g class="rec">
    <circle r="${r}" fill="url(#${p}vin)"/>${g}
    <circle r="${lr}" fill="${lab}"/>
    <circle r="${lr*.9}" fill="none" stroke="#f3d27a" stroke-width=".8" stroke-opacity=".8"/>
    <path id="${p}lp" d="M ${-lr*.66} 0 A ${lr*.66} ${lr*.66} 0 1 1 ${lr*.66} 0 A ${lr*.66} ${lr*.66} 0 1 1 ${-lr*.66} 0" fill="none"/>
    <text font-family="Oswald,sans-serif" font-size="${(lr*.24).toFixed(1)}" letter-spacing="1" fill="#f6e2a8"><textPath href="#${p}lp">${txt}</textPath></text>
    <path d="M ${-lr*.25} ${lr*.2} h ${lr*.5}" stroke="#f6e2a8" stroke-width="${lr*.06}"/>
    <rect x="${r*.55}" y="-1.6" width="${r*.38}" height="3.2" fill="#fff" opacity=".35"/>
    <circle r="${r*.97}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>
   </g>
   <path d="M ${-r*.95} ${-r*.12} A ${r} ${r} 0 0 1 ${-r*.2} ${-r*.95} L 0 0 Z" fill="url(#${p}sheen)" opacity=".7"/>
   <path d="M ${r*.95} ${r*.12} A ${r} ${r} 0 0 1 ${r*.2} ${r*.95} L 0 0 Z" fill="url(#${p}sheen)" opacity=".35"/>
   <circle r="${r*.035}" fill="url(#${p}chrome)"/>
  </g>`;
}
/* tonearm from pivot (px,py) to needle point (ex,ey); --rest swings it off the record, --play is 0 (needle in groove) */
function arm(p,px,py,ex,ey,head,col){
  const mx=(px+ex)/2+(ey-py)*.18, my=(py+ey)/2-(ex-px)*.18, a=Math.atan2(ey-my,ex-mx)*180/Math.PI;
  const d=`M ${px} ${py} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex} ${ey}`;
  return `<g class="arm" style="transform-origin:${px}px ${py}px">
   <path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="9" stroke-linecap="round" transform="translate(3 6)"/>
   <path d="${d}" fill="none" stroke="url(#${p}${col||'chrome'})" stroke-width="7" stroke-linecap="round"/>
   <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>
   ${head==='box'
     ?`<g transform="translate(${ex} ${ey}) rotate(${(a-90).toFixed(0)})"><ellipse rx="15" ry="13" fill="url(#${p}chrome)" stroke="#333"/><ellipse rx="10" ry="8.5" fill="#e9e3d0" stroke="#999"/><circle r="2.6" fill="#555"/><path d="M -2 12 l 2 7 l 2 -7" fill="#bbb"/></g>`
     :`<g transform="translate(${ex} ${ey}) rotate(${a.toFixed(0)})"><rect x="-4" y="-5.5" width="18" height="11" rx="2" fill="#1d1d1d" stroke="#aaa"/><path d="M 6 5 v 5" stroke="#ddd" stroke-width="1.5"/></g>`}
   <circle cx="${px}" cy="${py}" r="12" fill="url(#${p}chrome)" stroke="#2b2b2b"/><circle cx="${px}" cy="${py}" r="4.5" fill="#333"/>
  </g>`;
}

const M={
 horn(p,t){return `${defs(p)}
  <ellipse cx="160" cy="300" rx="140" ry="12" fill="#000" opacity=".5" filter="url(#${p}sh)"/>
  <path d="M30 224 L290 224 L278 296 L42 296 Z" fill="url(#${p}wood)"/><path d="M30 224 L290 224 L278 296 L42 296 Z" fill="url(#${p}grain)"/>
  <path d="M60 236 h200 l-8 48 h-184 Z" fill="none" stroke="#e7b75a" stroke-opacity=".55" stroke-width="1.5"/>
  <path d="M66 241 h188 l-7 38 h-174 Z" fill="none" stroke="#000" stroke-opacity=".35"/>
  <circle cx="160" cy="260" r="7" fill="url(#${p}brass)"/>
  <path d="M48 168 L272 168 L290 224 L30 224 Z" fill="url(#${p}woodtop)"/><path d="M48 168 L272 168 L290 224 L30 224 Z" fill="url(#${p}grain)"/><path d="M30 224 L290 224" stroke="#e7b75a" stroke-opacity=".6" stroke-width="2"/>
  <g class="crank"><path d="M284 252 h22 v-16" fill="none" stroke="url(#${p}chrome)" stroke-width="5" stroke-linecap="round"/><rect x="299" y="222" width="12" height="18" rx="5" fill="#2a1408"/></g>
  ${record(p,158,197,100,.26,'#7a0f17',t)}
  <path d="M266 168 C 262 132, 236 112, 206 100" fill="none" stroke="url(#${p}brass)" stroke-width="12" stroke-linecap="round"/>
  <path d="M206 100 C 182 90, 160 80, 140 66" fill="none" stroke="url(#${p}brass)" stroke-width="20" stroke-linecap="round"/>
  <path d="M150 92 C 100 120, 40 110, 14 70 C 8 40, 30 6, 74 4 C 120 2, 150 30, 160 60 Z" fill="url(#${p}brassv)"/>
  <ellipse cx="82" cy="54" rx="62" ry="44" transform="rotate(-24 82 54)" fill="url(#${p}bell)" stroke="#ffe7a0" stroke-width="2.5"/>
  <g stroke="#3b2306" stroke-opacity=".45" stroke-width="1.2" fill="none"><path d="M140 70 C 110 60, 70 30, 44 20"/><path d="M146 80 C 110 80, 60 76, 28 60"/><path d="M146 88 C 115 98, 70 104, 34 90"/></g>
  <ellipse cx="82" cy="54" rx="40" ry="26" transform="rotate(-24 82 54)" fill="#0b0602" opacity=".75"/>
  ${arm(p,266,176,205,205,'box','brass')}`;},

 patefon(p,t,khaki){const body=khaki?'khaki':'leather';return `${defs(p)}
  <ellipse cx="160" cy="304" rx="146" ry="11" fill="#000" opacity=".5" filter="url(#${p}sh)"/>
  <path d="M48 18 L272 18 L290 150 L30 150 Z" fill="url(#${p}${body})" stroke="#000" stroke-opacity=".5"/>
  <path d="M60 30 L260 30 L276 142 L44 142 Z" fill="${khaki?'#2c2f18':'#2a0d0e'}"/>
  <path d="M60 30 L260 30 L276 142 L44 142 Z" fill="url(#${p}grain)" opacity=".5"/>
  ${khaki
   ?`<path d="M160 70 l7 21 h22 l-18 13 7 21 -18 -13 -18 13 7 -21 -18 -13 h22 z" fill="#a8141c" stroke="#e8c36a" stroke-width="1.2"/>
     <g transform="rotate(-6 226 104)"><rect x="196" y="72" width="64" height="58" fill="#efe6d2"/><image href="img/front-1942.webp" x="200" y="76" width="56" height="42" preserveAspectRatio="xMidYMid slice" style="filter:grayscale(1) sepia(.4)"/><text x="228" y="126" font-family="IBM Plex Mono,monospace" font-size="5.5" text-anchor="middle" fill="#3a2a1a">1942</text></g>
     <text x="70" y="134" font-family="IBM Plex Mono,monospace" font-size="9" fill="#d9cf9a" opacity=".75">№ 116 · С.-З.Ф.</text>`
   :`<rect x="120" y="70" width="80" height="26" rx="3" fill="url(#${p}brass)"/><text x="160" y="88" font-family="Playfair,serif" font-size="12" text-anchor="middle" fill="#3b2306" font-style="italic">Патефон</text>`}
  <path d="M30 150 L290 150 L304 214 L16 214 Z" fill="${khaki?'#454a28':'#56121a'}"/><path d="M30 150 L290 150 L304 214 L16 214 Z" fill="url(#${p}grain)" opacity=".4"/>
  <path d="M16 214 L304 214 L296 288 L24 288 Z" fill="url(#${p}${body})" stroke="#000" stroke-opacity=".4"/>
  <path d="M24 220 L296 220 L292 282 L28 282" fill="none" stroke="${khaki?'#c9bf7a':'#e2b45a'}" stroke-opacity=".35" stroke-dasharray="3 3"/>
  <rect x="128" y="250" width="64" height="12" rx="6" fill="#1b1b1b" stroke="#777"/><rect x="40" y="222" width="14" height="10" rx="2" fill="url(#${p}chrome)"/><rect x="266" y="222" width="14" height="10" rx="2" fill="url(#${p}chrome)"/>
  ${record(p,150,182,96,.3,khaki?'#20452a':'#0f2b5e',t)}
  <g class="crank"><path d="M296 240 h16 v-20" fill="none" stroke="url(#${p}chrome)" stroke-width="4.5" stroke-linecap="round"/><rect x="306" y="206" width="11" height="16" rx="5" fill="#1a1a1a"/></g>
  ${arm(p,270,166,208,190,'box')}`;},

 radiola(p,t){return `${defs(p)}
  <ellipse cx="160" cy="312" rx="140" ry="8" fill="#000" opacity=".6" filter="url(#${p}sh)"/>
  <path d="M48 6 L272 6 L288 96 L32 96 Z" fill="url(#${p}wood)"/><path d="M60 16 L260 16 L274 88 L46 88 Z" fill="#3a1d0c"/><path d="M60 16 L260 16 L274 88 L46 88 Z" fill="url(#${p}grain)"/>
  <path d="M32 96 L288 96 L300 156 L20 156 Z" fill="#4a230e"/><path d="M32 96 L288 96 L300 156 L20 156 Z" fill="url(#${p}grain)"/>
  ${record(p,152,126,88,.3,'#5a0d12',t)}
  <rect x="20" y="156" width="280" height="148" rx="6" fill="url(#${p}wood)"/><rect x="20" y="156" width="280" height="148" rx="6" fill="url(#${p}grain)"/>
  <rect x="34" y="164" width="252" height="40" rx="4" fill="#120804" stroke="#e7b75a" stroke-opacity=".6"/>
  <rect x="38" y="168" width="244" height="32" rx="3" fill="url(#${p}glow)" opacity=".45" class="dialglow"/>
  <g font-family="Oswald,sans-serif" font-size="8.5" fill="#ffdd99" letter-spacing=".5"><text x="46" y="182">МОСКВА</text><text x="104" y="182">АЛМА-АТА</text><text x="172" y="182">ТАШКЕНТ</text><text x="230" y="182">ҚАРАҒАНДЫ</text>
  <g opacity=".6" font-size="6"><text x="46" y="195">ДВ</text><text x="96" y="195">СВ</text><text x="146" y="195">КВ</text><text x="196" y="195">УКВ</text></g></g>
  <path class="needle" d="M120 168 v32" stroke="#ff4d2e" stroke-width="1.6"/>
  <rect x="34" y="212" width="160" height="80" rx="4" fill="#2a1b10"/>
  <g stroke="#7a5532" stroke-width="3">${Array.from({length:15},(_,i)=>`<line x1="${42+i*10.6}" y1="216" x2="${42+i*10.6}" y2="288"/>`).join('')}</g>
  <rect x="34" y="212" width="160" height="80" rx="4" fill="none" stroke="#e7b75a" stroke-opacity=".5"/>
  <circle cx="232" cy="236" r="16" fill="url(#${p}brass)"/><circle cx="232" cy="236" r="9" fill="#2b1708"/><circle cx="270" cy="236" r="12" fill="url(#${p}brass)"/><circle cx="270" cy="236" r="6" fill="#2b1708"/>
  <circle cx="250" cy="272" r="8" fill="#43ff9a" opacity=".85" class="eye"/><circle cx="250" cy="272" r="11" fill="none" stroke="#e7b75a" stroke-opacity=".5"/>
  ${arm(p,268,112,206,132,'cart')}`;},

 electro(p,t){return `${defs(p)}
  <ellipse cx="160" cy="306" rx="146" ry="10" fill="#000" opacity=".5" filter="url(#${p}sh)"/>
  <g transform="rotate(-8 74 150)"><rect x="18" y="56" width="112" height="190" rx="10" fill="#a3161f"/><rect x="28" y="70" width="92" height="140" rx="6" fill="#f2e6c8"/>
  <g fill="#7a1018">${Array.from({length:42},(_,i)=>`<circle cx="${38+(i%6)*15}" cy="${82+((i/6)|0)*18}" r="3.2"/>`).join('')}</g>
  <text x="74" y="232" font-family="Playfair,serif" font-style="italic" font-size="15" text-anchor="middle" fill="#f6e2a8">Әуен</text></g>
  <path d="M124 160 L300 160 L314 226 L110 226 Z" fill="url(#${p}cream)"/>
  <path d="M110 226 L314 226 L310 292 L114 292 Z" fill="#b5141e"/><path d="M112 256 L312 256" stroke="#f2e6c8" stroke-width="5"/>
  ${record(p,212,193,80,.3,'#c9a227',t)}
  <g font-family="Oswald,sans-serif" font-size="9" fill="#f6e2a8"><text x="130" y="280">33</text><text x="150" y="280">45</text><text x="170" y="280" fill="#ffd166">78</text></g>
  <circle cx="276" cy="272" r="9" fill="url(#${p}chrome)"/><circle cx="296" cy="272" r="6" fill="url(#${p}chrome)"/>
  ${arm(p,296,172,246,196,'cart')}`;},

 studio(p,t){return `${defs(p)}
  <ellipse cx="160" cy="308" rx="150" ry="9" fill="#000" opacity=".55" filter="url(#${p}sh)"/>
  <path d="M22 110 L298 110 L310 190 L10 190 Z" fill="#7d8589"/><path d="M22 110 L298 110 L310 190 L10 190 Z" fill="url(#${p}sheen)" opacity=".4"/>
  <rect x="14" y="190" width="292" height="108" rx="4" fill="url(#${p}steel)"/>
  <rect x="30" y="204" width="110" height="70" rx="4" fill="#efe1b4" stroke="#222" stroke-width="3"/>
  <path d="M40 260 A 46 46 0 0 1 130 260" fill="none" stroke="#222" stroke-width="1.2"/>
  <path d="M104 226 A 46 46 0 0 1 130 260" fill="none" stroke="#b3121d" stroke-width="5"/>
  <g font-family="Oswald,sans-serif" font-size="7" fill="#222"><text x="40" y="236">-20</text><text x="66" y="222">-7</text><text x="94" y="220">0</text><text x="120" y="232" fill="#b3121d">+3</text><text x="76" y="268" font-size="9">VU</text></g>
  <path class="vu" d="M85 268 L 70 222" stroke="#111" stroke-width="1.6" style="transform-origin:85px 268px"/>
  <text x="160" y="226" font-family="Oswald,sans-serif" font-size="11" fill="#d7dcde" letter-spacing="2">ҚАЗАҚ РАДИОСЫ</text>
  <text x="160" y="242" font-family="IBM Plex Mono,monospace" font-size="7.5" fill="#9aa3a6">АЛТЫН ҚОР · 78 айн/мин</text>
  <g>${[170,200,230,260].map(x=>`<circle cx="${x}" cy="270" r="9" fill="#1a1d1f" stroke="#9aa3a6"/><line x1="${x}" y1="270" x2="${x}" y2="262" stroke="#eee" stroke-width="1.6"/>`).join('')}</g>
  <circle cx="290" cy="212" r="5" fill="#ff3b30" class="onair"/>
  ${record(p,156,150,96,.28,'#1d1d1d',t)}
  ${arm(p,280,128,214,156,'cart')}`;}
};

window.Gramo={
  svg(kind,label){const p='g'+(++uid)+'_';const k=kind==='front'?'patefon':kind;
    const body=M[k](p,label,kind==='front');
    return `<svg class="gramo g-${kind}" viewBox="0 0 320 320" role="img" aria-label="Граммофон: ${label}">${body}</svg>`;}
};
})();
