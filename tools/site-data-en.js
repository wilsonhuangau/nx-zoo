// English content of the NX Zoo product pages (docs/en/). Keep in step with site-data.js and
// each app's README.en.md. Attaches `en` to every app in site-data.js.
const en = {
  VidFox: {
    name: 'VidFox',
    tagline: 'Anime, movies and TV shows on your Switch',
    intro: 'VidFox ports the rule engine of the open-source anime app Kazumi to the Switch, rewritten in C++ / Rust, with an mpv-based player. Besides anime, it plays movies and TV shows from MacCMS-style video APIs, with recommendations and metadata from Bangumi and Douban. VidFox ships no rules or video sources: like Kazumi, anime rules are downloaded from the official Kazumi rule repo by default, and movie/TV subscriptions are added by the user.',
    shots: ['Movie recommendations', 'Anime recommendations', 'Series details', 'Daily schedule', 'TV shows', 'Settings'],
    features: [
      ['Three modes', 'ZL / ZR switch between Anime, Movies and TV, each with its own recommendations, search, favourites, history and downloads.'],
      ['No bundled sources', 'VidFox is only a player: the package contains no rules or video APIs. Anime rules come from the official Kazumi rule repo by default; movies and TV accept LibreTV / MoonTV / TVBox subscriptions that you add yourself.'],
      ['Sources that play', 'Searches several sources in parallel, checks in the background which ones actually play, and lists only those, with their speed. Movie and TV charts and metadata come from Douban.'],
      ['Ad skipping', 'Detects and skips ad segments inserted into m3u8 streams, and strips them from downloads too.'],
      ['Offline downloads', 'HLS (including encrypted) and MP4; pause, resume, continue after a restart, watch offline.'],
      ['A capable player', 'Hardware decoding, 0.5–3x speed, seeking, aspect ratio, auto next episode, resume position.'],
      ['Online update', 'Checks GitHub for new versions, verifies SHA-256, and swaps in the new version when you quit.'],
      ['Crash reports', 'After an unexpected exit, upload a privacy-scrubbed report with one tap to help fix the problem.'],
    ],
    install: [
      'Download <code>VidFox.nro</code> from <a href="https://github.com/wilsonhuangau/VidFox/releases/latest">Releases</a>.',
      'Copy it to <code>/switch/VidFox/VidFox.nro</code> on the SD card.',
      '<b>Hold R while launching any game</b> to open hbmenu in full mode, then start VidFox. Applet mode, opened from the Album, has too little memory and videos often fail to play.',
    ],
    keys: [
      ['Home', 'ZL / ZR', 'Switch Anime / Movies / TV'], ['Lists', 'A / B', 'Open / back'], ['Cover cards', 'X', 'Favourite'],
      ['Series page · episodes', 'A / X / Y', 'Play / download / download all'], ['Player', 'A', 'Pause / resume'],
      ['Player', '← / →', 'Back / forward 10 s'], ['Player', 'L / R', 'Back / forward 90 s'], ['Player', 'ZL / ZR', 'Slower / faster'],
      ['Player', '↑ / ↓', 'Volume'], ['Player', 'Y / −', 'Next / previous episode'], ['Player', 'B', 'Exit (progress is saved)'],
    ],
    faq: [
      ['Search finds nothing or playback fails?', 'Videos come from third-party sites, which go offline or block regions often. Open Settings → Rules → Test sources and VidFox disables the dead sources; you can also update rules from your rule repo. Sources that need a captcha or JavaScript cannot work on the Switch.'],
      ['"Out of video memory" or the app quits during playback?', 'Run it in full mode (hold R while launching a game to open hbmenu), not from the Album.'],
      ['Nothing shows up the first time?', 'VidFox ships no sources. In Anime mode, press "Update rules" under Settings → Rules to download rules from the rule repo (the official Kazumi rule repo by default); in Movies / TV mode, enter a subscription under Settings → Video APIs → Subscription URL. Only use content sources you have the right to access.'],
      ['Which subscription formats work?', 'In Movies or TV mode, enter the URL of a LibreTV / MoonTV config.json, a TVBox config or a [{name, api}] list under Settings → Video APIs → Subscription URL.'],
      ['What does a crash report contain?', 'Nothing is sent until you tap "Upload": the version, system version, crash location and the last 150 log lines, with passwords, tokens, cookies and the last two parts of IP addresses removed. Reports are public in GitHub Issues.'],
    ],
    disclaimer: 'VidFox is only a player. It does not include, provide or store any video, rule or source; content comes from third-party rule repos and subscriptions added by the user, has nothing to do with this project, and belongs to its copyright holders. Not affiliated with Nintendo, Kazumi or any video site.',
  },
  Comicat: {
    name: 'Comicat',
    tagline: 'Read manga on your Switch',
    intro: 'Comicat is a manga reader for the Switch, with a borealis UI and a core written in Rust. It supports paged and webtoon reading, portrait reading, touch and stick controls, and offline downloads. Comicat ships no manga sources: sources are plugins that you install yourself.',
    shots: [],
    features: [
      ['Source plugins', 'No sources built in. Install source plugins (WebAssembly) from a source repo you enter yourself, or write your own with the public SDK; popular, latest, search, sorting and infinite scrolling.'],
      ['Three reading modes', 'Right-to-left or left-to-right pages, or continuous webtoon scrolling; the next chapter follows automatically.'],
      ['Portrait reading', 'Rotate the page 90° / 270°; buttons, sticks and touch rotate with it.'],
      ['Zoom and crop', 'Fit screen / fit width / 2x, automatic white-border cropping and splitting of wide spreads.'],
      ['Touch gestures', 'Swipe or tap the edges to turn pages, double-tap to zoom, inertial scrolling in webtoon mode.'],
      ['Library and history', 'Favourite manga, check for updates in one go, and resume from the page where you stopped.'],
      ['Offline downloads', 'Download one chapter or everything up to the latest, and read without a network.'],
      ['Online update and crash reports', 'Checks for new versions and verifies them before installing; after an unexpected exit you can upload a privacy-scrubbed report.'],
    ],
    install: [
      'Download <code>Comicat.nro</code> from <a href="https://github.com/wilsonhuangau/Comicat/releases/latest">Releases</a>.',
      'Copy it to <code>/switch/Comicat/Comicat.nro</code> on the SD card.',
      'Open Comicat from hbmenu. Holding R while launching any game (full mode) gives it more memory and faster loading.',
    ],
    keys: [
      ['Lists', 'A / B', 'Open / back'], ['Library', 'X / Y', 'Remove from library / check for updates'], ['Browse', 'X', 'Favourite'],
      ['Manga page', 'A / X / Y', 'Read / download menu / mark as read'], ['Reader', '← / →', 'Turn page (direction follows the reading mode)'],
      ['Reader', 'L / R', 'Next page (webtoon: next screen)'], ['Reader', 'ZL / ZR', 'Previous page (webtoon: previous screen)'],
      ['Reader', 'Y', 'Change zoom'], ['Reader', 'Click left stick', 'Menu: page, mode, chapter, rotation'], ['Reader', 'B', 'Exit (progress is saved)'],
    ],
    faq: [
      ['No sources the first time?', 'Comicat ships no sources. Enter a source repo URL (a folder with index.json, or a GitHub repo URL) under Settings → Sources and install from it, or put .wasm source files in /switch/Comicat/plugins/. Only use content sources you have the right to access.'],
      ['A source won\'t open?', 'The site may be under maintenance, have moved, or have turned on Cloudflare verification. The Switch has no browser engine and cannot pass such checks, so Comicat shows the error the site returned.'],
      ['How do I read with the Switch upright?', 'In the reader, click the left stick to open the menu and set rotation to 90° (right Joy-Con at the bottom) or 270°.'],
      ['What does a crash report contain?', 'Nothing is sent until you tap "Upload": the version, system version, crash location and recent log lines (private data removed). Reports are public in GitHub Issues.'],
    ],
    disclaimer: 'Comicat is only a reader. It does not include, provide or store any manga or manga source; content comes from source plugins installed by the user, has nothing to do with this project, and belongs to its authors and publishers. Not affiliated with Nintendo or any manga site.',
  },
  NiuTV: {
    name: 'NiuTV',
    tagline: 'Watch the movies and shows on your fnOS NAS from your Switch',
    intro: 'NiuTV is a Switch client for the media app (飞牛影视) of fnOS, the 飞牛 NAS system. Log in to the media app on your own NAS to browse your libraries, pick up where you left off, and have your watch history synced back to the NAS. NiuTV is an unofficial open-source client and is not affiliated with fnOS.',
    shots: ['Home', 'Player', 'Library', 'Details', 'Settings'],
    shotNote: 'Screenshots use the mock server that ships with the repo and generated placeholder posters.',
    features: [
      ['Continue watching', 'The home screen shows Continue Watching with progress bars and Recently Added for each library.'],
      ['Libraries', 'Paged poster wall with genre filters and several sort orders; search and watch history.'],
      ['Movies and shows', 'Cast and crew, seasons, episode progress and watched marks; play / resume / mark as watched.'],
      ['Progress sync', 'Resumes from the progress stored on the NAS, reports back every 15 s, auto next episode.'],
      ['Original or transcoded', 'Original quality on a good network, a transcoded quality (the same HLS as the web app) on a slow one.'],
      ['Audio and subtitles', 'Switch audio tracks, embedded and external subtitles, playback speed, aspect ratio, episode panel.'],
      ['Connection check', 'Tests the server, libraries, playback and transcoding step by step and shows the time each took, to help track down problems.'],
      ['Online update and crash reports', 'Checks for new versions and verifies them before installing; after an unexpected exit you can upload a privacy-scrubbed report.'],
    ],
    install: [
      'Download <code>NiuTV.nro</code> from <a href="https://github.com/wilsonhuangau/NiuTV/releases/latest">Releases</a>.',
      'Copy it to <code>/switch/NiuTV/NiuTV.nro</code> on the SD card.',
      '<b>Hold R while launching any game</b> to open hbmenu in full mode, then start NiuTV.',
      'Log in with the NAS address (for example <code>192.168.1.100:5666</code>), user name and password.',
    ],
    keys: [
      ['Lists', 'A / B', 'Open / back'], ['Library', 'Y / X', 'Sort / genre filter'], ['Player', 'A', 'Pause / resume'],
      ['Player', '← / →', 'Back / forward 10 s'], ['Player', 'L / R', 'Back / forward 60 s'], ['Player', 'ZL / ZR', 'Slower / faster'],
      ['Player', '↑ / ↓', 'Volume / move to the bottom buttons'], ['Player', 'X', 'Quality, audio, subtitles, speed'], ['Player', 'Y', 'Episodes'],
      ['Player', '+ / −', 'Next / previous episode'], ['Player', 'B', 'Exit (progress is saved)'],
    ],
    faq: [
      ['Login fails?', 'Make sure the Switch and the NAS are on the same network and include the port in the address (5666 by default); for HTTPS enter the full address. Then see which step fails under Settings → Connection check.'],
      ['Stuttering or poor picture quality?', 'If your Wi-Fi isn\'t fast enough, press X in the player and pick a lower transcoded quality; on a good network use Original.'],
      ['Where is the log?', 'sdmc:/switch/NiuTV/niutv.log. Passwords and tokens are never written to it.'],
      ['What does a crash report contain?', 'Nothing is sent until you tap "Upload": the version, system version, crash location and recent log lines (server addresses, tokens and similar removed). Reports are public in GitHub Issues.'],
    ],
    disclaimer: 'NiuTV only connects to your own fnOS NAS and does not provide any video content. Not affiliated with fnOS or Nintendo.',
  },
  SaveSquirrel: {
    name: 'SaveSquirrel',
    tagline: 'Your own Switch cloud saves, plus a Steam-like game library',
    intro: 'SaveSquirrel is a self-hosted save sync system for the Switch: the server runs on your NAS or computer, and the Switch gets a sysmodule and an Ultrahand overlay. Saves are backed up when you quit a game, you are asked to sync when you switch consoles, and every version can be rolled back. The web back office also tracks play time for every game.',
    shots: ['Game library', 'Stats', 'Overview', 'Saves', 'Light theme'],
    shotNote: 'Screenshot data is generated by tools/demo_seed.py; game names and icons come from titledb.',
    features: [
      ['Automatic backup', 'Saves are uploaded when you quit a game; if the cloud has a newer save when you start one, you are asked to sync, and warned about conflicts.'],
      ['Version history', 'Every save is kept; roll back to any version on the web or on the console.'],
      ['Multiple consoles', 'Several Switches share saves through sync groups, managed per user.'],
      ['JKSV and NX2Apple', 'JKSV reads and writes the same saves over WebDAV, and nxnative can use it as a cloud save folder.'],
      ['Game library', 'Fetches names, icons, banners and descriptions automatically; collections, hidden games, several groupings.'],
      ['Play-time stats', 'Records every session and imports the console\'s own play-time history; daily / weekly / monthly charts and a yearly heatmap.'],
      ['Multi-user', 'Accounts, registration modes, quotas and device limits: one server for the whole family.'],
      ['Online update and crash reports', 'The overlay updates itself and the sysmodule in one step; after a sysmodule crash you can upload a report.'],
    ],
    installTitle: 'Quick start',
    install: [
      'Deploy the server: <code>git clone</code> this repo, <code>cp .env.example .env</code> and set the admin account, then <code>docker compose up -d --build</code>.',
      'Download <code>SaveSquirrel-switch.zip</code> from <a href="https://github.com/wilsonhuangau/SaveSquirrel/releases/latest">Releases</a>, extract it to the root of the SD card and reboot (requires Atmosphère and Ultrahand Overlay).',
      'In the web back office, go to Devices → Add Switch and note the 6-digit pairing code.',
      'On the Switch, open Ultrahand → SaveSquirrel (囤囤鼠) → Settings and enter the server address and pairing code.',
    ],
    faq: [
      ['Why does the Switch side only use http?', 'The sysmodule has very little memory and no TLS. For a public server, open a separate http port for consoles while the web UI keeps using HTTPS; a leaked device token can be revoked on the web.'],
      ['Can my saves be overwritten?', 'Never silently: every upload is a new version and old versions are kept; you choose on conflicts; a local save is backed up before it is replaced.'],
      ['How do I update?', 'Switch side: Ultrahand → SaveSquirrel → Settings → Check for updates, then reboot. Server: git pull && docker compose up -d --build.'],
      ['What does a crash report contain?', 'The version, system version, and the registers and call stack from the crash report; memory dumps are removed first. Reports are public in GitHub Issues.'],
    ],
    disclaimer: 'SaveSquirrel only backs up and syncs the saves on your own consoles and does not touch any game files. Not affiliated with Nintendo; running custom firmware carries risks, use it at your own risk.',
  },
};

module.exports = (apps) => {
  for (const a of apps) {
    const e = en[a.id];
    if (!e) throw new Error(`no English content for ${a.id}`);
    if (e.shots.length !== a.shots.length) throw new Error(`${a.id}: English shot captions do not match`);
    if ((e.keys || null) && (!a.keys || e.keys.length !== a.keys.length)) throw new Error(`${a.id}: English keys do not match`);
    a.en = { ...e, shots: a.shots.map(([f], i) => [f, e.shots[i]]) };
  }
};
