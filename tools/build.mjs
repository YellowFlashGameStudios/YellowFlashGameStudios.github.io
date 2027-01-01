// Writes every page of the site. No packages needed: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { studio, partners, games, unlisted } from './games.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sizes = JSON.parse(readFileSync(join(root, 'tools/sizes.json')));
const dead = JSON.parse(readFileSync(join(root, 'tools/doll-title.json')));
const save = (path, html) => { const f = join(root, path); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html.replace(/\n\s*\n+/g, '\n')); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const link = ([label, href]) => (href ? `<a href="${esc(href)}">${esc(label)}</a>` : esc(label));

const img = (up, path, alt, { lazy = true, cls = '' } = {}) => {
  const [w, h] = sizes[path];
  return `<img src="${up}img/${path}.webp" alt="${esc(alt)}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ''}${cls ? ` class="${cls}"` : ''}>`;
};

const head = ({ up, title, desc, path, share = 'img/share.jpg', theme = '#ffd60a', css = 'style.css', index = true }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${studio.url}/${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${studio.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${studio.url}/${path}">
<meta property="og:image" content="${studio.url}/${share}">
<meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="${theme}">
<link rel="icon" href="${up}img/favicon.png">
<link rel="apple-touch-icon" href="${up}img/icon-192.png">
<link rel="stylesheet" href="${up}${css}">
</head>`;

const foot = (up, privacy = 'privacy/') => `<footer class="foot">
  <p>${studio.name}</p>
  <nav aria-label="Footer"><a href="${up}#games">Games</a><a href="${up}${privacy}">Privacy</a><a href="mailto:${studio.email}">Contact</a></nav>
</footer>
</body>
</html>
`;

const bar = (up) => `<header class="bar">
  <a class="brand" href="${up}">Yellow <b>Flash</b> Studio</a>
  <nav aria-label="Main"><a href="${up}#games">Games</a><a href="${up}#contact">Contact</a></nav>
</header>`;

const by = (slug) => games.find((g) => g.slug === slug);
const live = games.filter((g) => g.live);
const soon = ['kadeos-unknown-battlegrounds', 'tidy-mart', 'dont-feed-the-fox', 'shred-the-wood', 'fun-factory', 'ricochet-rush', 'squirrel-life-simulator', 'ninja-stealth-village', 'camp-bluff', 'animal-fight', 'shadow-run'].map(by);
if (live.length + soon.length !== games.length) throw new Error('A game is missing from the home page.');

/* ---------- home ---------- */
const lineup = ['snake-queen-revenge', 'kadeos-jet-rush-royale', 'animal-vs-alien', 'hunted-doll-eater', 'dont-feed-the-fox', 'tidy-mart', 'shoot-master-remake', 'kadeos-unknown-battlegrounds', 'basket-delivery-puzzle-sort'].map(by);
const grid = ['hunted-doll-eater', 'snake-queen-revenge', 'animal-vs-alien', 'kadeos-jet-rush-royale', 'basket-delivery-puzzle-sort', 'shoot-master-remake'].map(by);

const tile = (g) => `<li class="tile${g.tall ? ' tall' : ''}">
      <div class="art">${img('', `${g.slug}/tile`, g.alt)}</div>
      <h3><a href="games/${g.slug}/">${esc(g.name)}</a></h3>
      <p>${esc(g.line)}</p>
      ${g.play ? `<a class="store" href="${g.play}" aria-label="${esc(g.name)} on Google Play">Google Play</a>` : ''}
    </li>`;

save('index.html', `${head({ up: '', path: '', title: studio.name, desc: 'Yellow Flash Studio makes mobile games: horror, puzzles, shooters and jets. See every game, out now and in development.' })}
<body class="home">
<header class="hero">
  <nav aria-label="Main"><a href="#games">Games</a><a href="#soon">In development</a><a href="#contact">Contact</a></nav>
  <h1><span>Yellow</span> <span class="flash">Flash</span> <span>Studio</span></h1>
  <p>We make games for your phone. One has a doll that hunts you, one has a jet race, and one has a chicken sitting on a fox.</p>
  <ul class="lineup" aria-label="Our games">
${lineup.map((g) => `    <li${g.slug === 'dont-feed-the-fox' ? ' class="open"' : ''}><a href="games/${g.slug}/">${img('', `lineup/${g.lineup}`, '', { lazy: false })}<span>${esc(g.name)}</span></a></li>`).join('\n')}
  </ul>
</header>
<main>
  <section id="games" class="wrap">
    <h2>Out <b>now</b></h2>
    <ul class="grid">
    ${grid.map(tile).join('\n    ')}
    </ul>
  </section>
  <section id="soon" class="wrap">
    <h2>In <b>development</b></h2>
    <ul class="grid three${soon.length % 3 === 2 ? ' pair' : ''}">
    ${soon.map(tile).join('\n    ')}
    </ul>
  </section>
  <section id="contact" class="contact">
    <h2>Say <b>hello</b></h2>
    <p>Found a bug, have a question, or want to work with us? Write to us.</p>
    <a href="mailto:${studio.email}">${studio.email.replace('@', '<wbr>@')}</a>
  </section>
</main>
${foot('')}`);

/* ---------- game pages ---------- */
const order = [...grid, ...soon];
for (const g of games.filter((x) => !x.custom)) {
  const up = '../../', next = order[(order.indexOf(g) + 1) % order.length], [bg, fg, hi, on] = g.colours;
  const poster = `${up}img/${g.slug}/tile.webp`;
  const media = g.video
    ? `<video controls playsinline preload="none"${g.sound ? '' : ' muted'} poster="${poster}" width="960" height="540" aria-label="${esc(g.name)} gameplay video"><source src="${up}video/${g.slug}.mp4" type="video/mp4"></video>`
    : img(up, `${g.slug}/tile`, g.alt, { lazy: false });
  save(`games/${g.slug}/index.html`, `${head({ up, path: `games/${g.slug}/`, title: `${g.name} · ${studio.name}`, desc: g.line, share: `img/${g.slug}/share.jpg`, theme: bg })}
<body class="game${g.tall ? ' side' : ''}" style="--bg:${bg};--fg:${fg};--hi:${hi};--on:${on}">
${bar(up)}
<main>
  <section class="title">
    <div>
      <h1>${esc(g.name)}</h1>
      <p>${esc(g.line)}</p>
      ${g.play ? `<a class="cta" href="${g.play}"><span>Get it on Google Play</span></a>` : '<p class="status">In development. Not on Google Play yet.</p>'}
    </div>
    <div class="media">${media}</div>
  </section>
  <section class="how wrap">
    <h2>How it plays</h2>
    <div>
      ${g.how.map((p) => `<p>${esc(p)}</p>`).join('\n      ')}
      <dl>
        <div><dt>Type</dt><dd>${esc(g.type)}</dd></div>
        ${g.privacy ? `<div><dt>Made for</dt><dd>${g.ios ? 'Android, iPhone and iPad' : 'Android'}</dd></div>
        <div><dt>Privacy</dt><dd><a href="${up}privacy/${g.slug}/">Privacy policy</a></dd></div>` : ''}
      </dl>
    </div>
  </section>
  ${g.shots ? `<ul class="shots${g.portrait ? ' portrait' : ''}" tabindex="0" aria-label="Pictures from the game">
    ${g.shots.map((s, i) => `<li>${img(up, `${g.slug}/${i + 1}`, g.shotAlt[i])}<p>${esc(s)}</p></li>`).join('\n    ')}
  </ul>` : ''}
  <a class="next" href="${up}games/${next.slug}/"><span>Next game</span> ${esc(next.name)}</a>
</main>
${foot(up, g.privacy ? `privacy/${g.slug}/` : 'privacy/')}`);
}

/* ---------- Hunted Doll Eater keeps the page made for it ---------- */
const drawn = (text) => text.split(' ').map((w) => {
  const [adv, d] = dead.words[w.toUpperCase()], h = dead.asc - dead.desc;
  return `<svg viewBox="0 ${-dead.asc} ${adv} ${h}" style="width:${(adv / dead.upm).toFixed(3)}em" aria-hidden="true"><path d="${d}"/></svg>`;
}).join(' ');
const say = (text) => `<span class="sr">${text}</span>`;
{
  const g = by('hunted-doll-eater'), up = '../../', p = `${up}img/hunted-doll-eater/`;
  const stills = [
    ['nursery', 'Tatters standing in a moonlit nursery beside an empty crib.', 'The music comes from the crib.'],
    ['run', 'Tatters, tall and long-limbed, coming down a hallway of faceless portraits.', 'You cannot fight her. You can run.'],
    ['hide', 'Her eye seen between the slats of a wardrobe door.', 'Hold your breath when she stops outside.'],
    ['mannequins', 'Tatters standing between two mannequins in a workshop, lit from a boarded window.', 'One of these is not a mannequin.'],
    ['ritual', 'Tatters standing in a glowing red circle on a cellar floor.', 'The stairs go down.'],
  ];
  save('games/hunted-doll-eater/index.html', `${head({ up, path: 'games/hunted-doll-eater/', title: `${g.name} · ${studio.name}`, desc: 'A first-person horror game for Android about a dark house, a locked wing and a doll that won’t stay small.', share: 'img/hunted-doll-eater/share.jpg', theme: '#0b0909', css: 'games/hunted-doll-eater/doll.css' })}
<body>
<header class="hero">
  <nav aria-label="Main"><a href="${up}">${studio.name}</a><a href="${up}#games">Games</a></nav>
  <picture>
    <source media="(max-width: 45rem)" srcset="${p}hero-tall.webp">
    <img src="${p}hero.webp" alt="${esc(g.alt)}" width="1920" height="1080">
  </picture>
  <div>
    <h1>${say('Hunted Doll Eater')}<span>${drawn('Hunted')}</span> <span class="low">${drawn('Doll')} <em>${drawn('Eater')}</em></span></h1>
    <hr class="seam">
    <p>The house was cheap. They only told you one thing: leave the west wing locked.</p>
    <a class="play" href="${g.play}">Get it on Google Play</a>
  </div>
</header>
<main>
  <section class="wrap">
    <h2>${say('She moves when you look away')}${drawn('She moves when you look away')}</h2>
    <p>Her name is Tatters. She has one good eye, a stitched-up smile and a list of things she wants. Bring them to her and she stays calm. Keep her waiting and she comes looking for you, and she won’t stay small.</p>
  </section>
  <ul class="stills" tabindex="0" aria-label="Pictures from the game">
    ${stills.map(([f, alt, cap]) => `<li><img src="${p}${f}.webp" alt="${alt}" loading="lazy" width="1200" height="628"><p>${cap}</p></li>`).join('\n    ')}
  </ul>
  <section class="wrap">
    <h2>${say('Twelve chapters, one house')}${drawn('Twelve chapters, one house')}</h2>
    <ol class="chapters">
      ${['The Locked Wing', 'Her Turn', 'Hide and Seek', 'Nine more, once you get out of the wing'].map((c, i) => `<li><i>${drawn(String(i + 1))}</i>${c}</li>`).join('\n      ')}
    </ol>
  </section>
</main>
<footer>
  <div>
    <p>Contains sudden scares and flickering lights. Not for children under 13.</p>
    <nav aria-label="Footer"><a href="${up}#games">More games</a><a href="${up}privacy/hunted-doll-eater/">Privacy policy</a><a href="mailto:${studio.email}">Contact</a></nav>
  </div>
</footer>
<script>
// She only moves when you look away: each time the picture is out of sight, she comes a little closer.
(() => {
  const hero = document.querySelector('.hero'); let near = 1, seen = true;
  const away = () => { near = Math.min(near + .09, 1.36); hero.style.setProperty('--near', near); };
  new IntersectionObserver(([e]) => { if (seen && !e.isIntersecting) away(); seen = e.isIntersecting; }).observe(hero);
  const title = document.title;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (seen) away(); document.title = 'She moved.'; } else document.title = title; });
})();
</script>
</body>
</html>
`);
}

/* ---------- privacy ---------- */
const mail = `<a href="mailto:${studio.email}">${studio.email}</a>`;
const list = (items) => `<ul>\n    ${items.map((i) => `<li>${i}</li>`).join('\n    ')}\n  </ul>`;
const section = (title, body) => `<h2>${title}</h2>\n  ${body}`;

function policy(g) {
  const p = g.privacy, name = esc(g.name), out = [];
  const others = p.ads ? p.ads.with.map((k) => partners[k]) : [];

  out.push(section('In short', list(p.early
    ? [`${name} is still being made and is not on Google Play.`, 'The current version has no ads, no purchases and no analytics, and it does not ask for internet access.', 'This page will be updated before the game is released.']
    : [
      'You do not need an account. We never ask for your real name, email address, phone number, contacts, photos or precise location.',
      `Your ${p.analytics ? 'saved ' : ''}progress and settings stay on your device.`,
      p.kids
        ? 'The game is for all ages, so we treat every player as a child. Ads are not personalised, and the game does not use the advertising ID.'
        : 'The game shows ads. Our advertising partners collect device information to show and measure them.',
      p.analytics && (p.kids || p.crashes === false ? 'We use analytics to see how the game is played, for example which levels are too hard.' : 'We use analytics to see which levels are played and to find crashes.'),
      p.online && 'Online matches, friends and chat need a connection to other players.',
    ].filter(Boolean))));

  out.push(section('What stays on your device', `<p>The game saves ${p.stored}. ${p.analytics ? 'This save is not sent to us. The analytics described below record some events separately.' : 'We do not receive this.'} It is deleted when you uninstall the game or clear its data.</p>`));

  if (p.online) out.push(section('Playing online, friends and chat', `<p>Online matches, friends and chat run on the servers of ${link(['Photon (Exit Games)', 'https://www.photonengine.com/terms/privacyandcookiepolicy'])}, which passes the data on for us. While you are connected, the game sends:</p>
  ${list([
    'your nickname in the game and your friend code, a random code made on your device',
    'to players you have accepted as friends: whether you are online, and whether you are in the menu, a lobby or a match',
    'the friend requests, invitations and messages you send',
    'what your fighter does in a match, to the other players in it',
  ])}
  <p>Photon also receives your IP address and technical connection data. We do not store your messages. Only a player you have accepted as a friend can chat with you, and you can remove, block or report a friend at any time. A report is an email you send to us. Please do not share personal information in chat. Matches against bots are played on your device.</p>`));

  if (p.ads) {
    const via = p.ads.via && partners[p.ads.via];
    const who = !via ? 'Ads are supplied by advertising networks.' : others.length ? `Ads are requested through ${link(via)}, which may show ads from these partners:` : `Ads are shown through ${link(via)}.`;
    if (p.kids) out.push(section('Advertising', `<p>${who}</p>
  ${list(others.map(link))}
  <p>We tell them that every player may be a child, and we ask for ads that suit all ages. To show ads that are not personalised, limit how often you see the same one, measure them and prevent fraud, these companies may collect:</p>
  ${list([
    'your IP address, which gives an approximate location such as your city or country',
    'device details such as model, system version, language, screen size and network type',
    'identifiers for this installation of the game. They are not your phone’s advertising ID',
    'which ads you saw or tapped, and basic information about when the game was open',
  ])}
  <p>Some ads play only if you choose to watch them. Each company handles this data under its own privacy policy, linked above.</p>`));
    else out.push(section('Advertising', `<p>${who}</p>
  ${others.length ? list(others.map(link)) : ''}
  <p>To choose, show and measure ads, and to prevent fraud, ${others.length || !via ? 'these companies' : 'Google'} may collect:</p>
  ${list([
    p.ios ? 'your device’s advertising ID (on iPhone and iPad, only if you allow tracking)' : 'your device’s advertising ID and similar identifiers',
    'your IP address, which gives an approximate location such as your city or country',
    'device details such as model, system version, language, screen size and network type',
    'which ads you saw or tapped, and basic information about when the game was open',
  ])}
  <p>Depending on where you live and what you choose, ads may be personalised. Each company handles this data under its own privacy policy${via ? ', linked above' : ''}.</p>`));
  }

  if (p.analytics && p.kids) out.push(section('Analytics', `<p>To learn how the game is played, for example which levels are too hard, the game includes ${p.analytics.map(link).join(' and ')}. It receives a random ID for this installation, device and app details, your approximate location from your IP address, and events in the game, such as a level started or finished. Its advertising features are switched off.</p>`));
  else if (p.analytics) out.push(section(p.crashes === false ? 'Analytics' : 'Analytics and crash reports', `<p>To learn how the game is played${p.crashes === false ? '' : ', where it crashes'} and which adverts bring players to it, the game includes:</p>
  ${list(p.analytics.map(link))}
  <p>They receive device identifiers, device and app details, your approximate location from your IP address, and events in the game, such as a level started or finished.</p>`));

  if (!p.early) out.push(section('The Unity engine', `<p>The game is made with Unity. Unity may collect basic technical information when the game starts, such as a device identifier, device model, system version and approximate country, to provide usage statistics and keep its software working. See ${link(['Unity’s policy', partners.unity[1]])}.</p>`));

  if (p.purchases) out.push(section('Purchases', `<p>${p.purchases} Purchases are handled by ${p.stores ? 'Google Play or the App Store' : 'Google Play'}. We are told whether a purchase went through. We never see your card or bank details.</p>`));
  if (p.notifications) out.push(section('Notifications', '<p>If you allow them, the game shows reminders. They are created on your device. You can switch them off in Android’s settings for this app.</p>'));
  if (p.phoneState) out.push(section('Phone status permission', '<p>The advertising code in this game lists Android’s “phone status” permission, which lets it read your network state and device identifiers. The game works without it, and you can refuse it or turn it off in Android’s settings for this app.</p>'));

  if (!p.early) out.push(section('Your choices', list([
    p.consent === 'settings-privacy' && 'In the game, open Settings, then Privacy choices, to review or change ad consent where it applies to you.',
    p.consent === 'settings' && 'Where the law requires it, Google asks for your consent before ads load. You can change your answer later in the game’s settings.',
    p.consent === 'message' && 'Where the law requires it, a message from Google asks whether you accept personalised ads.',
    p.ios && 'On iPhone and iPad, open Settings, then Privacy and Security, then Tracking, to change whether the game may use your advertising identifier.',
    p.kids
      ? 'Uninstall the game or clear its data in Android’s settings to delete your progress and reset the random IDs described above.'
      : 'In Android, open Settings, then Privacy, then Ads, to reset or delete your advertising ID. The names of these menus differ between phones.',
    p.kids && 'Parents and guardians can write to us to ask what data a child’s device has sent, or to have it deleted.',
    'Depending on where you live, you may have the right to see, correct or delete personal data, to object to its use, or to opt out of its sale or sharing for advertising. We do not keep player accounts or a database of players. For data held by a partner, use the links above, or write to us and we will help you reach the right one.',
  ].filter(Boolean))));

  out.push(section('How long data is kept', `<p>${p.early ? 'Your progress is deleted when you uninstall the game. We hold no data about you.' : 'Your progress is deleted when you uninstall the game. We keep no copy of what our partners receive. They keep it for as long as their own policies say.'}</p>`));
  if (p.kids) out.push(section('Children', `<p>${name} is for all ages, including children under 13. We do not ask players for their name, age, email address or any other personal details, and there is no chat. The technical data described above is collected automatically. It is used only to run the game, show ads that are not personalised, and see how the game is played.</p>`));
  else out.push(section('Children', `<p>${p.horror ? `${name} is a horror game and is not meant for children under 13.` : `${name} is meant for players aged 13 and over.`} We do not knowingly collect personal information from children under 13. If you believe a child has given us personal information, please write to us.</p>`));
  out.push(section('Changes', '<p>If the game starts using data in a new way, we will update this page and the date at the top.</p>'));
  out.push(section('Contact', `<p>Write to ${mail}.</p>`));
  return out.join('\n  ');
}

for (const g of [...games, ...unlisted].filter((x) => x.privacy)) {
  const up = '../../';
  save(`privacy/${g.slug}/index.html`, `${head({ up, path: `privacy/${g.slug}/`, title: `Privacy policy: ${g.name}`, desc: `What data ${g.name} uses, who receives it, and the choices you have.` })}
