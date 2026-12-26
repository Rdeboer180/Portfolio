import outfits from '../../../images/press/level-16/outfits.webp';
// The page is saved once at build time, so this runs before it is first drawn:
// a dark browser never sees the light page flash, or the other way round.
// TalentTreePage takes over from here.
const early = `<script>(function(s,n){s.classList.toggle('night',n);var p=s.closest('.talent-page');if(p)p.classList.toggle('talent-page--night',n)})(document.currentScript.parentElement,matchMedia('(prefers-color-scheme: dark)').matches)</script>`;
export const shell = `<div id="stage" class="night">${early}
<div id="sky"></div><div id="ghost" class="reel" aria-hidden="true"></div><div id="dots"></div>
<h1 id="word" class="reel"></h1>
<p id="story"><b></b><i></i><span></span></p>
<p id="me"><b>My skill tree.</b>Ryan DeBoer</p>
<div id="pts" role="img"><span class="roll" aria-hidden="true"><pre></pre></span><span>points earned</span></div>
<svg id="moon" width="400" height="400" viewBox="-200 -200 400 400" aria-hidden="true"><clipPath id="mc"><circle r="150"/></clipPath>
<g clip-path="url(#mc)"><rect x="-150" y="-150" width="300" height="300" fill="#535d6f"/><circle cx="-14" cy="-16" r="152" fill="#6b7689"/><circle id="mf" r="150" fill="#fff" opacity="0"/></g>
<g fill="none"><circle r="157" stroke="#0e0e0e" stroke-width="24"/><circle r="157" stroke="#3a414f" stroke-width="18"/><circle r="164" stroke="#7b8698" stroke-width="3" stroke-dasharray="300 999" transform="rotate(-175)"/><circle r="157" stroke="#17181b" stroke-width="9"/>
<circle id="arc" r="157" stroke="#f03d01" stroke-width="9" transform="rotate(-90)"/></g><circle id="wave" r="157" fill="none" stroke="#f03d01" stroke-width="6" opacity="0"/>
<path d="M-178-11h20v22h-20zM158-11h20v22h-20z" fill="#f2b632" stroke="#0e0e0e" stroke-width="3" stroke-linejoin="round"/></svg>
<svg id="links" width="1440" height="900" aria-hidden="true"></svg>
<div id="trees"></div>
<section id="cards" aria-label="Mastered"><h2>Mastered</h2><div></div></section>
<div id="hero" role="img" aria-label="Cartoon Ryan resting both hands on a giant pencil"><i><img alt="" fetchpriority="high" src="${outfits}"></i><i></i></div>
<div id="lv" role="img"><small>LV</small><span class="roll" aria-hidden="true"><pre></pre></span></div>
<nav id="plinth" aria-label="Pick a level"><div id="xp"><i></i></div></nav>
<div id="eq">Abilities</div><div id="abil"></div>
<div id="fx" aria-hidden="true"></div>
<p id="note"><svg viewBox="0 0 22 30"><path d="M11 28C9 20 10 11 12 3M4 10l8-8 7 9"/></svg>pick a skill</p>
<div id="tip" role="status"></div>
<button id="recap"></button><div id="tools"></div><div id="veil" hidden role="dialog" aria-modal="true" aria-labelledby="ct"></div></div>`;
