# Yellow Flash Studio website

Plain HTML and CSS, no trackers and nothing loaded from other sites. Hosted on GitHub Pages.

- **Change or add a game:** edit `tools/games.mjs`, put its pictures in `img/<game>/`, add their sizes to `tools/sizes.json`, then run `node tools/build.mjs`. This rewrites `index.html`, `games/`, `privacy/`, `404.html` and `app-ads.txt`.
- **Look:** `style.css`. Hunted Doll Eater has its own, `games/hunted-doll-eater/doll.css`.
- **`app-ads.txt`** must stay at the top level of the site. The lines are written at the end of `tools/build.mjs`.
- **Privacy addresses** (`/privacy/<game>/`) are used in Play Console. Do not rename them.

Fonts: Anybody and Hanken Grotesk, both under the SIL Open Font License (see `fonts/`). Game art and names belong to Yellow Flash Studio.
