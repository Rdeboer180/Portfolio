/* kit.js: shared parts for the three About concepts (22 Dec 2026).
   Nothing here starts a timer or a frame loop on load. */
const KIT=(function(){
const D=document,$=(q,r)=>(r||D).querySelector(q),$$=(q,r)=>[...(r||D).querySelectorAll(q)];
const clamp=(v,a,b)=>Math.min(b==null?1:b,Math.max(a==null?0:a,v));
const bez=(x1,y1,x2,y2)=>x=>{x=clamp(x);if(x<=0||x>=1)return x;let lo=0,hi=1,k=x;for(let i=0;i<24;i++){k=(lo+hi)/2;if(3*x1*k*(1-k)*(1-k)+3*x2*k*k*(1-k)+k*k*k<x)lo=k;else hi=k}return 3*y1*k*(1-k)*(1-k)+3*y2*k*k*(1-k)+k*k*k};
/* out is the house ease-out, cubic-bezier(.2,.8,0,1). pop is the desk's letter curve. soft stands in for CSS ease-out. */
const out=bez(.2,.8,0,1),pop=bez(.2,.72,.18,1),soft=x=>{x=clamp(x);return 1-(1-x)*(1-x)};
const mq=matchMedia('(prefers-reduced-motion: reduce)'),still=()=>mq.matches;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,u)=>{const A=rgb(a),B=rgb(b);u=clamp(u);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*u)).join(',')+')'};
const each=(a,f)=>a.map(f).join('');

/* site chrome: the one nav and the one footer */
const LINKS=[['About','/about'],['Work','/#projects'],['Notes','/notes'],['Resume','/resume']];
function nav(cur){const a=each(LINKS,l=>`<a href='${l[1]}'${l[0].toLowerCase()===cur?` aria-current='page'`:''}>${l[0]}</a>`);
return `<div class='site-nav' role='navigation' aria-label='Primary'><a class='site-nav__logo' href='/'>Ryan DeBoer</a><div class='site-nav__links'>${a}<a class='btn btn--secondary btn--md' href='#contact'>Email me</a><details class='site-nav__menu'><summary aria-label='Menu'><i></i><i></i><i></i></summary><div>${a}</div></details></div></div>`}
function footer(){return `<div class='site-footer' role='contentinfo' id='contact'><div class='site-footer__in'><div class='site-footer__top'><div><span class='site-footer__eyebrow'>Get in touch</span><p class='site-footer__lead'>I’m open to remote product design, design systems, and design engineering roles in the US. If my work fits what your team needs, I would be glad to talk.</p></div><div class='site-footer__actions' data-button-row><a class='btn btn--primary btn--md' href='#contact'>Email me</a><a class='btn btn--secondary btn--md' href='#contact'>Connect on LinkedIn</a></div></div><div class='site-footer__bottom'><p>© 2026 Ryan DeBoer</p><div class='site-footer__links'><a href='/notes'>Notes</a><a href='/prototypingPlayground/'>Playground</a><a href='/talent-tree/'>Skill tree</a><a href='/design-system'>Design system</a><a href='/sitemap'>Site index</a></div></div></div></div>`}
function chrome(cur){$$('[data-kit=nav]').forEach(el=>{el.outerHTML=nav(cur)});$$('[data-kit=footer]').forEach(el=>{el.outerHTML=footer()})}

