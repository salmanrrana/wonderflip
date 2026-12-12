/* =============================================================
   Wonderflip — game engine
   Home screen → pick a level → three rounds → sticker and show.
   Levels come from js/levels.js; cards from data/*.js.
   ============================================================= */

const rounds = () => level.rounds;
const motion = matchMedia("(prefers-reduced-motion: reduce)");

/* ---- elements ---- */
const $ = (id) => document.getElementById(id);

const home = $("home"),
  levelGrid = $("levelGrid"),
  gameScreen = $("gameScreen");
const board = $("board"),
  pips = $("pips"),
  hint = $("hint");
const levelTitle = $("levelTitle"),
  levelSub = $("levelSub"),
  brandMark = $("brandMark");
const panelIdle = $("panelIdle"),
  fact = $("fact");
const peekBtn = $("peekBtn"),
  book = $("book");
const factPhoto = $("factPhoto"),
  factName = $("factName"),
  factRole = $("factRole");
const factYears = $("factYears"),
  factText = $("factText");
const curtain = $("curtain"),
  curtainTitle = $("curtainTitle"),
  curtainText = $("curtainText");
const curtainBtn = $("curtainBtn"),
  curtainHomeBtn = $("curtainHomeBtn");
const replayBtn = $("replayBtn"),
  show = $("show");
const soundBtn = $("soundBtn"),
  homeSoundBtn = $("homeSoundBtn"),
  restartBtn = $("restartBtn");
const sayBtn = $("sayBtn"),
  backBtn = $("backBtn");

/* ---- state ---- */
let level = null; // the active level object
let roundIndex = 0;
let deck = [];
let first = null;
let busy = false;
let matched = 0;
let pool = []; // items not yet used this game
let current = null; // item shown in the panel
let soundOn = true;
let peeking = false;
let found = []; // the actual cards that star in this round's show
const pending = new Set();

function later(callback, delay) {
  const id = setTimeout(() => {
    pending.delete(id);
    callback();
  }, delay);
  pending.add(id);
}

function leaveRound() {
  pending.forEach(clearTimeout);
  pending.clear();
  FINALE.stop();
  Voice.stop();
  stopNotes();
  curtain.hidden = true;
  gameScreen.inert = false;
}

/* =============================================================
   Sound — tiny WebAudio chimes, no files needed
   ============================================================= */
let actx = null;
const notes = new Set();
function stopNotes() {
  for (const osc of notes) osc.stop();
  notes.clear();
}

function tone(freq, start, dur, type = "sine", vol = 0.16) {
  if (!soundOn) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const ctx = (actx ||= new Audio());
  const osc = ctx.createOscillator(),
    gain = ctx.createGain();
  notes.add(osc);
  osc.onended = () => notes.delete(osc);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(0, ctx.currentTime + start);
  gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

const scale = [392, 440, 494, 587, 659, 784, 880, 988, 1175];
const SFX = {
  flip: () => tone(620, 0, 0.14, "triangle", 0.1),
  match: () =>
    [0, 2, 4].forEach((n, i) =>
      tone(scale[n + (matched % 5)], i * 0.105, 0.45, "sine", 0.115),
    ),
  wrong: () => {
    tone(300, 0, 0.16, "sine", 0.1);
    tone(230, 0.13, 0.22, "sine", 0.09);
  },
  win: (last) => {
    const tune = last ? level.melody : level.melody.slice(0, 3) + "5";
    const beat = level.id === "bedtime" ? 0.29 : 0.17;
    [...tune].forEach((n, i) => {
      tone(scale[n], i * beat, 0.65, "sine", 0.1);
      if (last) tone(scale[n] / 2, i * beat, 0.75, "triangle", 0.055);
    });
  },
};

const speak = (text) => {
  if (soundOn) Voice.say(text);
};

/* =============================================================
   Helpers
   ============================================================= */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* text that came from our own data files, but escaped anyway so a
   stray quote or ampersand can never break the markup */
function esc(s) {
  return String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

/* shade a hex colour: t < 0 darkens, t > 0 lightens */
function shade(hex, t) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t),
  );
  return `rgb(${ch.join(",")})`;
}

/* =============================================================
   Card faces — one renderer per level kind
   ============================================================= */
/* Pictures inside a card carry draggable="false": dragging one out of the
   card is never what a child meant, and on a touch screen the drag that
   starts eats the tap that was trying to turn the card over. */