<body class="doc">
${bar(up)}
<main>
  <h1>Privacy policy: ${esc(g.name)}</h1>
  <p class="date">Last updated ${g.privacy.updated ?? studio.policyDate}</p>
  <p>This policy covers the ${g.ios ? 'Android and iOS' : 'Android'} game ${unlisted.includes(g) ? esc(g.name) : `<a href="${up}games/${g.slug}/">${esc(g.name)}</a>`}${g.id ? ` (${g.id})` : ''}, made by ${studio.name}${g.by ? ` and published on Google Play by ${g.by}` : ''}.</p>
  ${policy(g)}
  <p class="all"><a href="${up}privacy/">Policies for our other games</a></p>
</main>
${foot(up)}`);
}

save('privacy/index.html', `${head({ up: '../', path: 'privacy/', title: `Privacy · ${studio.name}`, desc: 'Privacy policies for every Yellow Flash Studio game, and for this website.' })}
<body class="doc">
${bar('../')}
<main>
  <h1>Privacy</h1>
  <p class="date">Last updated ${studio.policyDate}</p>
  <p>Each game uses different services, so each one has its own policy.</p>
  <ul class="policies">
    ${[...order, ...unlisted].filter((g) => g.privacy).map((g) => `<li><a href="${g.slug}/">${esc(g.name)}</a></li>`).join('\n    ')}
  </ul>
  <p>Our other games are still being made and cannot be downloaded yet. Each one gets its own policy here before it is released.</p>
  <h2>This website</h2>
  <p>The site has no cookies, ads, analytics or forms, and it loads nothing from other companies. It is hosted on GitHub Pages, and GitHub records visitors’ IP addresses for security. See <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</a>.</p>
  <h2>Contact</h2>
  <p>Write to ${mail}.</p>
