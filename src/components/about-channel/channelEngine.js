import { CAREER } from './careerPicks';
import { observeLayout } from '../../utils/observeLayout';
import { mountCase } from './earbudScene';
/* The About hero: eight ranked lists, each on the object it belongs to.
   Ported from the RD Channel frame. The TV and the iMac have scenes of their own. */
import { letterPodcasts, writePodcasts } from './podcastInk';
import { mountIpod } from './ipodScene';
import { mountTv } from './tvScene';
import { mountStudio } from './studioScene';
import { illustrator } from './illustrator';
import { imac } from './imacScene';
import { mountFootballScene } from './footballScene';
import { mountGameBoy } from './gameScene';

export function startChannel(K,archive){
const ease='cubic-bezier(.2,.8,0,1)';
const visited=new Set();
const D=document,$=K.$;
const drafts={"games":{"title":"My top 10 games","pack":"video-games","picks":[{"title":"Conker’s Bad Fur Day","cat":"Platformers"},{"title":"Pokémon FireRed","cat":"RPG"},{"title":"World of Warcraft","cat":"RPG"},{"title":"Rock Band","cat":"Sports, Racing & Party"},{"title":"Perfect Dark","cat":"Shooters"},{"title":"Super Mario Odyssey","cat":"Platformers"},{"title":"TMNT: Turtles in Time","cat":"Adventure"},{"title":"Pokémon Trading Card Game","cat":"Strategy"},{"title":"Final Fantasy IV","cat":"RPG"},{"title":"NBA Hangtime","cat":"Sports, Racing & Party"}]},"pokemon":{"title":"My top 10 Pokémon","pack":"custom","picks":[{"title":"Charizard"},{"title":"Eevee"},{"title":"Alakazam"},{"title":"Ampharos"},{"title":"Lugia"},{"title":"Togepi"},{"title":"Mew"},{"title":"Torchic"},{"title":"Articuno"},{"title":"Luxio"}]},"tv":{"title":"Favorite TV series of all time","pack":"all-tv","picks":[{"title":"Breaking Bad"},{"title":"Survivor"},{"title":"Dragon Ball Z / Super"},{"title":"The Pitt"},{"title":"The Office"},{"title":"The Traitors"},{"title":"From"},{"title":"Friends"},{"title":"Stranger Things"},{"title":"Prison Break"}]},"movies":{"title":"Favorite movies of all time","pack":"movies","picks":[{"title":"Avengers: Endgame","label":"2019"},{"title":"Back to the Future Part II","label":"1989"},{"title":"Die Hard","label":"1988"},{"title":"I Love You, Man","label":"2009"},{"title":"Baby Driver","label":"2017"},{"title":"The Martian","label":"2015"},{"title":"The Avengers","label":"2012"},{"title":"Fight Club","label":"1999"},{"title":"The Lion King","label":"1994"},{"title":"The Empire Strikes Back","label":"1980"}]},"podcasts":{"title":"My top 10 podcasts","pack":"custom","picks":[{"title":"The Fantasy Footballers"},{"title":"Rob Has a Podcast"},{"title":"Dive Radio"},{"title":"Late-Round Fantasy Football"},{"title":"Dynasty Nerds"},{"title":"I Will Teach You to Be Rich"},{"title":"Diabetech"},{"title":"Dive Club"},{"title":"The Daily"},{"title":"Mastering Diabetes"}]},"designers":{"title":"Favorite designers and influences","pack":"custom","picks":[{"title":"Michael Riddering"},{"title":"Tommy Geoco"},{"title":"Jared Tredly"},{"title":"Derek Briggs"},{"title":"Loredana Crisan"},{"title":"Paul Junn"},{"title":"Dianne Alter"},{"title":"Brad Frost"},{"title":"Kirk McNeill"},{"title":"Minsang Choi"}]},"songs":{"title":"My top 10 songs","pack":"custom","picks":[{"title":"Babe I’m Gonna Leave You","sub":"Led Zeppelin"},{"title":"Come Together","sub":"The Beatles"},{"title":"Hammer to Fall","sub":"Queen"},{"title":"Africa","sub":"Toto"},{"title":"The Masterplan","sub":"Oasis"},{"title":"I’ve Just Seen a Face","sub":"The Beatles"},{"title":"Peace of Mind","sub":"Boston"},{"title":"Counting Stars","sub":"OneRepublic"},{"title":"Tom Sawyer","sub":"Rush"},{"title":"How to Save a Life","sub":"The Fray"}]},"goat":{"title":"My GOAT athletes","pack":"goat-athletes","picks":[{"title":"Peyton Manning","cat":"Football"},{"title":"Michael Jordan","cat":"Basketball"},{"title":"Cooper Kupp","cat":"Football"},{"title":"Von Miller","cat":"Football"},{"title":"Scottie Pippen","cat":"Basketball"},{"title":"Luke Kuechly","cat":"Football"},{"title":"Alvin Kamara","cat":"Football"},{"title":"Drue Tranquill","cat":"Football"},{"title":"Tony Hawk","cat":"Other","label":"Skateboarding"},{"title":"Kevin McHale","cat":"Basketball"}]}},dlg=$('#memories'),motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
$('#close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const root=$('#opening'),jump=[...root.querySelectorAll('.capSeg')];
let n=0;
document.querySelectorAll('.snap8').forEach(btn=>btn.onclick=()=>{
$('#label').textContent='At home';
$('#title').textContent=btn.querySelector('span').textContent;
const photo=btn.querySelector('img').cloneNode();photo.className='full8';
$('#contents').replaceChildren(photo);dlg.showModal()
});
const desk=root.querySelector('.machine'),photos=[...desk.querySelectorAll('.snap8')],gb=desk.querySelector('.cgb');
let playing=false,timers=[],active8=[];
const move8=(node,frames,duration,delay=0)=>{if(motion)active8.push(node.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.78,.25,1)'}))};
const rows=(list)=>'<ol>'+list.map((p,i)=>'<li><b>'+String(i+1).padStart(2,'0')+'</b>'+p.title+(p.label?'<small>'+p.label+'</small>':'')+'</li>').join('')+'</ol>';
const sets=jump.map((_,i)=>{
 const panel=D.createElement('div');
 panel.hidden=true;
 panel.className=i===0?'c1set':i<4?'set8':'set8 collection collection'+(i-4);
 desk.append(panel);
 return panel;
});
let buds,gameboy,studio,ipod,tvScene,football,dex,tv,picture;
function prepare(i){
 const panel=sets[i];
 if(panel.childElementCount)return;
 if(i===0){
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label','My top 10 video games, on a PlayDraft draft board');
  panel.innerHTML='<div class="c1set__in">'+K.pdr(K.GAMES,{line:true})+'<div class="c1cap">My personal draft board.</div></div>';
  gameboy=mountGameBoy(gb,{motion,onStep:d=>step(d),onHome:()=>home()});
 }else if(i===1){
  panel.innerHTML=imac(illustrator('Artists &amp; designers',rows(drafts.designers.picks)));
  panel.querySelector('article').insertAdjacentHTML('beforeend','<div class="select8">'+[0,50,100].flatMap(x=>[0,50,100].map(y=>x===50&&y===50?'':'<i style="left:'+x+'%;top:'+y+'%"></i>')).join('')+'</div>');
  studio=mountStudio(panel,{motion});
 }else if(i===2){
  panel.innerHTML='<div class="catalog8"><article><div class="stamp8">Special edition</div><strong>Movie<br>night</strong><span>1980 – 2019</span></article><article><h3>My top ten</h3>'+rows(drafts.movies.picks)+'</article></div>';
 }else if(i===3){
  panel.innerHTML='<div class="pad8"><h3>My podcast queue</h3><ol>'+drafts.podcasts.picks.map((pick,k)=>'<li><b>'+two(k)+'</b><span>'+pick.title+'</span></li>').join('')+'</ol></div><button type="button" class="pod8" aria-label="Earbud case"></button>';
  letterPodcasts(panel.querySelector('.pad8'));
  buds=mountCase(panel.querySelector('.pod8'),motion);
 }else{
  panel.innerHTML=addedScenes[i-4];
  if(i===4){
   const tracks=[...panel.querySelectorAll('[data-track]')];
   ipod=mountIpod(panel.querySelector('.miniPod'),drafts.songs.picks,{motion,onSong:index=>tracks.forEach((b,k)=>b.setAttribute('aria-pressed',k===index))});
   tracks.forEach((b,k)=>b.onclick=()=>ipod.song(k));
  }else if(i===5){
   panel.innerHTML='<div class="cabinet"><div class="caseSide"></div><div class="caseTop"></div><div class="feet"></div>'+panel.innerHTML+'</div>';
   tv=panel.querySelector('.tube');
   wireTv();
   tvScene=mountTv(panel,{K,motion,tune,replay:()=>show(5,true,true,0,true)});
  }else if(i===6){
   dex=panel.querySelector('.dex');
   wireDex();
  }else football=mountFootballScene(panel,{motion,replay:()=>football.play(true)});
 }
}

const addedScenes=[
 `<div class="mixSheet"><header>RD &nbsp; / &nbsp; 10 songs</header><h3>My set list</h3><ol>${drafts.songs.picks.map((p,i)=>'<li><button data-track="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+p.title+'<small>'+p.sub+'</small></span></button></li>').join('')}</ol></div><div class="miniPod" role="group" aria-label="iPod mini, playing"><img src="/images/about-channel/ipod.webp" alt=""><div class="podScreen"><p class="podHead"><svg viewBox="0 0 6 7" aria-hidden="true"><path class="podPlay" d="M0 0 6 3.5 0 7z"/><path class="podPause" d="M0 0h2v7H0zM4 0h2v7H4z"/></svg>Now Playing<i aria-hidden="true"></i></p><p class="podCount"></p><p class="podTitle"><span></span></p><p class="podArtist"></p><p class="podBar" aria-hidden="true"><i></i></p><p class="podTime" aria-hidden="true"><span class="podGone"></span><span class="podLeft"></span></p></div><button type="button" data-pod="shuffle" aria-label="Shuffle"></button><button type="button" data-pod="back" aria-label="Previous song"></button><button type="button" data-pod="next" aria-label="Next song"></button><button type="button" data-pod="toggle" aria-label="Pause"></button></div><span class="podTip">Shuffle ↗</span>`,
 `<div class="tube"><div class="crtWell"><div class="glass"><div class="broadcast"><header><span class="channelRead"></span><span>STEREO</span></header><h3>My favorite TV series</h3>${drafts.tv.picks.map((p,i)=>'<button><b>'+String(i+1).padStart(2,'0')+'</b>'+p.title+'</button>').join('')}</div></div></div><div class="deck"><p class="deckName" aria-hidden="true"><b>RD</b> REMOTE</p><i class="deckSpeaker" aria-hidden="true"></i><div class="deckBay"><button type="button" class="deckSlot" aria-label="Replay the TV top 10 VHS"><small>VHS</small></button></div><div class="deckKeys"><button class="keyUp" aria-label="Channel up"><i></i>CHAN +</button><button class="keyDown" aria-label="Channel down"><i></i>CHAN −</button><button class="dialDim" aria-pressed="false" aria-label="Dim the picture"><i></i>DIM</button><button class="ejectKey" aria-label="Eject the tape"><i></i>EJECT</button><button class="powerKey" aria-label="Power off"><i></i>POWER</button></div></div></div>`,
 `<div class="dex"><div class="shell"><div class="visor"><button class="lens" aria-label="Scan a random pick"></button><i></i><i></i><i></i></div><div class="scanFrame"><div class="scanInfo" aria-live="polite"></div></div><div class="rankRead"></div><button class="dpad" data-skip="1" aria-label="Next entry">✚</button></div><div class="flap"><div class="inner"><header>My top 10 Pokémon</header><div class="entries">${drafts.pokemon.picks.map((p,i)=>'<button data-pick="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+p.title+'</button>').join('')}</div><div class="switches"><button data-skip="-1" aria-label="Previous entry">◀</button><button data-skip="1" aria-label="Next entry">▶</button><span>POKÉDEX</span></div></div><div class="outer"></div></div><div class="spine"></div></div>`,
 `<div class="roster"><section><header>R. DEBOER &nbsp; / &nbsp; ALL-TIME</header><h3>My GOAT athletes</h3>${rows(drafts.goat.picks.map(p=>({...p,label:p.label||p.cat})))}</section></div><img class="irish" src="/images/about-channel/football.svg" alt="Notre Dame football">`
];
const entries=[
 ['006','Fire / Flying','M12 1C15 9 5 9 8 16Q5 15 5 10C-4 26 27 28 20 9L17 13Q18 6 12 1Z'],
 ['133','Normal','M12 2 22 12 12 22 2 12Z M12 7 7 12 12 17 17 12Z'],
 ['065','Psychic','M1 12Q12 -4 23 12Q12 28 1 12Z M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0'],
 ['181','Electric','M12 1 3 14H11L8 23 22 9H14L19 1Z'],
 ['249','Psychic / Flying','M1 21Q4 2 23 3L18 8H11L16 10 12 14H7L10 16 4 21Z'],
 ['175','Fairy','M12 0Q14 10 23 12Q14 14 12 24Q10 14 1 12Q10 10 12 0'],
 ['151','Psychic','M12 1a11 11 0 1 0 .01 0M12 4a8 8 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0'],
 ['255','Fire','M12 1C15 9 5 9 8 16Q5 15 5 10C-4 26 27 28 20 9L17 13Q18 6 12 1Z'],
 ['144','Ice / Flying','M10 1H14V9L21 5 23 9 16 12 23 15 21 19 14 15V23H10V15L3 19 1 15 8 12 1 9 3 5 10 9Z'],
 ['404','Electric','M12 1 3 14H11L8 23 22 9H14L19 1Z']
];
const two=i=>String(i+1).padStart(2,'0');
let choice=0,channel=0;
function selectEntry(i,flash=true){
 choice=(i+10)%10;
 const [id,type,icon]=entries[choice],name=drafts.pokemon.picks[choice].title;
 dex.querySelector('.scanInfo').innerHTML='<small>No. '+id+'</small><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+icon+'"/></svg><strong>'+name+'</strong><span>'+type+'</span>';
 dex.querySelector('.rankRead').textContent=two(choice)+' / 10';
 dex.querySelectorAll('[data-pick]').forEach((b,k)=>b.setAttribute('aria-pressed',k===choice));
 if(flash&&motion)move8(dex.querySelector('.scanInfo'),[{clipPath:'inset(50% 0)'},{clipPath:'inset(0)'}],250);
}
function wireDex(){
 dex.querySelectorAll('[data-pick]').forEach((b,i)=>b.onclick=()=>selectEntry(i));
 dex.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>selectEntry(choice+Number(b.dataset.skip)));
 dex.querySelector('.lens').onclick=()=>selectEntry(choice+1+Math.floor(Math.random()*9));
 dex.onkeydown=e=>{if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();selectEntry(choice+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}};
}
function tune(i,change=true){
 channel=(i+10)%10;
 tv.querySelector('.channelRead').textContent='CH '+two(channel);
 picture.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===channel));
 if(change&&motion)tvScene.snow();
 if(change&&motion)move8(picture,[{filter:'brightness(1.45)',translate:'0 1cqw'},{filter:'brightness(1)',translate:'0 0'}],210);
}
function wireTv(){
 picture=tv.querySelector('.broadcast');
 tv.querySelector('.keyUp').onclick=()=>tune(channel+1);tv.querySelector('.keyDown').onclick=()=>tune(channel-1);
picture.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>tune(i));
const dim=tv.querySelector('.dialDim');
dim.onclick=()=>{const low=tv.classList.toggle('low');dim.setAttribute('aria-pressed',low)};
}
function switchOnPanel(animate){
 if(n===6){
 selectEntry(0,false);
 if(!animate)return;
 const bootRate=.75;
 const boot=(selector,frames,duration,delay)=>move8(dex.querySelector(selector),frames,duration/bootRate,delay/bootRate);
 boot('.flap',[{transform:'perspective(140cqw) rotateY(-179deg)'},{transform:'perspective(140cqw) rotateY(0deg)'}],690,170);
 boot('.scanInfo',[{opacity:0,clipPath:'inset(49% 0)'},{opacity:1,clipPath:'inset(0)'}],320,440);
 boot('.lens',[{filter:'brightness(.65)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],620,160);
 }
 if(n===5){
 tune(0,false);
 }
}

function openBook8(book,delay){
 const SEG_OVERLAP=1.5;
   const TURN_MS = 740, TURN_SHADE = .14, TURN_N = 48;
  const TURN_DUSK = .022;       // a sheet on the cover lies that much further from the lamp than the page
  const TURN_WAITING = .004;   // a face waiting its turn: painted, never seen

  const ramp = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const hump = (a, b, c, x) => (x < b ? ramp(a, b, x) : 1 - ramp(b, c, x));
  const bezier = (x1, y1, x2, y2) => (x) => {
    let lo = 0, hi = 1, k = x;
    for (let i = 0; i < 26; i++) {
      k = (lo + hi) / 2;
      if (3 * x1 * k * (1 - k) ** 2 + 3 * x2 * k * k * (1 - k) + k ** 3 < x) lo = k; else hi = k;
    }
    return 3 * y1 * k * (1 - k) ** 2 + 3 * y2 * k * k * (1 - k) + k ** 3;
  };




  const SWING = bezier(.48, 0, .55, .95);
  const swingAt = (u) => -180 * SWING(u);

  const bowAt = (u) => -20 * hump(0, .16, .5, u) + 13 * hump(.42, .7, 1, u) + 4 * hump(.38, .51, .64, u);


  const sheetTransform = (g, swing, bow) => {
    const camera = `translateX(${g.W / 2}px) perspective(${g.P}px) translateX(${-g.W / 2}px)`;
    const hinge = `${camera} rotateY(${swing}deg)`;
    return bow === undefined ? hinge : `${hinge} translateX(${g.wA - SEG_OVERLAP}px) rotateY(${bow}deg)`;
  };
  const turnAnimations = (g, { a, b, shadow, cover }, dir, opts) => {
    const rad = Math.PI / 180;
    const pose = (o) => {
      const u = dir > 0 ? o : 1 - o;
      const th = swingAt(u), de = bowAt(u);
      const t = th * rad, d = (th + de) * rad;
      const qx = g.hx + g.wA * Math.cos(t), qz = -g.wA * Math.sin(t);
      const fx = qx + g.wB * Math.cos(d), fz = qz - g.wB * Math.sin(d);
      return {
        th, de, t, d,
        aUp: Math.sin(t) * (g.ex - g.hx) + Math.cos(t) * g.P > 0,
        bUp: Math.sin(d) * (g.ex - qx) + Math.cos(d) * (g.P - qz) > 0,
        edge: g.ex + (fx - g.ex) * g.P / (g.P - fz) - g.hx,   // where the free edge falls on the page
      };
    };
    const offs = Array.from({ length: TURN_N + 1 }, (_, i) => i / TURN_N);
    const poses = offs.map(pose);
    const flips = (key) => {
      const out = [];
      for (let i = 1; i <= TURN_N; i++) {
        if (poses[i][key] === poses[i - 1][key]) continue;
        let lo = offs[i - 1], hi = offs[i];
        for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (pose(m)[key] === poses[i - 1][key]) lo = m; else hi = m; }
        out.push(hi);
      }
      return out;
    };
    const frames = (fn) => offs.map((o, i) => ({ offset: o, ...fn(poses[i]) }));






    const WAITING = TURN_WAITING;
    const faceFrames = (at, upAtStart, front) => {
      const shown = (o) => at.reduce((up, x) => (o >= x ? !up : up), upAtStart) === front;


      const value = (o) => shown(o) ? 1 : WAITING;
      const list = [0, 1].map((o) => ({ offset: o, opacity: value(o) }));
      for (const x of at) {
        list.push({ offset: x, opacity: value(x - 1e-6) }, { offset: Math.min(1, x + .0005), opacity: value(x + .0005) });
      }
      return list.sort((m, n) => m.offset - n.offset);
    };



    const tilt = (deg) => (Math.abs(deg) < .05 ? -.05 : deg).toFixed(3);
    const anims = [
      a.seg.animate(frames((q) => ({ transform: sheetTransform(g, tilt(q.th)) })), opts),
      b.seg.animate(frames((q) => ({ transform: sheetTransform(g, tilt(q.th), tilt(q.de)) })), opts),
      shadow.animate(frames((q) => ({
        transform: `translateX(${Math.max(0, q.edge - 6).toFixed(1)}px) scaleX(${((80 + 170 * ramp(0, 85, -q.th)) / 300).toFixed(3)})`,
        opacity: Math.max(WAITING, .36 * ramp(0, 16, -q.th) * (1 - ramp(62, 105, -q.th))),
      })), opts),
    ];


    anims.push(cover.animate(frames((q) => ({
      transform: `scaleX(${(Math.max(0, -q.edge) * 1.3 / 300 + .001).toFixed(3)})`,
      opacity: Math.max(WAITING, .24 * ramp(92, 121, -q.th) * (1 - ramp(122, 169, -q.th))),
    })), opts));

    const dusk = (q) => TURN_DUSK * hump(70, 130, 167, -q.th);
    for (const [s, key, ang] of [[a, 'aUp', (q) => q.t], [b, 'bUp', (q) => q.d]]) {
      const at = flips(key);
      for (const [right, plane] of s.stocks) {
        const x = right - (s === b ? g.wA - SEG_OVERLAP : 0);
        anims.push(plane.animate(frames((q) => ({
          transform: `${sheetTransform(g, tilt(q.th), s === b ? tilt(q.de) : undefined)} translateX(${x}px) rotateY(90deg)`,
          opacity: ramp(2, 24, -ang(q) / rad) * (1 - ramp(91, 110, -ang(q) / rad)),
        })), opts));
      }
      anims.push(
        s.front.animate(faceFrames(at, poses[0][key], true), opts),
        s.back.animate(faceFrames(at, poses[0][key], false), opts),
        s.shades[0].animate(frames((q) => ({ opacity: Math.max(WAITING, TURN_SHADE * (1 - Math.cos(ang(q)))) })), opts),
        s.shades[1].animate(frames((q) => ({ opacity: Math.max(WAITING, TURN_SHADE * (1 + Math.cos(ang(q))), dusk(q)) })), opts),
        s.sheen.animate(frames((q) => ({
          transform: `translateX(${(g.W * (.95 - 1.45 * ramp(0, 75, -q.th))).toFixed(1)}px)`,
          opacity: Math.max(WAITING, .9 * hump(0, 26, 72, -q.th)),
        })), opts),
      );
    }

    anims.edges = poses.map((q) => q.edge);
    return anims;
  };



 book.querySelectorAll('.fold8,.shade8').forEach(el=>el.remove());
 if(!motion)return;
 const W=book.clientWidth/2,wA=Math.round(W*.46);
 const g={W,wA,wB:W-wA,hx:0,P:Math.max(1400,W*5),ex:W/2};
 const add=(parent,cls)=>{const el=document.createElement('div');el.className=cls;parent.append(el);return el};
 const sheet=book.firstElementChild;
 const part=(x,width)=>{
 const seg=add(book,'fold8');seg.style.width=width+'px';seg.setAttribute('aria-hidden','true');
 const front=add(seg,'face8'),back=add(seg,'face8');
 const art=add(front,'print8');art.style.cssText='width:'+W+'px;left:'+(-x)+'px';
 const reverse=sheet.cloneNode(true);reverse.style.cssText='position:absolute;top:0;height:100%;width:'+W+'px;left:'+(-x)+'px;transform:scaleX(-1);text-align:center;display:grid;place-content:center';back.append(reverse);
 const sheen=add(front,'shine8');
 return {seg,front,back,sheen,stocks:[],shades:[add(front,'ink8'),add(back,'ink8')]};
 };
 const shadow=add(book,'shade8'),cover=add(book,'shade8 left8');
 const opts={duration:TURN_MS,delay,fill:'both',easing:'linear'};
 const turns=turnAnimations(g,{a:part(0,wA),b:part(wA-SEG_OVERLAP,W-wA+SEG_OVERLAP),shadow,cover},1,opts);
 // Blend the two moving pieces into the actual page before removing them.
 const settle={duration:65,delay:delay+TURN_MS-65,fill:'forwards',easing:'ease-out'};
 active8.push(...turns,sheet.animate([{opacity:0},{opacity:1,offset:.18},{opacity:1}],{...settle,fill:'backwards'}));
 for(const piece of book.querySelectorAll('.fold8'))active8.push(piece.animate([{opacity:1},{opacity:1,offset:.18},{opacity:0}],settle));
 turns[0].onfinish=()=>book.querySelectorAll('.fold8,.shade8').forEach(el=>el.remove());
}
const capText=$('.capRow p'),capLive=$('.capLive');
function caption(i=playing?n:-1){
 const on=i>=0;
 capText.querySelector('.capNum').textContent=on?two(i)+' / 08':'';
 capText.querySelector('b').textContent=on?jump[i].dataset.name:'My top 10s';
 const preview=capText.querySelector('small');
 preview.textContent=on?'1.01 '+jump[i].dataset.top:'Pick one of eight';
 preview.style.visibility=preview.scrollWidth>preview.clientWidth?'hidden':'';
}
function show(j,animate=true,load=true,direction=0,force=false,gameRate=1){
 cancelScroll();
 const base=[prop,gb,...photos,...sets];
 const before=base.filter(el=>!el.hidden&&!el.inert);
 const positions=new Map(before.map(el=>{
  const css=getComputedStyle(el);
  return [el,{translate:css.translate,opacity:css.opacity}];
 }));
 tvScene?.stop();studio?.stop();football?.stop();ipod?.hide();K.halt();gameboy?.stop();
 active8.forEach(a=>a.cancel());active8=[];timers.forEach(clearTimeout);timers=[];
 sets[2].querySelectorAll('.fold8,.shade8').forEach(el=>el.remove());
 buds?.stop();
 n=j;playing=load;
 if(playing)prepare(n);
 placeProp();root.classList.toggle('listOpen',playing);
 gb.hidden=!playing||n!==0;
 photos.forEach(p=>p.hidden=playing);
 sets.forEach((el,i)=>el.hidden=i!==n||!playing);
 const after=base.filter(el=>!el.hidden);
 const current=playing?n+1:0,delta=current-lastScene;
 const replay=playing&&visited.has(n)&&!force;
 const scene=animate&&motion&&!replay;
 lastScene=current;
 if(animate&&motion&&delta){
  const dir=direction||Math.sign(delta);
  before.filter(el=>!after.includes(el)).forEach(el=>{
   el.hidden=false;el.inert=true;travel(el,false,dir,replay,positions.get(el));
  });
  // On tablets the notebook returns below the photos as the reading copy collapses.
  after.filter(el=>!before.includes(el)||(!playing&&el===prop))
   .forEach(el=>travel(el,true,dir,replay));
 }
 after.forEach(el=>el.inert=false);
 $('#readP').hidden=!playing;
 caption();
 capLive.textContent=playing?jump[n].dataset.name+', '+(n+1)+' of '+jump.length:animate?'Photos':'';
 prev8.setAttribute('aria-label',playing&&n===0?'Previous: photos':'Previous top 10');
 next8.setAttribute('aria-label',playing&&n===jump.length-1?'Next: photos':'Next top 10');
 jump.forEach((el,i)=>el.setAttribute('aria-current',String(playing&&n===i)));
 updateReading();
 if(!playing)return;
 visited.add(n);
 switchOnPanel(scene);
 if(n===0)gameboy.play(sets[0],scene,gameRate);
 if(n===1)studio.play(scene);
 if(n===5)tvScene.play(scene);
 if(n===7)football.play(scene);
 if(n===4)ipod.show(scene,active8);
 if(n===3){
  buds.show(scene);
  if(scene)writePodcasts(sets[n],active8);
 }
 if(!scene)return;
 if(n===2)openBook8(sets[2].querySelector('.catalog8'),220);
 if([2,4,6].includes(n)){
  const start=n===2?600:n===6?550:300;
  sets[n].querySelectorAll('li').forEach((li,i)=>move8(li,[{opacity:0,translate:'0 4px'},{opacity:1,translate:'0 0'}],160,start+i*42));
 }
}
// Photos sit between the last and first lists, outside the numbered segments.
function step(d,animate=true){
 const target=!playing?(d>0?0:jump.length-1):n+d;
 if(target<0||target>=jump.length)return home(d);

 show(target,animate,true,d);
}
root.onkeydown=e=>{
 if(e.key==='Escape'&&playing){
  const fromReading=reader.contains(e.target);
  home();
  if(fromReading)capBar.scrollIntoView({behavior:'instant',block:'center'});
 }
};

let swipe;
const machine=$('.machine');
const dragTargets=()=>[...machine.children].filter(el=>el!==reader&&!el.hidden&&!el.inert&&el!==capBar&&!(el===prop&&narrow.matches));
function resetDrag(){
 if(!swipe)return;
 for(const el of swipe.nodes)el.style.removeProperty('translate');
 swipe=null;
}
machine.addEventListener('pointerdown',e=>{
 resetDrag();machine.swept=false;
 if(!e.isPrimary||e.button!==0)return;
 swipe={x:e.clientX,y:e.clientY,id:e.pointerId,nodes:dragTargets()};
});
machine.addEventListener('pointermove',e=>{
 if(!swipe||e.pointerId!==swipe.id)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
 if(!machine.swept&&Math.abs(dy)>=Math.abs(dx)){resetDrag();return}
 if(!machine.swept)machine.setPointerCapture(e.pointerId);
 machine.swept=true;
 if(motion)for(const el of swipe.nodes)el.style.translate=Math.sign(dx)*Math.min(Math.abs(dx),machine.clientWidth*.22)+'px 0';
});
machine.addEventListener('pointercancel',resetDrag);
machine.addEventListener('pointerup',e=>{
 if(!swipe||e.pointerId!==swipe.id)return;
 const dx=e.clientX-swipe.x;
 if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(e.clientY-swipe.y)){
  machine.swept=true;step(dx>0?-1:1);
 }else if(machine.swept&&motion){
  for(const el of swipe.nodes)active8.push(el.animate([{translate:el.style.translate},{translate:'0 0'}],{duration:140,easing:ease}));
 }
 resetDrag();
});
machine.addEventListener('click',e=>{if(machine.swept&&e.detail){machine.swept=false;e.stopImmediatePropagation()}},true);

const prop=document.createElement('div');
prop.className='storyProp';
prop.hidden=true;
desk.append(prop);
const num=i=>String(i+1).padStart(2,'0');
const links=render=>Object.entries(CAREER).map(([id,name],i)=>'<a href="#'+id+'" aria-label="Pick '+num(i)+', '+name+'" style="--i:'+i+'">'+render(name,i)+'</a>').join('');
prop.innerHTML='<strong>Career top 10</strong>'+links((name,i)=>'<b>'+num(i)+'</b>'+name)+'<a class="open11" href="#next"><b>11</b>On the clock…</a>';
// The notebook stays below the caption on tablets. Phone layouts omit it in CSS.
const narrow=window.matchMedia('(max-width:900px)');
const placeProp=()=>{prop.hidden=playing&&!narrow.matches};
narrow.addEventListener('change',placeProp);
let lastScene=0;
function travel(el,enter,dir,replay,from){
 if(enter&&n===5&&!replay)return;
 const paper=el===prop||photos.includes(el)||el===sets[2]||el===sets[7];
 const duration=replay?160:!enter?180:paper?360:el===sets[1]?520:440;
 const delay=enter&&!replay?60:0;
 const x=(enter?dir:-dir)*(replay?5:enter?32:24);
 const rest={translate:'0 0'},edge={translate:x*desk.clientWidth/100+'px 0'};
 // The photos and notebook already have their own responsive CSS angles.
 if(enter&&!replay&&(el===sets[2]||el===sets[7])){
  edge.rotate=dir+'deg';rest.rotate='0deg';
 }
 const travelFrames=enter?[edge,rest]:[from?{translate:from.translate}:rest,edge];
 const fade=enter?[{opacity:0},{opacity:1}]:[{opacity:from.opacity},{opacity:0}];
 const fadeDelay=enter?delay:replay?0:40;
 active8.push(el.animate(travelFrames,{duration,delay,fill:'backwards',easing:ease}),
  el.animate(fade,{duration:replay?160:enter?120:140,delay:fadeDelay,fill:'both',easing:'linear'}));
 if(!enter)timers.push(setTimeout(()=>{el.hidden=true;el.inert=false},duration));
}
function home(direction=0,animate=true){
 const focus=D.activeElement;
 if((machine.contains(focus)||reader.contains(focus))&&focus!==prev8&&focus!==next8){
  const destination=direction?(direction>0?next8:prev8):jump[n];
  destination.focus({preventScroll:true});
 }

 show(0,animate,false,direction);
}
$('#readP').onclick=()=>home();

let scrollFrame=0;
function cancelScroll(){cancelAnimationFrame(scrollFrame)}
function bringIntoView(){
 const r=machine.getBoundingClientRect();
 const available=window.innerHeight-80;
 const height=r.height+capBar.offsetHeight+12;
 if(r.top>=80&&r.top+height<=window.innerHeight)return;
 const start=window.scrollY,delta=r.top-80-Math.max(0,(available-height)/2);
 const began=performance.now();
 const tick=now=>{
  const t=motion?Math.min(1,Math.max(0,(now-began)/200)):1;
  window.scrollTo({top:start+delta*(1-(1-t)**3),behavior:'instant'});
  if(t<1)scrollFrame=requestAnimationFrame(tick);
 };
 cancelScroll();tick(began);
}
for(const type of ['pointerdown','wheel','keydown'])window.addEventListener(type,cancelScroll,{passive:true});
jump.forEach((btn,i)=>btn.onclick=e=>{show(i,e.detail!==0,true);
 if(motion||e.detail===0)bringIntoView();
 else {
  pages[i].tabIndex=-1;
  pages[i].focus({preventScroll:true});
  pages[i].scrollIntoView({behavior:'instant',block:'start'});
 }});
// The caption bar: eight segments and two arrows. Pointing at a segment names it before you commit.
const capBar=$('.capBar'),[prev8,next8]=capBar.querySelectorAll('.capArrow');
prev8.onclick=e=>step(-1,e.detail!==0);next8.onclick=e=>step(1,e.detail!==0);
jump.forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType==='mouse')caption(i)};b.onfocus=()=>{if(b.matches(':focus-visible'))caption(i)};b.onpointerleave=b.onblur=()=>caption()});
capBar.onkeydown=e=>{
 const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;
 e.preventDefault();
 const onSegment=jump.includes(e.target);
 step(d,false);
 if(onSegment&&playing){
  jump[n].focus({preventScroll:true});
  bringIntoView();
 }
};
// Give the miniature objects a readable counterpart using the same picks and actions.
const reader=D.createElement('div');
reader.className='channel-reading';
const lists=[drafts.games,drafts.designers,drafts.movies,drafts.podcasts,drafts.songs,drafts.tv,drafts.pokemon,drafts.goat];
const actions=[null,'.screen8 li button',null,null,'[data-track]','.broadcast button','[data-pick]',null];
function selectRow(i,k){
 if(!playing||n!==i)show(i,false,true);
 sets[i].querySelectorAll(actions[i])[k].click();
}
const pages=lists.map((list,i)=>{
 const section=D.createElement('section');
 const title=D.createElement('h3');
 title.textContent=jump[i].dataset.name;
 title.id='reading-'+i;
 section.setAttribute('aria-labelledby',title.id);
 const ol=D.createElement('ol');
 for(const [k,item] of list.picks.entries()){
  const row=D.createElement('li'),control=D.createElement(actions[i]?'button':'div');
  const rank=D.createElement('b'),name=D.createElement('span');
  rank.textContent=two(k);name.textContent=item.title;
  control.append(rank,name);
  const detail=item.sub||item.label||(i===7?item.cat:'');
  if(detail){
   const meta=D.createElement('small');meta.textContent=detail;name.append(meta);
  }
  if(actions[i]){
   control.type='button';
   control.onclick=()=>{
    selectRow(i,k);
   };
  }
  row.append(control);ol.append(row);
 }
 section.append(title,ol);
 reader.append(section);
 return section;
});
function updateReading(){
 // Keep the full transcript after the career stories on the photo stop.
 // Active lists and reduced-motion controls stay in their original tab order.
 const parent=motion?(playing?machine:archive):root;
 if(reader.parentNode!==parent)parent.append(reader);
 pages.forEach((el,i)=>el.hidden=motion&&(!playing||i!==n));
 reader.hidden=motion&&!playing;
}
function measureDesk(){
 const readHeight=motion?reader.offsetHeight:0;
 machine.style.setProperty('--reading-height',readHeight+'px');
 machine.style.setProperty('--notebook-height',prop.offsetHeight+'px');
 const preview=capText.querySelector('small');
 preview.style.visibility=preview.scrollWidth>preview.clientWidth?'hidden':'';
}
// The notebook's height affects the observed layout. Defer writes until
// WebKit has finished reporting the current frame's sizes.
const stopMeasuring=observeLayout([reader,prop,capText,capText.querySelector('small')],measureDesk);
const pressed=new MutationObserver(()=>{
 if(!playing||!actions[n])return;
 const buttons=pages[n].querySelectorAll('button');
 sets[n].querySelectorAll(actions[n]).forEach((b,i)=>buttons[i]?.setAttribute('aria-pressed',b.getAttribute('aria-pressed')||'false'));
});
sets.forEach(el=>pressed.observe(el,{attributes:true,subtree:true,attributeFilter:['aria-pressed']}));
show(0,false,false);
// The nudge beside the headline is the same cartridge: it flies over and goes in.
const popIn=$('.popIn'),popCart=popIn.querySelector('img');
popIn.onclick=e=>{
 const from=popCart.getBoundingClientRect(),wide=popCart.offsetWidth;
 const flyIn=motion&&e.detail!==0&&!visited.has(0);
 show(0,e.detail!==0,true,0,false,.75);bringIntoView();
 jump[0].focus({preventScroll:true});
 if(!flyIn)return;
 // where the cartridge will be once the console has finished arriving
 const moves=gb.getAnimations(),was=moves.map(a=>a.currentTime);
 moves.forEach(a=>{a.currentTime=5000});
 const to=gameboy.cart.getBoundingClientRect(),toWide=gameboy.cart.offsetWidth;
 moves.forEach((a,i)=>{a.currentTime=was[i]});
 const flyer=popCart.cloneNode(),o=root.getBoundingClientRect(),mid=r=>[r.left+r.width/2-o.left,r.top+r.height/2-o.top];
 const [x0,y0]=mid(from),[x1,y1]=mid(to),k=toWide/wide;
 flyer.className='popFlyer';flyer.style.width=wide+'px';flyer.style.left=x0+'px';flyer.style.top=y0+'px';
 root.append(flyer);gameboy.cart.style.opacity=0;
 const fly=flyer.animate([{transform:'translate(-50%,-50%) rotate(9deg)'},{transform:`translate(-50%,-50%) translate(${(x1-x0)*.55}px,${(y1-y0)*.55-60}px) rotate(-8deg) scale(${1+(k-1)*.55})`,offset:.55},{transform:`translate(-50%,-50%) translate(${x1-x0}px,${y1-y0}px) rotate(1deg) scale(${k})`}],{duration:gameboy.flightMs,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
 const land=()=>{flyer.remove();gameboy.cart.style.opacity=''};
 fly.onfinish=land;fly.oncancel=land;active8.push(fly);
};
const readPicks=$('.heroLinks a'),heading=$('#picks h2');
heading.tabIndex=-1;
readPicks.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 if(playing)home();
 e.preventDefault();
 try{window.history.pushState(null,'','#picks')}catch{}
 heading.focus({preventScroll:true});
 $('#picks').scrollIntoView({behavior:motion?'smooth':'instant'});
 if(motion)$('#p01').animate([{boxShadow:'inset 0 0 0 2px var(--rd-signal)'},{boxShadow:'inset 0 0 0 0 transparent'}],{duration:750,delay:300});
});
root.scenes={get tv(){return tvScene},get studio(){return studio},get football(){return football}};
return ()=>{
 cancelScroll();
 for(const type of ['pointerdown','wheel','keydown'])window.removeEventListener(type,cancelScroll);
 stopMeasuring();pressed.disconnect();
 narrow.removeEventListener('change',placeProp);
 tvScene?.stop();studio?.stop();football?.stop();ipod?.hide();buds?.stop();timers.forEach(clearTimeout);active8.forEach(a=>a.cancel());K.halt()};
}