function faceFront(item) {
  if (level.kind === "photo") {
    return `<img src="img/${level.id}/${item.id}.jpg" alt="${esc(item.name)}" loading="eager" decoding="async" draggable="false">
            <span class="tag">${esc(item.name)}</span>`;
  }

  // flags are vector art and every one has its own proportions, so they
  // sit inside the card whole — cropping one to a square would lop the
  // canton off half of them and make two flags look alike.
  if (level.kind === "flag") {
    return `<span class="flag-face">
              <img src="img/${level.id}/${item.id}.svg" alt="${esc(item.name)}" loading="eager" decoding="async" draggable="false">
            </span>
            <span class="tag">${esc(item.name)}</span>`;
  }

  if (level.kind === "illustration") {
    return `<span class="illustration-face">
              <img src="img/${level.id}/${item.id}.svg" alt="${esc(item.name)}" loading="eager" decoding="async" draggable="false">
            </span>
            <span class="tag">${esc(item.name)}</span>`;
  }

  // glyph and swatch faces already carry their own label, so they get
  // no name tag underneath — it would just say the same thing twice.
  if (level.kind === "glyph") {
    const extra =
      item.dots != null
        ? `<span class="glyph-dots">${"<i></i>".repeat(item.dots)}</span>`
        : `<span class="glyph-lower">${esc(item.lower)}</span>
         <span class="glyph-emoji">${item.emoji}</span>`;
    return `<span class="glyph-face" style="--g:${item.color}">
              <span class="glyph-char">${esc(item.glyph)}</span>${extra}
            </span>`;
  }

  // swatch — colour is never the only cue: emoji + written name too
  return `<span class="swatch-face" style="background:${item.color}; color:${item.ink}">
            <span class="swatch-emoji">${item.emoji}</span>
            <span class="swatch-name">${esc(item.name)}</span>
          </span>`;
}

/* Every hidden card has the same badge: its color must not reveal a pair. */
function backIcon() {
  return '<span class="back-icon" aria-hidden="true">?</span>';
}

/* the portrait area of the fact card, matching the level kind */
function factFace(item) {
  factPhoto.style.background = "";
  if (level.kind === "photo") {
    factPhoto.className = "fact-photo";
    factPhoto.innerHTML = `<img src="img/${level.id}/${item.id}.jpg" alt="${esc(item.name)}">`;
  } else if (level.kind === "flag") {
    // a round frame would crop the flag, so this one is a rounded rectangle
    factPhoto.className = "fact-photo is-flag";
    factPhoto.style.background = "";
    factPhoto.innerHTML = `<img src="img/${level.id}/${item.id}.svg" alt="${esc(item.name)}">`;
  } else if (level.kind === "glyph") {
    factPhoto.className = "fact-photo is-glyph";
    factPhoto.style.background = `linear-gradient(150deg, ${item.color}, ${shade(item.color, 0.35)})`;
    factPhoto.innerHTML = `<span class="fact-glyph">${esc(item.glyph)}</span>`;
  } else if (level.kind === "illustration") {
    factPhoto.className = "fact-photo is-illustration";
    factPhoto.style.background = "";
    factPhoto.innerHTML = `<img src="img/${level.id}/${item.id}.svg" alt="${esc(item.name)}">`;
  } else {
    factPhoto.className = "fact-photo is-swatch";
    factPhoto.style.background = item.color;
    factPhoto.innerHTML = `<span class="fact-glyph" style="color:${item.ink}">${item.emoji}</span>`;
  }
}

/* =============================================================
   Home screen
   ============================================================= */
/* Keep only the best star count for each theme on this device. */
const awards = new Map();
function starsFor(lv) {
  if (!awards.has(lv.id)) {
    let count = 0;
    try {
      count = Number(localStorage.getItem("wonderflip.stars." + lv.id));
    } catch {
      /* private browsing still has the in-memory book */
    }
    awards.set(lv.id, [1, 2, 3].includes(count) ? count : 0);
  }
  return awards.get(lv.id);
}

function earnStar() {
  const count = Math.max(roundIndex + 1, starsFor(level));
  awards.set(level.id, count);
  try {
    localStorage.setItem("wonderflip.stars." + level.id, count);
  } catch {
    /* keep this session's stickers */
  }
  updateBook();
}

function sticker(lv) {
  return `<img src="img/${lv.art[0]}.svg" draggable="false" alt="">`;
}