</main>
${foot('../')}`);

save('404.html', `${head({ up: '/', path: '404.html', title: `Page not found · ${studio.name}`, desc: 'This page does not exist.', index: false })}
<body class="doc">
${bar('/')}
<main>
  <h1>Nothing here</h1>
  <p>This page has moved or never existed. <a href="/">See all our games</a>.</p>
</main>
${foot('/')}`);

// Lines that two networks share are written once: the first one stays.
const adLines = new Map();
for (const line of [
  'google.com, pub-2120999520763279, DIRECT, f08c47fec0942fa0', // AdMob, all games that use it
  'tappx.com, a760b835e, DIRECT, 9f375a07da0318ec', // Tappx, from Snake Queen Revenge's earlier app-ads.txt
  'facebook.com, 1689978572794045, DIRECT, c3e20eee3f780d68', // Meta Audience Network: the business ID covers all games. DIRECT, as its "Verify your app" page asks
  // Unity Ads: the list from Unity Dashboard > Monetization > Organization settings. Unity changes it, so check it monthly.
  ...readFileSync(join(root, 'tools', 'app-ads-unity.txt'), 'utf8').trim().split(/\r?\n/),
  // Liftoff: the list from its dashboard, Account > Advanced > Download app-ads.txt, with our account ID in the first two lines.
  ...readFileSync(join(root, 'tools', 'app-ads-liftoff.txt'), 'utf8').trim().split(/\r?\n/),
  // InMobi: the "Exhaustive sellers list" from its dashboard, Inventory > app-ads.txt. Its first line, DIRECT, is our own.
  ...readFileSync(join(root, 'tools', 'app-ads-inmobi.txt'), 'utf8').trim().split(/\r?\n/),
]) {
  const key = line.replace(/\s/g, '').toLowerCase();
  if (!adLines.has(key)) adLines.set(key, line);
}
writeFileSync(join(root, 'app-ads.txt'), [...adLines.values()].join('\n') + '\n');
writeFileSync(join(root, '.nojekyll'), '');
console.log(`Built ${games.length} games, ${live.length} live and ${soon.length} in development.`);
