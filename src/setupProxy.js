// Local review of the binder with Ryan's chosen card heroes:
//
//   REACT_APP_BINDER=on REACT_APP_BINDER_HEROES=review npm start
//
// serves /__review/card-heroes/<slug>.png straight from the design folder, the
// newest version of each study's artwork. Create React App runs this file in
// the dev server only: no build reads it, nothing is copied into public/, and
// so nothing here can ship. The heroes are AI-generated review drafts, several
// showing employer branding, and stay private until each is cleared
// (CARD_HEROES in src/components/binder/binderCards.ts).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FOLDER = 'plans/new/CardConceptHeros/Ryan_DeBoer_Case_Study_Preview_Graphics_Final/artwork';

/** The folder, from BINDER_HERO_DIR, this checkout, or the main checkout when this is a git worktree. */
const heroDir = () => {
  if (process.env.BINDER_HERO_DIR) return process.env.BINDER_HERO_DIR;
  const roots = [process.cwd()];
  try {
    const common = execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim();
    roots.push(path.dirname(path.resolve(common)));
  } catch {
    // Not a git checkout; this checkout's own folder is the only candidate.
  }
  return roots.map((root) => path.join(root, FOLDER)).find((dir) => fs.existsSync(dir));
};

module.exports = (app) => {
  app.use('/__review/card-heroes', (req, res) => {
    const slug = (req.path.match(/^\/([a-z0-9-]+)\.png$/) || [])[1];
    const dir = slug && heroDir();
    if (!dir) {
      res.status(404).end();
      return;
    }
    // `<slug>-preview-v<n>.png`, highest n: a revised hero replaces the old one.
    const versions = fs.readdirSync(dir)
      .map((file) => file.match(new RegExp(`^${slug}-preview-v(\\d+)\\.png$`)))
      .filter(Boolean)
      .sort((a, b) => Number(b[1]) - Number(a[1]));
    if (!versions.length) {
      res.status(404).end();
      return;
    }
    res.set('Cache-Control', 'no-store');
    res.sendFile(path.join(dir, versions[0][0]));
  });
};