function scene(lv) {
  return `<span class="scene" style="background-color:${lv.art[2]};background-image:url(img/scenes/${lv.art[1]}.svg)">
    ${sticker(lv)}</span>`;
}

function stars(count) {
  return [1, 2, 3]
    .map((n) => `<span class="${n <= count ? "earned" : ""}"></span>`)
    .join("");
}

function levelCard(lv) {
  const btn = document.createElement("button");
  btn.className = "level-card";
  btn.dataset.level = lv.id;
  btn.title = lv.blurb + " · " + lv.items.length + " cards";
  btn.style.setProperty("--a", lv.theme[0]);
  btn.innerHTML = `${scene(lv)}<span class="level-name">${esc(lv.title)}
    <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="currentColor"/>
    <path d="M13 10l9 6-9 6Z" fill="white" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg>
    </span><span class="stars" aria-hidden="true"></span>`;
  btn.addEventListener("click", () => openLevel(lv.id));
  return btn;
}

function buildHome() {
  function shelf(tier, title, note) {
    const levels = LEVELS.filter((lv) => lv.tier === tier);
    if (!levels.length) return;
    const head = document.createElement("div");
    head.className = "shelf-head";
    head.innerHTML = `<h2>${esc(title)}</h2><p>${esc(note)}</p>`;
    const row = document.createElement("div");
    row.className = "shelf-row";
    levels.forEach((lv) => row.appendChild(levelCard(lv)));
    levelGrid.append(head, row);
  }

  shelf("starter", "Little starters", "2 to 4 pairs");
  shelf("little", "First adventures", "3 to 6 pairs");
  shelf("big", "Big kid challenges", "6 to 10 pairs");
  updateBook();
}

function updateBook() {
  $("stickerCount").textContent = LEVELS.filter(
    (lv) => starsFor(lv) === 3,
  ).length;
  for (const btn of levelGrid.querySelectorAll(".level-card")) {
    const lv = LEVEL_BY_ID[btn.dataset.level];
    const count = starsFor(lv);
    const row = btn.querySelector(".stars");
    row.hidden = !count;
    row.innerHTML = stars(count);
    btn.setAttribute(
      "aria-label",
      count ? `${lv.title}, ${count} of 3 stars` : lv.title,
    );
  }
}

$("bookBtn").addEventListener("click", () => {
  const grid = $("stickers");
  grid.replaceChildren();
  for (const lv of LEVELS) {
    const earned = starsFor(lv) === 3;
    const slot = document.createElement("button");
    slot.className = earned ? "collected" : "missing";
    slot.innerHTML = `${sticker(lv)}${esc(lv.title)}`;
    slot.setAttribute(
      "aria-label",
      earned ? "Replay " + lv.title + " celebration" : "Play " + lv.title,
    );
    slot.onclick = () => {
      book.close();
      openLevel(lv.id);
      if (earned) {
        roundIndex = rounds().length - 1;
        found = shuffle(lv.items).slice(0, rounds()[roundIndex].pairs);
        finishRound();
      }
    };
    grid.append(slot);
  }
  book.showModal();
});
$("closeBook").onclick = () => book.close();

function goHome() {
  const id = level?.id;
  leaveRound();
  level = null;
  gameScreen.hidden = true;
  home.hidden = false;
  if (id)
    levelGrid
      .querySelector(`[data-level="${id}"]`)
      ?.focus({ preventScroll: true });
  if (location.hash)
    history.replaceState(null, "", location.pathname + location.search);
}

function openLevel(id) {
  level = LEVEL_BY_ID[id];
  if (!level) return goHome();
  book.close();
  document.documentElement.style.setProperty("--theme-a", level.theme[0]);
  document.documentElement.style.setProperty("--theme-b", level.theme[1]);
  home.hidden = true;
  gameScreen.hidden = false;
  brandMark.innerHTML = sticker(level);
  levelTitle.textContent = level.title;
  $("idleArt").innerHTML = scene(level);
  $("idleTitle").textContent = level.idleTitle || "Find a pair!";
  peekBtn.hidden = level.tier === "big";
  roundIndex = 0;
  pool = [];
  history.replaceState(null, "", "#" + level.id);
  buildRound();
}

/* =============================================================
   Board building
   ============================================================= */