/* the Game Boy Color from the About desk: the drawing in src/components/about-desk/PropDrawings.tsx, part for part */
const BODY='M14 0H234A14 14 0 0 1 248 14V398A26 26 0 0 1 222 424H26A26 26 0 0 1 0 398V14A14 14 0 0 1 14 0Z',WORD='T10 GAMES';
function gbcSvg(p){
const u=n=>'url(#'+p+'-'+n+')';
const run=(n,x0,dx,y)=>each(Array.from({length:n}),(_,i)=>`<rect x='${(x0+i*dx).toFixed(1)}' y='${y}' width='1' height='1.6'/>`);
const grille=[[0,0]];[9,17].forEach((r,ring)=>{const n=ring?14:7;for(let i=0;i<n;i++)grille.push([r*Math.cos(2*Math.PI*i/n),r*Math.sin(2*Math.PI*i/n)])});
const word=each([...WORD],c=>`<tspan data-ch>${c===' '?'&#160;':c}</tspan>`);
const color=each([['C','#e8317e'],['O','#7a4fc9'],['L','#2fae5f'],['O','#f2b51c'],['R','#2f7fd6']],c=>`<tspan fill='${c[1]}'>${c[0]}</tspan>`);
return `<svg viewBox='0 0 248 424' aria-hidden='true' focusable='false'><defs>
<linearGradient id='${p}-shell' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#e4dbf4'/><stop offset='.5' stop-color='#cbbde8'/><stop offset='1' stop-color='#b3a0dc'/></linearGradient>
<linearGradient id='${p}-bevel' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.85'/><stop offset='.4' stop-color='#fff' stop-opacity='0'/><stop offset='.6' stop-color='#6a4ca8' stop-opacity='0'/><stop offset='1' stop-color='#5a3d98' stop-opacity='.7'/></linearGradient>
<radialGradient id='${p}-sheen' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='#fff' stop-opacity='.42'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient>
<linearGradient id='${p}-lens' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2a292f'/><stop offset='1' stop-color='#18171c'/></linearGradient>
<linearGradient id='${p}-lcd' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#b4b8ad'/><stop offset='1' stop-color='#8e9389'/></linearGradient>
<linearGradient id='${p}-key' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#5a5763'/><stop offset='.55' stop-color='#38353f'/><stop offset='1' stop-color='#24222a'/></linearGradient>
<radialGradient id='${p}-btn' cx='.36' cy='.32' r='.78'><stop offset='0' stop-color='#6b6874'/><stop offset='.5' stop-color='#3d3a44'/><stop offset='1' stop-color='#25232b'/></radialGradient>
<radialGradient id='${p}-cone' cx='.45' cy='.42' r='.55'><stop offset='0' stop-color='#c87a3a'/><stop offset='.22' stop-color='#e9cf96'/><stop offset='.6' stop-color='#c9a868'/><stop offset='1' stop-color='#8f7448'/></radialGradient>
<filter id='${p}-under' x='-5%' y='-5%' width='110%' height='110%'><feGaussianBlur stdDeviation='.7'/></filter>
<clipPath id='${p}-clip'><path d='${BODY}'/></clipPath></defs>
<path d='${BODY}' fill='var(--cgb-body)'/>
<g fill='var(--rd-ink)' opacity='.24'>
  <rect x='15' y='14' width='218' height='388' rx='21'/>
  <rect x='33' y='204' width='181' height='142' rx='16'/>
  <path d='M31 214H218V223H31ZM82 321h64v28H82z'/>
</g>
<path d='M17 203H231M28 213H220M82 316h31v-29h22v-37h29M87 324h34v-31h22v-32h23M86 331h67v-14h37' stroke='var(--rd-paper)' stroke-width='2' fill='none' opacity='.36'/>
<path d='${BODY}' fill='${u('shell')}' opacity='.38'/>
<g clip-path='${u('clip')}' filter='${u('under')}'>
<rect x='12' y='190' width='224' height='214' rx='10' fill='#6f6a8f' opacity='.07'/>
<path d='M114 188h20v26h-20z' fill='#c9893f' opacity='.1'/>
<circle cx='64' cy='290' r='36' fill='#7d68b4' opacity='.26'/>
<circle cx='160' cy='296' r='21' fill='#7d68b4' opacity='.24'/><circle cx='201' cy='270' r='21' fill='#7d68b4' opacity='.24'/>
${each([98,140],x=>`<rect x='${x-19}' y='362' width='38' height='16' rx='8' fill='#7d68b4' opacity='.2' transform='rotate(-25 ${x} 370)'/>`)}
${each([[24,206],[224,206],[124,236],[24,396],[224,396],[104,338]],s=>`<g opacity='.6'><circle cx='${s[0]}' cy='${s[1]}' r='7.5' fill='#9a84cf' opacity='.75'/><circle cx='${s[0]}' cy='${s[1]}' r='2.6' fill='#6f58a8'/></g>`)}
<g transform='translate(22 318)' opacity='.72'>
<rect width='48' height='56' rx='3' fill='#3f6b4c' opacity='.78'/>
<path d='M6 8h20M6 16h30M10 30h28M6 44h18M3 4v48M45 12v38M17 28v-8h7' stroke='#7fae7c' stroke-width='.7' fill='none' opacity='.75'/>
<g fill='#b9b39a'>${run(4,29.2,2.8,4.6)}${run(4,29.2,2.8,13.8)}${run(5,25.4,3.2,34.6)}${run(5,25.4,3.2,45.8)}<rect x='6.6' y='23' width='1.6' height='.9'/><rect x='6.6' y='26' width='1.6' height='.9'/></g>
<rect x='28' y='6' width='12' height='8' rx='1' fill='#1d2721'/><rect x='8' y='22' width='9' height='6' rx='1' fill='#1d2721'/><rect x='24' y='36' width='16' height='10' rx='1' fill='#1d2721'/>
<circle cx='26' cy='38' r='.7' fill='#4a5a4e'/>
<text x='32' y='42.6' text-anchor='middle' font-family='Inter, sans-serif' font-weight='700' font-size='2.6' fill='#7d8a80'>CPU CGB</text>
<text x='34' y='11.2' text-anchor='middle' font-family='Inter, sans-serif' font-weight='600' font-size='2.2' fill='#6e7a70'>RAM</text>
<text x='12.5' y='26.2' text-anchor='middle' font-family='Inter, sans-serif' font-weight='600' font-size='2' fill='#6e7a70'>AMP</text>
<rect x='6' y='32' width='11' height='4.4' rx='2.2' fill='#a9acb0'/><rect x='7' y='32.8' width='9' height='1' rx='.5' fill='#fff' opacity='.45'/>
${each([[22,22],[26,22],[42,30]],s=>`<rect x='${s[0]}' y='${s[1]}' width='2.4' height='1.4' fill='#a8835a'/>`)}
${each([[8,12],[8,40],[42,40]],s=>`<rect x='${s[0]}' y='${s[1]}' width='3' height='1.3' fill='#2a2a2a' stroke='#c9c2a0' stroke-width='.3'/>`)}
<circle cx='40' cy='22' r='2.4' fill='#26303a' stroke='#8f9aa6' stroke-width='.4'/><path d='M38.6 22h2.8' stroke='#8f9aa6' stroke-width='.4'/>
${each([[6,50],[12,50],[18,50],[36,24],[42,24]],s=>`<circle cx='${s[0]}' cy='${s[1]}' r='1.3' fill='#d2c79a'/>`)}
</g>
<path d='M60 318V250h8V214' fill='none' stroke='#c9893f' stroke-width='5' opacity='.1'/>
<circle cx='196' cy='378' r='25' fill='${u('cone')}' opacity='.6'/>
<circle cx='196' cy='378' r='25' fill='none' stroke='#6d5634' stroke-width='1.2' opacity='.42'/>
<circle cx='196' cy='378' r='12' fill='none' stroke='#a78756' stroke-width='.8' opacity='.7'/>
</g>
<g clip-path='${u('clip')}'>
<path d='${BODY}' fill='none' stroke='#8d72c8' stroke-width='9' opacity='.55'/>
<path d='${BODY}' fill='none' stroke='${u('bevel')}' stroke-width='4'/>
<rect x='7.5' y='7.5' width='233' height='409' rx='19' fill='none' stroke='#a991d8' stroke-width='1.2' opacity='.6'/>
<ellipse cx='66' cy='58' rx='112' ry='56' fill='${u('sheen')}' transform='rotate(-32 66 58)'/>
<path d='M6 330V30A22 22 0 0 1 28 8H120' fill='none' stroke='#fff' stroke-opacity='.55' stroke-width='1.6' stroke-linecap='round'/>
</g>
<path d='M26 16H222Q234 16 234 28V181Q234 191 224 193Q125 208 24 193Q14 191 14 181V28Q14 16 26 16Z' fill='${u('lens')}' stroke='var(--cgb-dark)' stroke-width='2'/>
<path d='M17 180V29Q17 19 28 19H220' stroke='var(--rd-paper)' stroke-opacity='.34' fill='none'/>
<rect x='51' y='33' width='146' height='126' rx='3' fill='#0e0e11'/>
<rect x='53' y='35' width='142' height='122' rx='2' fill='${u('lcd')}'/>
<rect x='53' y='35' width='142' height='122' rx='2' fill='#1b2a12' opacity='.08'/>
<g data-boot style='display:none'>
<rect data-light x='53' y='35' width='142' height='122' rx='2' fill='#f3f7ff'/>
<text x='124' y='98' text-anchor='middle' font-family='Hubot Sans, Inter, sans-serif' font-weight='800' font-style='italic' font-size='19' letter-spacing='-.3' fill='#2b3fd6'>${word}</text>
<g data-bar><rect x='82' y='111' width='84' height='12' rx='1' fill='#111'/><text x='124' y='119.6' text-anchor='middle' font-family='Inter, sans-serif' font-weight='700' font-size='7.4' letter-spacing='.2' fill='#fff'>Ryan DeBoer</text></g>
<path d='M53 120L120 35H150L53 157Z' fill='#fff' opacity='.07'/>
</g>
<circle data-led cx='33' cy='80' r='3.2' fill='#3a1212'/>
<path d='M38.5 76.5a5 5 0 0 1 0 7M41.5 74.5a8 8 0 0 1 0 11M44.5 72.5a11 11 0 0 1 0 15' fill='none' stroke='#8a8994' stroke-width='.9'/>
<text x='34' y='96' text-anchor='middle' font-family='Inter, sans-serif' font-weight='600' font-size='5.2' letter-spacing='.6' fill='#8a8994'>POWER</text>
<text x='124' y='177' text-anchor='middle' font-family='Inter, sans-serif' font-weight='700' font-size='13' letter-spacing='1.2'><tspan fill='#b9b9c3'>GAME BOY </tspan>${color}</text>
<rect x='53' y='35' width='142' height='122' fill='${u('sheen')}' style='opacity:var(--cgb-glint,0)'/>
<path d='M18 120L120 20H170L18 172Z' fill='#fff' opacity='.05'/>
<path d='M18 98L96 20H110L18 112Z' fill='#fff' opacity='.1'/>
<g opacity='.15' fill='var(--rd-ink)'>
  ${each([25,34,43,52,61,70],x=>`<rect x='${x}' y='218' width='5' height='8' rx='1'/>`)}
  <rect x='179' y='218' width='34' height='15' rx='2'/>
  <rect x='91' y='247' width='34' height='16' rx='1'/>
  <path d='M62 389H151V397H62ZM156 343H218V348H156Z'/>
</g>
<g opacity='.68' fill='var(--cgb-dark)'>
<rect x='85' y='214' width='78' height='21' rx='10.5' stroke='var(--cgb-dark)' fill='none' stroke-width='2'/>
<text x='124' y='229' text-anchor='middle' font-family='Inter, sans-serif' font-weight='800' font-size='13'>Nintendo</text>
</g>
<circle cx='64' cy='290' r='37' fill='none' stroke='#fff' stroke-opacity='.4' stroke-width='1.2'/>
<circle cx='64' cy='290' r='38.5' fill='none' stroke='#7f68b8' stroke-opacity='.5'/>
${each([[160,296],[201,270]],k=>`<circle cx='${k[0]}' cy='${k[1]+1}' r='20' fill='var(--cgb-dark)' stroke='var(--cgb-light)' stroke-width='2'/>`)}
<g id='${p}-controls'>
<path d='M51 253h26v24h24v26H77v24H51v-24H27v-26h24z' transform='translate(0 3)' fill='var(--rd-ink)' stroke='#1e1c23' stroke-width='2' stroke-linejoin='round'/>
<path d='M51 253h26v24h24v26H77v24H51v-24H27v-26h24z' fill='${u('key')}' stroke='#1e1c23' stroke-width='2' stroke-linejoin='round'/>
<path d='M53 256h22M30 280h20M80 280h18' stroke='#fff' stroke-opacity='.2' stroke-width='1.4' stroke-linecap='round'/>
<path d='M59 267l5 -7 5 7zM59 313l5 7 5 -7zM41 285l-7 5 7 5zM87 285l7 5 -7 5z' fill='var(--rd-ink)' opacity='.65'/>
<circle cx='64' cy='290' r='6' fill='#141317' opacity='.5'/>
${each([[160,296,'B','b'],[201,270,'A','a']],k=>`<g data-${k[3]}><circle cx='${k[0]}' cy='${k[1]+2}' r='17' fill='var(--rd-ink)'/><circle cx='${k[0]}' cy='${k[1]}' r='16' fill='${u('btn')}'/><ellipse cx='${k[0]-5}' cy='${k[1]-6}' rx='6' ry='3.5' fill='#fff' opacity='.2' transform='rotate(-30 ${k[0]-5} ${k[1]-6})'/><text x='${k[0]}' y='${k[1]+4.5}' text-anchor='middle' font-family='Inter, sans-serif' font-weight='700' font-size='12' fill='var(--rd-paper)' opacity='.55'>${k[2]}</text></g>`)}
${each([98,140],x=>`<g transform='rotate(-25 ${x} 370)'><rect x='${x-17}' y='364' width='34' height='13' rx='6.5' fill='none' stroke='#7f68b8' stroke-opacity='.6'/><rect x='${x-15}' y='365.5' width='30' height='10' rx='5' fill='${u('key')}'/></g>`)}
</g>
${each([98,140],x=>`<g transform='rotate(-25 ${x} 370)'><text x='${x}' y='389' text-anchor='middle' font-size='7' font-family='Inter,sans-serif' letter-spacing='.7' font-weight='800' fill='var(--rd-ink)' opacity='.56'>${x===98?'SELECT':'START'}</text></g>`)}
${each(grille,g=>`<circle cx='${(196+g[0]).toFixed(1)}' cy='${(378+g[1]).toFixed(1)}' r='2.4' fill='#4b3a6e' opacity='.55'/>`)}
</svg>`}
function mountGbc(host,o){o=o||{};host.classList.add('gbc-wrap');host.innerHTML=`<div class='gbc'>${gbcSvg(o.id||'gbc')}</div><span class='sel' aria-hidden='true'><span class='sel__chip'>${o.chip||'layer / Game Boy Color'}</span></span><button type='button' class='gbc__key gbc__b' aria-label='${o.b||'B button'}'></button><button type='button' class='gbc__key gbc__a' aria-label='${o.a||'A button'}'></button>`;return host}

