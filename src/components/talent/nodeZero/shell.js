import outfits from '../../../images/press/level-16/outfits.webp';
import { ROLE_LINE } from '../../../data/site';
export const shell = `<div id="stage" class="opening">
<div id="sky"></div><div id="sunset"></div><div id="ghost" class="reel" aria-hidden="true"></div><div id="dots"></div>
<h1 id="intro" aria-label="I started with a pencil."><span>I started with a pencil<b>.</b></span></h1>
<h1 id="word" class="reel"></h1>
<p id="story"><b>Here’s how I leveled up.</b><i></i><span>16 years later I prototype in code and teach agents what to keep.</span></p>
<p id="me" class="role-line">${ROLE_LINE}</p>
<p id="subtitle"><strong>My skill tree</strong>Seven chapters, Level 1 to 16</p>
<div id="pts" role="img"><span class="roll" aria-hidden="true"><pre></pre></span><span>points earned</span></div>
<svg id="moon" width="400" height="400" viewBox="-200 -200 400 400" aria-hidden="true"><clipPath id="mc"><circle r="150"/></clipPath>
<g clip-path="url(#mc)"><rect x="-150" y="-150" width="300" height="300" fill="#535d6f"/><circle cx="-14" cy="-16" r="152" fill="#6b7689"/><circle id="mf" r="150" fill="#fff" opacity="0"/></g>
<g fill="none"><circle r="157" stroke="#0e0e0e" stroke-width="24"/><circle r="157" stroke="#3a414f" stroke-width="18"/><circle r="164" stroke="#7b8698" stroke-width="3" stroke-dasharray="300 999" transform="rotate(-175)"/><circle r="157" stroke="#17181b" stroke-width="9"/>
<circle id="arc" r="157" stroke="#f03d01" stroke-width="9" transform="rotate(-90)"/></g><circle id="wave" r="157" fill="none" stroke="#f03d01" stroke-width="6" opacity="0"/>
<path d="M-178-11h20v22h-20zM158-11h20v22h-20z" fill="#f2b632" stroke="#0e0e0e" stroke-width="3" stroke-linejoin="round"/></svg>
<svg id="links" width="1440" height="900" aria-hidden="true"></svg>
<div id="trees"></div>
<section id="cards" aria-label="Mastered"><h2>Mastered<small id="tally"></small></h2><div></div></section>
<div id="hero" role="img" aria-label="Cartoon Ryan resting both hands on a giant pencil"><i><img alt="" fetchpriority="high" src="${outfits}"></i><i></i></div>
<div id="lv" role="img"><small>LV</small><span class="roll" aria-hidden="true"><pre></pre></span></div>
<nav id="plinth" aria-label="Pick a chapter"><div id="xp"><i></i></div></nav>
<button id="skyLight" aria-label="Switch to night">
<svg class="sunny" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="13" fill="var(--gd)" stroke="var(--or)" stroke-width="2"/><path stroke="var(--or)" stroke-linecap="round" stroke-width="3" d="M24 2v4m0 36v4M2 24h4m36 0h4M8 8l3 3m26 26 3 3M8 40l3-3m26-26 3-3"/></svg>
<svg class="luna" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="lunar" cx=".67" cy=".3" r=".76"><stop stop-color="white"/><stop offset=".67" stop-color="var(--sl)"/><stop offset="1" stop-color="var(--dim)"/></radialGradient></defs><path fill="url(#lunar)" d="M26 5a19 19 0 1 0 17 24A16 16 0 0 1 26 5Z"/><path fill="white" d="M35 5q.7 8 7 8-6.3.6-7 8-.6-7.4-7-8 6.4-.5 7-8m8 13q.4 4 4 4-3.6.4-4 4-.4-3.6-4-4 3.6-.4 4-4"/><g fill="var(--st)" opacity=".21"><circle cx="15" cy="30" r="3"/><circle cx="21" cy="35" r="1.6"/></g></svg>
<span aria-hidden="true">Switch to night</span></button>
<div id="eq">Abilities</div><div id="abil"></div>
<div id="fx" aria-hidden="true"></div>
<div id="tip" role="status"></div>
<button id="recap"></button><button id="gain" class="text-link" hidden>Motion <b>+2</b> <i>→</i></button>
<div id="player"><button id="watch" class="btn btn--primary btn--lg"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor"/></svg><span></span><time aria-hidden="true"></time></button><button id="today" class="text-link">Jump to today <i>→</i></button><a id="more" data-route="/about/" hidden>More about me <i>→</i></a></div>
<div id="acts"><button id="inspectStep" class="text-link" aria-expanded="false" aria-controls="readStep"></button><button id="compare" class="text-link" aria-expanded="false" aria-controls="cut">Compare motion</button><div id="tools"></div><button id="toSkills" class="text-link" aria-controls="cards">Explore skills <i>↓</i></button></div>
<section id="cut" hidden><h2></h2><p aria-live="polite"></p><div role="group" aria-label="Compare the two versions"><button data-cut="0" class="btn btn--secondary btn--sm">First pass</button><button data-cut="1" class="btn btn--secondary btn--sm">My edit</button><button id="closeCut" class="text-link">Back to Dive</button></div></section>
<section id="readStep" hidden></section>
<div id="veil" hidden role="dialog" aria-modal="true" aria-labelledby="ct"></div></div>`;