function buildRound() {
  leaveRound();
  fact.hidden = true;
  panelIdle.hidden = false;
  $("roundStars").innerHTML = stars(roundIndex);
  current = null;
  found = [];
  peeking = false;
  peekBtn.setAttribute("aria-pressed", "false");
  window.scrollTo(0, 0);
  $("panel").scrollTop = 0;
  const cfg = rounds()[roundIndex];

  // top up the pool so cards don't repeat until all have appeared
  if (pool.length < cfg.pairs) {
    pool.push(...shuffle(level.items.filter((item) => !pool.includes(item))));
  }
  const picks = pool.slice(0, cfg.pairs);
  pool = pool.slice(cfg.pairs);

  deck = shuffle([...picks, ...picks]);
  matched = 0;
  first = null;
  busy = false;

  board.style.setProperty("--cols", cfg.cols);
  board.style.setProperty("--rows", cfg.rows);
  board.innerHTML = "";

  deck.forEach((item, i) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.style.animationDelay = `${i * 55}ms`;
    tile.dataset.id = item.id;
    tile.setAttribute("aria-label", "Hidden card. Tap to turn it over.");
    tile.innerHTML = `
      <span class="tile-inner">
        <span class="face face-back">${backIcon()}</span>
        <span class="face face-front">${faceFront(item)}</span>
      </span>`;
    tile.addEventListener("click", () => onTileClick(tile, item));
    board.appendChild(tile);
  });

  pips.innerHTML = "";
  for (let i = 0; i < cfg.pairs; i++) {
    const p = document.createElement("span");
    p.className = "pip";
    pips.appendChild(p);
  }

  pips.setAttribute("aria-label", `0 of ${cfg.pairs} pairs found`);
  levelSub.textContent = `Round ${roundIndex + 1} of 3 · find ${cfg.pairs} pairs`;
  hint.textContent =
    roundIndex === 0
      ? "Tap a card to see what is hiding!"
      : `Round ${roundIndex + 1} — find ${cfg.pairs} pairs!`;
}

/* =============================================================
   Play
   ============================================================= */
function togglePeek() {
  if (busy || matched === rounds()[roundIndex].pairs) return;
  peeking = !peeking;
  peekBtn.setAttribute("aria-pressed", String(peeking));
  Array.from(board.children).forEach((tile, i) => {
    if (tile === first?.tile || tile.classList.contains("matched")) return;
    tile.classList.toggle("peek", peeking);
    tile.setAttribute(
      "aria-label",
      peeking ? deck[i].name : "Hidden card. Tap to turn it over.",
    );
  });
  hint.textContent = peeking
    ? "Take a peek! Tap one to keep it."
    : "Find a pair!";
}
peekBtn.addEventListener("click", togglePeek);

function celebratePair(tile) {
  if (motion.matches) return;
  const burst = document.createElement("span");
  burst.className = "burst";
  burst.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 6; i++) {
    const bit = document.createElement("img");
    bit.src = i % 2 ? "img/shapes/star.svg" : `img/${level.art[0]}.svg`;
    bit.style.setProperty("--angle", `${i * 60 + 30}deg`);
    burst.append(bit);
  }
  tile.append(burst);
  later(() => burst.remove(), 950);
}

function onTileClick(tile, item) {
  if (busy || tile.classList.contains("flipped")) return;
  if (tile.classList.contains("matched")) {
    if (!first && !peeking) showFact(item);
    return;
  }

  if (peeking) togglePeek();

  // browsers need a gesture before audio and speech will start
  if (actx && actx.state === "suspended") actx.resume();
  Voice.unlock();

  tile.classList.add("flipped");
  tile.setAttribute("aria-label", item.name);
  SFX.flip();

  if (!first) {
    first = { tile, item };
    hint.textContent = "Now find its twin!";
    return;
  }

  busy = true;

  if (first.item.id === item.id) {
    /* ---- MATCH ---- */
    const a = first.tile,
      b = tile;
    later(() => {
      a.classList.add("matched");
      b.classList.add("matched");
      a.classList.remove("flipped");
      b.classList.remove("flipped");
      celebratePair(a);
      celebratePair(b);
      SFX.match();
      found.push(item);
      showFact(item);
      matched++;
      const pip = pips.children[matched - 1];
      pip.innerHTML = sticker(level);
      pip.classList.add("on");
      pips.setAttribute(
        "aria-label",
        `${matched} of ${rounds()[roundIndex].pairs} pairs found`,
      );
      const remaining = rounds()[roundIndex].pairs - matched;
      hint.textContent = remaining === 1 ? "One more pair!" : level.cheer;
      first = null;
      busy = false;

      if (matched === rounds()[roundIndex].pairs) {
        earnStar();
        later(finishRound, 1400);
      }
    }, 420);
  } else {
    /* ---- NO MATCH ---- */
    const a = first.tile,
      b = tile;
    later(() => {
      a.classList.add("wrong");
      b.classList.add("wrong");
      SFX.wrong();
    }, 500);
    later(() => {
      [a, b].forEach((t) => {
        t.classList.remove("flipped", "wrong");
        t.setAttribute("aria-label", "Hidden card. Tap to turn it over.");
      });
      first = null;
      busy = false;
      hint.textContent = "Try again — you can do it!";
    }, 1250);
  }
}