/* the boot, as a function of milliseconds since the press: the screen lights (260), T10 GAMES lands a letter every 70 from 180,
   each running pink, purple, green, yellow to blue over 900, then the name bar (420, from 1000). Below 0 the screen is off. */
const HUE=['#e8317e','#7a4fc9','#2fae5f','#f2b51c','#2b3fd6'],KEY=[.18,.36,.54,.72,1],BOOT_MS=1640;
function boot(root,ms,off){const g=$('[data-boot]',root);if(!g)return;const on=ms>=0,led=$('[data-led]',root);g.style.display=on?'':'none';if(led)led.setAttribute('fill',on&&!(off>=1)?'#e5322d':'#3a1212');if(!on)return;
g.style.opacity=1-clamp(off||0);$('[data-light]',g).style.opacity=soft(ms/260);
$$('[data-ch]',g).forEach((el,i)=>{const u=clamp((ms-180-i*70)/900);let o=1,c=HUE[4];if(u<=0){o=0;c=HUE[0]}else if(u<KEY[0]){o=pop(u/KEY[0]);c=HUE[0]}else{for(let k=1;k<5;k++){if(u<=KEY[k]){c=mix(HUE[k-1],HUE[k],pop((u-KEY[k-1])/(KEY[k]-KEY[k-1])));break}}}
if(el instanceof SVGElement){el.style.fillOpacity=o;el.style.fill=c}else{el.style.opacity=o;el.style.color=c}});
$('[data-bar]',g).style.opacity=soft((ms-1000)/420)}

