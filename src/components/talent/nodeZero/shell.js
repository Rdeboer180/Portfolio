// Stable scene markup shared by prerender and the interactive mount.
export const shell = `<div id="stage" class="night">
<div id="sky" aria-hidden="true"></div><div id="sunset"></div><div id="ghost" class="reel" aria-hidden="true"></div><div id="dots"></div>
<h1 id="word" class="reel"></h1>
<p id="story"><b></b><i></i><span></span></p>
<div id="pts" role="img"><span class="roll" aria-hidden="true"><pre></pre></span><span>91 points</span></div>
<svg id="moon" width="400" height="400" viewBox="-200 -200 400 400" aria-hidden="true"><clipPath id="mc"><circle r="150"/></clipPath>
<g clip-path="url(#mc)"><rect x="-150" y="-150" width="300" height="300" fill="rgb(83 93 111)"/><circle cx="-14" cy="-16" r="152" fill="rgb(107 118 137)"/><circle id="mf" r="150" fill="var(--rd-paper)" opacity="0"/></g>
<g fill="none"><circle r="157" stroke="rgb(14 14 14)" stroke-width="24"/><circle r="157" stroke="rgb(58 65 79)" stroke-width="18"/><circle r="164" stroke="rgb(123 134 152)" stroke-width="3" stroke-dasharray="300 999" transform="rotate(-175)"/><circle r="157" stroke="rgb(23 24 27)" stroke-width="9"/>
<circle id="arc" r="157" stroke="var(--rd-signal-orange)" stroke-width="9" transform="rotate(-90)"/></g><circle id="wave" r="157" fill="none" stroke="var(--rd-signal-orange)" stroke-width="6" opacity="0"/>
<path d="M-178-11h20v22h-20zM158-11h20v22h-20z" fill="rgb(242 182 50)" stroke="rgb(14 14 14)" stroke-width="3" stroke-linejoin="round"/></svg>
<svg id="links" width="1440" height="900" aria-hidden="true"></svg>
<div id="trees"></div>
<section id="cards" aria-label="Mastered"><h2>Mastered <small id="tally"></small></h2><div></div></section>
<button id="hero" type="button" aria-haspopup="dialog" aria-label="See Ryan up close"></button>
<div id="lv" role="img"><small>LV</small><span class="roll" aria-hidden="true"><pre></pre></span></div>
<nav id="plinth" aria-label="Jump to a chapter"></nav>
<div id="eq">Abilities</div><div id="abil"></div>
<div id="tip" role="status"></div>
<section id="lesson" aria-label="Chapter experience">
  <div class="legend"><strong id="meterLabel"></strong><span id="meterPeriod"></span><button id="gainText" type="button" aria-controls="readStep"></button></div>
  <div class="track"><div class="rail" role="progressbar" aria-labelledby="meterLabel meterPeriod" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="seats"></div></div>
 </section><div id="dropLayer" aria-hidden="true"></div>
<div id="subtitle">16 years in design, from pencil to code.</div>
<button id="skyLight" aria-label="Switch to daylight">
<svg class="luna" viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
<defs><radialGradient id="lunar" cx=".67" cy=".3" r=".76"><stop stop-color="white"/><stop offset=".67" stop-color="var(--sl)"/><stop offset="1" stop-color="var(--dim)"/></radialGradient></defs>
<path fill="url(#lunar)" d="M26 5a19 19 0 1 0 17 24A16 16 0 0 1 26 5Z"/>
<path fill="white" d="M35 5q.7 8 7 8-6.3.6-7 8-.6-7.4-7-8 6.4-.5 7-8m8 13q.4 4 4 4-3.6.4-4 4-.4-3.6-4-4 3.6-.4 4-4"/>
<circle cx="15" cy="30" r="3" fill="var(--st)" opacity=".2"/><circle cx="21" cy="35" r="1.6" fill="var(--st)" opacity=".23"/>
</svg>
<svg class="sunny" width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="13" fill="var(--gd)" stroke="var(--or)" stroke-width="2"/><path stroke="var(--or)" stroke-linecap="round" stroke-width="3" d="M24 2v4m0 36v4M2 24h4m36 0h4M8 8l3 3m26 26 3 3M8 40l3-3m26-26 3-3"/></svg>
<span>Switch to daylight</span></button>
<div id="player">
<button class="sticker" id="watch"><svg width="15" height="16" viewBox="0 0 16 16" aria-hidden="true"><path id="symbol" fill="currentColor" d="M3 1L15 8 3 15Z"/></svg><b>Watch my story</b><time>0:20</time></button>
<button id="today" class="storyLink">Jump to today →</button>
<a class="storyLink" id="caseLink" href="/about/" data-route="/about/" hidden>More about me →</a>
</div>
<button id="compare" hidden aria-expanded="false" aria-controls="cut edits"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M10 1v18M7 4H2v12h5m6-12h5v12h-5"/></svg>Compare motion</button><div id="cut" hidden aria-live="polite"><small>DIVE / PROTOTYPING</small><h2></h2><p></p></div><div id="edits" hidden role="group" aria-label="Compare the mastery animation"><button id="oldCut" data-cut="0">First pass</button><button id="newCut" data-cut="1">My edit</button><button id="closeEdit">Back to Dive</button></div>
<div id="veil" hidden role="dialog" aria-modal="true" aria-labelledby="ct"></div></div>`;