/* ---- the side panel: what you just found ---- */
function showFact(item) {
  current = item;
  panelIdle.hidden = true;
  fact.hidden = false;

  factFace(item);
  factName.textContent = item.name;
  factRole.textContent = item.role;
  factYears.textContent = item.years;
  factText.textContent = item.fact;

  // replay the entry animation
  fact.style.animation = "none";
  void fact.offsetWidth;
  fact.style.animation = "";

  speak(item.say);
}

/* =============================================================
   Round + game completion
   ============================================================= */
function playShow() {
  Voice.unlock();
  FINALE.start(show, level, found, motion.matches);
  stopNotes();
  SFX.win(true);
  speak(`You did it! ${level.finale}`);
}

function finishRound() {
  const last = roundIndex === rounds().length - 1;
  gameScreen.inert = true;
  curtain.classList.toggle("final", last);
  $("roundArt").innerHTML = last ? "" : scene(level);
  $("curtainStars").innerHTML = stars(roundIndex + 1);
  $("stickerPrize").hidden = !last;
  $("stickerPrize").src = `img/${level.art[0]}.svg`;
  curtainTitle.textContent = last ? level.finale : level.cheer;
  curtainText.textContent = last
    ? `You earned the ${level.title} sticker!`
    : `You found all ${matched} pairs!`;
  curtainBtn.textContent = last ? "Play again" : "Next round →";
  replayBtn.hidden = !last || motion.matches;
  curtain.hidden = false;
  if (last) playShow();
  else {
    SFX.win(false);
    speak(`${level.cheer} You found every pair!`);
  }
  curtainBtn.focus({ preventScroll: true });
}

motion.addEventListener("change", () => {
  if (curtain.hidden || !curtain.classList.contains("final")) return;
  replayBtn.hidden = motion.matches;
  if (motion.matches) FINALE.start(show, level, found, true);
});

replayBtn.addEventListener("click", playShow);
curtainBtn.addEventListener("click", () => {
  roundIndex = (roundIndex + 1) % rounds().length;
  if (roundIndex === 0) pool = [];
  buildRound();
  board.firstChild.focus({ preventScroll: true });
});

curtainHomeBtn.addEventListener("click", goHome);
backBtn.addEventListener("click", goHome);
restartBtn.addEventListener("click", () => openLevel(level.id));

function setSound(on) {
  soundOn = on;
  [soundBtn, homeSoundBtn].forEach((b) =>
    b.setAttribute("aria-pressed", String(on)),
  );
  soundBtn.title = on ? "Sound on" : "Sound off";
  const label = homeSoundBtn.querySelector(".snd-label");
  if (label) label.textContent = on ? "Sound on" : "Sound off";
  if (!on) {
    Voice.stop();
    stopNotes();
  } else SFX.flip();
}
[soundBtn, homeSoundBtn].forEach((b) =>
  b.addEventListener("click", () => {
    Voice.unlock();
    setSound(!soundOn);
  }),
);

sayBtn.addEventListener("click", () => {
  if (!current) return;
  Voice.unlock();
  speak(`${current.say}. ${current.fact}`);
});

/* Escape backs out to the home screen */
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !gameScreen.hidden) goHome();
});

/* Changing the hash — by hand, or with the browser's back button —
   should move between levels rather than silently do nothing. */
addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (!id) {
    if (level) goHome();
  } else if (LEVEL_BY_ID[id] && (!level || level.id !== id)) openLevel(id);
});

/* =============================================================
   Go — deep link straight into a level with #dinosaurs, etc.
   ============================================================= */
buildHome();

const startId = location.hash.slice(1);
if (LEVEL_BY_ID[startId]) openLevel(startId);
else goHome();
