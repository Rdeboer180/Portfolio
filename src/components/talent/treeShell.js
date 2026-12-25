// This static shell is also the clean mount point after prerendering.
export const treeShell = `<div id="levelRoot" class="tree-scroll" tabindex="0" role="region" aria-label="Skill tree. Sixteen years in seven words. Scroll to read.">
  <div id="track">
    <div id="pin">
      <header id="nav">
        <a class="logo" href="/">Ryan DeBoer</a>
        <nav class="links" aria-label="Primary">
          <a class="l" href="/about/">About</a>
          <a class="l" href="/#projects">Work</a>
          <a class="l" href="/notes/">Notes</a>
          <a class="l" href="/resume/">Resume</a>
          <a class="treeBtn treeBtn--sec" href="mailto:rdeboer180@gmail.com">Email me</a>
          <button id="menuBtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span aria-hidden="true"></span></button>
        </nav>
        <div id="menu">
          <a href="/about/">About</a>
          <a href="/#projects">Work</a>
          <a href="/notes/">Notes</a>
          <a href="/resume/">Resume</a>
          <a class="treeBtn" href="mailto:rdeboer180@gmail.com">Email me</a>
        </div>
      </header>
      <section id="rack" class="tile" aria-label="Mastered skills and points spent">
        <i class="rm a"></i><i class="rm b"></i><i class="rm c"></i><i class="rm d"></i>
        <div class="lab" aria-hidden="true">Mastered</div>
        <div id="slots" aria-hidden="true"></div>
        <div id="total" aria-hidden="true"><span class="num"><span class="dg" id="d1"></span><span class="dg" id="d0"></span></span><span class="of">/ 89 points</span></div>
        <p class="sr" id="rackText"></p>
      </section>
      <section id="story" class="tile" aria-label="Skill branches">
        <i class="rm a"></i><i class="rm b"></i><i class="rm c"></i><i class="rm d"></i>
        <ol id="sentence" aria-label="The seven words. Jump to one."></ol>
        <button class="treeBtn" id="advance">Answer ↓</button>
      </section>
      <div id="stage" aria-hidden="true"></div>
      <div id="fly" aria-hidden="true"></div>
    </div>
  </div>
</div>`;