/* PlayDraft board */
const CAT={Platformers:'#ffd23f',Shooters:'#ff8f8f',Adventure:'#35d68a',RPG:'#c79bff',Strategy:'#78b7ff','Sports, Racing & Party':'#d18242'};
const GAMES={kind:'Video Games pack',title:'My top 10 games',shield:'/images/about-channel/shield-games.svg',pack:'#78b7ff',deep:'#132b52',cats:CAT,sub:'Draft position 1 · 10 of 10 picks',picks:[['Conker’s Bad Fur Day','Platformers'],['Pokémon FireRed','RPG'],['World of Warcraft','RPG'],['Rock Band','Sports, Racing & Party'],['Perfect Dark','Shooters'],['Super Mario Odyssey','Platformers'],['TMNT: Turtles in Time','Adventure'],['Pokémon Trading Card Game','Strategy'],['Final Fantasy IV','RPG'],['NBA Hangtime','Sports, Racing & Party']]};
const no=i=>'1.'+String(i+1).padStart(2,'0');
function pdr(d,o){o=o||{};const rows=each(d.picks,(p,i)=>`<li class='pdr__row'><span class='pdr__n'>${no(i)}</span><span class='pdr__row-body'><span class='pdr__clock'>On the clock</span><span class='pdr__pick'>${p[0]}</span><span class='pdr__cat' style='--cat:${d.cats[p[1]]||''}'>${p[1]}</span></span></li>`);
return `<div class='pdr${o.line?' pdr--line':''}' style='--pack:${d.pack};--pack-deep:${d.deep}'><div class='pdr__top'><img class='pdr__shield' src='${d.shield}' alt='${d.kind} shield' width='44' height='51'><div><span class='pdr__kind'>${d.kind}</span><span class='pdr__title'>${d.title}</span></div></div><div class='pdr__card'><div class='pdr__drafter'><span class='pdr__avatar' aria-hidden='true'>R</span><div class='pdr__drafter-text'><b>RDEBOER</b><small data-sub>${d.sub}</small></div></div><ol class='pdr__rows'>${rows}</ol></div></div>`}
/* the site's desk-pick entrance: each row 360ms, 35ms apart, from 80ms */
function rowsAt(root,ms){$$('.pdr__row',root).forEach((li,i)=>{const u=ms===Infinity?1:out((ms-80-(i+1)*35)/360);li.style.opacity=u>=1?'':u;li.style.translate=u>=1?'':'0 '+((1-u)*6).toFixed(2)+'px'})}
/* a draft replayed: one pick every gap ms, the next one reading On the clock */
function draftAt(root,ms,gap){gap=gap||140;const rows=$$('.pdr__row',root),n=rows.length,done=ms===Infinity||ms<0,made=done?n:clamp(Math.floor(ms/gap),0,n);
rows.forEach((li,i)=>{li.classList.toggle('is-open',!done&&i===made);li.classList.toggle('is-wait',!done&&i>made);const b=li.lastElementChild,u=done||i>=made?1:out((ms-(i+1)*gap)/360);b.style.opacity=u>=1?'':u;b.style.translate=u>=1?'':'0 '+((1-u)*6).toFixed(2)+'px'});
const s=$('[data-sub]',root);if(s)s.textContent='Draft position 1 · '+made+' of '+n+' picks'}

/* a click starts a run; a scene seek stops them all and sets the state itself */
const runs={};
function play(key,dur,fn,done){cancelAnimationFrame(runs[key]);delete runs[key];if(still()){fn(dur);if(done)done();return}const t0=performance.now();const tick=now=>{const ms=Math.min(dur,Math.max(0,now-t0));fn(ms);if(ms<dur)runs[key]=requestAnimationFrame(tick);else{delete runs[key];if(done)done()}};runs[key]=requestAnimationFrame(tick)}
function halt(){Object.keys(runs).forEach(k=>{cancelAnimationFrame(runs[k]);delete runs[k]})}
const busy=k=>k in runs;
return {$,$$,clamp,bez,out,pop,soft,mix,each,still,nav,footer,chrome,gbcSvg,mountGbc,boot,BOOT_MS,pdr,rowsAt,draftAt,no,play,halt,busy,GAMES,CAT};
})();
export default KIT;
