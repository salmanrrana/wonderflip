/* =============================================================
   Level registry.

   Every level is one object:
     id       folder name under img/ and the URL hash
     title    shown on the home screen and in the header
     blurb    short level description
     emoji    short icon for text-only listings
     theme    two colours that tint the whole level
     kind     'photo'  → card face is img/<id>/<item>.jpg
              'flag'   → card face is img/<id>/<item>.svg, shown whole
              'illustration' → bundled SVG picture on a plain mat
              'glyph'  → card face is drawn (numbers / letters)
              'swatch' → card face is a solid colour (colors)
     items    the cards (see data/*.js)
     tier     'starter', 'little' (default) or 'big' — which shelf on the home
              screen, and which round ladder below
     art      sticker path, scenery, sky colour
     cheer    short match prompt
     finale   spoken title of the final scene
     melody   notes in a pentatonic scale
   ============================================================= */

/* Three rounds, growing a little each time.

   The little ladder tops out at 6 pairs on a 4x3 board — about as much
   as a three-year-old can hold in their head at once. The big ladder
   goes to 10 pairs on 5x4 for the older levels (flags, landmarks), where
   the whole point is that it takes real remembering. */
const ROUNDS_START = [
  { pairs: 2, cols: 2, rows: 2 },
  { pairs: 3, cols: 3, rows: 2 },
  { pairs: 4, cols: 4, rows: 2 },
];

const ROUNDS_LITTLE = [
  { pairs: 3, cols: 3, rows: 2 },
  { pairs: 4, cols: 4, rows: 2 },
  { pairs: 6, cols: 4, rows: 3 },
];

/* Read a level's card list without letting one bad file sink the rest.

   Each data/<level>.js declares a top-level const. If one fails to load,
   naming it here throws a ReferenceError while LEVELS is still being
   built — so LEVELS never exists and the home screen comes up completely
   empty. Passing the reference as a thunk lets that throw be caught per
   level: the broken one is dropped below, every other one still plays. */
const cards = (get) => {
  try {
    return get() || [];
  } catch (err) {
    return [];
  }
};

const ROUNDS_BIG = [
  { pairs: 6, cols: 4, rows: 3 },
  { pairs: 8, cols: 4, rows: 4 },
  { pairs: 10, cols: 5, rows: 4 },
];

const LEVELS = [
  {
    id: "farm",
    title: "Farm Friends",
    emoji: "🐮",
    art: ["farm/cow", "farm", "#94DDFC"],
    cheer: "Howdy, friends!",
    finale: "Gallop, horses, gallop!",
    melody: "024325",
    blurb: "Meet the animals on the farm",
    tier: "starter",
    theme: ["#188367", "#46C599"],
    kind: "illustration",
    items: cards(() => FARM),
  },
  {
    id: "toys",
    title: "Toy Box",
    emoji: "🧸",
    art: ["toys/bear", "play", "#FFAB9B"],
    cheer: "Hip, hip, hooray!",
    finale: "All aboard the toy train!",
    melody: "023535",
    blurb: "Find your favorite toys",
    tier: "starter",
    theme: ["#C74C53", "#FF9764"],
    kind: "illustration",
    items: cards(() => TOYS),
  },
  {
    id: "shapes",
    title: "Shapes",
    emoji: "⭐",
    art: ["shapes/star", "play", "#BAA8FF"],
    cheer: "Super star!",
    finale: "A sky full of shapes!",
    melody: "021354",
    blurb: "Find the points and curves",
    tier: "starter",
    theme: ["#7453CF", "#A781FA"],
    kind: "illustration",
    items: cards(() => SHAPES),
  },
  {
    id: "bedtime",
    title: "Bedtime",
    emoji: "🌙",
    art: ["bedtime/moon", "space", "#5057A4"],
    cheer: "Sweet dreams!",
    finale: "The stars are singing!",
    melody: "532102",
    blurb: "Snuggle up for sleep",
    tier: "starter",
    theme: ["#47489F", "#8284E2"],
    kind: "illustration",
    items: cards(() => BEDTIME),
  },
  {
    id: "scientists",
    title: "Star Scientists",
    emoji: "🔬",
    art: ["badges/flask", "play", "#CAB1FE"],
    cheer: "A discovery!",
    finale: "Bubble lab bonanza!",
    melody: "013245",
    blurb: "Meet real science heroes",
    theme: ["#6C4CE0", "#B57BFF"],
    kind: "photo",
    items: cards(() => SCIENTISTS),
  },
  {
    id: "dinosaurs",
    title: "Dinosaurs",
    emoji: "🦕",
    art: ["badges/dino", "jungle", "#A2ECDC"],
    cheer: "Stomp, stomp!",
    finale: "Dino stomp parade!",
    melody: "002335",
    blurb: "Giants from long ago",
    theme: ["#2E9E5B", "#8FD14F"],
    kind: "photo",
    items: cards(() => DINOSAURS),
  },
  {
    id: "planets",
    title: "Planets",
    emoji: "🪐",
    art: ["badges/planet", "space", "#525297"],
    cheer: "Blast off!",
    finale: "Off to the planets!",
    melody: "023457",
    blurb: "Worlds in our sky",
    theme: ["#3B31A8", "#7B6FE8"],
    kind: "photo",
    items: cards(() => PLANETS),
  },
  {
    id: "animals",
    title: "Animals",
    emoji: "🐘",
    art: ["badges/lion", "meadow", "#FFE098"],
    cheer: "Wild and wonderful!",
    finale: "Go, giraffe, go!",
    melody: "032035",
    blurb: "Friends big and small",
    theme: ["#C4741C", "#F5B342"],
    kind: "photo",
    items: cards(() => ANIMALS),
  },
  {
    id: "insects",
    title: "Bugs",
    emoji: "🐞",
    art: ["badges/bug", "meadow", "#FFD3DC"],
    cheer: "Buzz, buzz!",
    finale: "Butterfly ballet!",
    melody: "245324",
    blurb: "Tiny garden creatures",
    theme: ["#B03A5B", "#FF8FA8"],
    kind: "photo",
    items: cards(() => INSECTS),
  },
  {
    id: "tools",
    title: "Tools",
    emoji: "🔨",
    art: ["badges/hammer", "play", "#96D5F6"],
    cheer: "Tap, tap, terrific!",
    finale: "You built a castle!",
    melody: "202035",
    blurb: "Things that help us build",
    theme: ["#4A6B8A", "#7FB3D5"],
    kind: "photo",
    items: cards(() => TOOLS),
  },
  {
    id: "vehicles",
    title: "Vehicles",
    emoji: "🚒",
    art: ["toys/car", "hills", "#86D6FF"],
    cheer: "Beep, beep!",
    finale: "Ready, set, roll!",
    melody: "223455",
    blurb: "Go, go, go!",
    theme: ["#C9392B", "#FF8A6B"],
    kind: "photo",
    items: cards(() => VEHICLES),
  },
  {
    id: "weather",
    title: "Weather",
    emoji: "🌈",
    art: ["badges/rainbow", "sky", "#6FCFFF"],
    cheer: "Hello, sunshine!",
    finale: "You made a rainbow!",
    melody: "012345",
    blurb: "Look up at the sky",
    theme: ["#2E86AB", "#7FD8F0"],
    kind: "photo",
    items: cards(() => WEATHER),
  },
  {
    id: "numbers",
    title: "Numbers",
    emoji: "🔢",
    art: ["badges/numbers", "play", "#FFCE8C"],
    cheer: "That adds up!",
    finale: "Count the balloons!",
    melody: "012355",
    blurb: "Count from 1 to 8",
    theme: ["#D4761E", "#FFC93C"],
    kind: "glyph",
    items: cards(() => NUMBERS),
  },
  {
    id: "letters",
    title: "Letters",
    emoji: "🔤",
    art: ["badges/letters", "play", "#FFB9CF"],
    cheer: "Letter magic!",
    finale: "The letter parade!",
    melody: "032345",
    blurb: "Your first letters",
    theme: ["#7B2D8E", "#D68FE8"],
    kind: "glyph",
    items: cards(() => LETTERS),
  },
  {
    id: "colors",
    title: "Colors",
    emoji: "🎨",
    art: ["badges/palette", "sky", "#86E0D3"],
    cheer: "Beautiful colors!",
    finale: "A swirl of colors!",
    melody: "024653",
    blurb: "Every color of the rainbow",
    theme: ["#0E7C7B", "#5FD9C8"],
    kind: "swatch",
    items: cards(() => COLORS),
  },
  {
    id: "ocean",
    title: "Ocean Animals",
    emoji: "🐬",
    art: ["ocean/whale", "ocean", "#57D5ED"],
    cheer: "Splish, splash!",
    finale: "Dive into the reef!",
    melody: "432025",
    blurb: "Discover life under the waves",
    theme: ["#126B8A", "#2B7A8E"],
    kind: "illustration",
    items: cards(() => OCEAN),
  },
  {
    id: "fruit",
    title: "Fruit",
    emoji: "🍓",
    art: ["fruit/strawberry", "meadow", "#FFC7B6"],
    cheer: "Berry nice!",
    finale: "Catch the fruit!",
    melody: "034235",
    blurb: "A basket of juicy discoveries",
    theme: ["#AD3544", "#B84F60"],
    kind: "illustration",
    items: cards(() => FRUIT),
  },
  {
    id: "vegetables",
    title: "Vegetables",
    emoji: "🥕",
    art: ["vegetables/carrot", "meadow", "#B8EBC4"],
    cheer: "Look what grew!",
    finale: "Your garden is growing!",
    melody: "013425",
    blurb: "Explore the kitchen garden",
    theme: ["#347444", "#4C7B39"],
    kind: "illustration",
    items: cards(() => VEGETABLES),
  },

  /* ---- big-kid shelf: more cards, bigger boards ---- */
  {
    id: "flags-world",
    title: "World Flags",
    emoji: "🌍",
    art: ["badges/earth", "sky", "#90CEFF"],
    cheer: "Around the world!",
    finale: "The world waves hello!",
    melody: "022435",
    blurb: "Flags from every continent",
    idleTitle: "Where will you go?",
    theme: ["#1F6FB2", "#5FC9F0"],
    kind: "flag",
    items: cards(() => FLAGS_WORLD),
    tier: "big",
  },
  {
    id: "flags-usa",
    title: "State Flags",
    emoji: "🦅",
    art: ["badges/flag", "sky", "#AEC9FE"],
    cheer: "Wave hello!",
    finale: "A parade of states!",
    melody: "003255",
    blurb: "Bold flags of the states",
    idleTitle: "Which state will you find?",
    theme: ["#9B2335", "#F07A6B"],
    kind: "flag",
    items: cards(() => FLAGS_USA),
    tier: "big",
  },
  {
    id: "landmarks",
    title: "World Landmarks",
    emoji: "🗼",
    art: ["badges/castle", "hills", "#FCD6AA"],
    cheer: "What a sight!",
    finale: "A trip around the world!",
    melody: "321035",
    blurb: "Famous places to visit",
    idleTitle: "Where will you go?",
    theme: ["#7A5C2E", "#E0B06A"],
    kind: "photo",
    items: cards(() => LANDMARKS),
    tier: "big",
  },
  {
    id: "instruments",
    title: "Instruments",
    emoji: "🎺",
    art: ["badges/music", "play", "#FBAADD"],
    cheer: "Bravo!",
    finale: "Your grand concert!",
    melody: "024575",
    blurb: "Music from around the world",
    idleTitle: "What will you hear?",
    theme: ["#8E3B8E", "#E88FD8"],
    kind: "photo",
    items: cards(() => INSTRUMENTS),
    tier: "big",
  },
  {
    id: "explorers",
    title: "Explorers",
    emoji: "🧭",
    art: ["badges/compass", "hills", "#9CE7E3"],
    cheer: "Land ahead!",
    finale: "Up, up and away!",
    melody: "023545",
    blurb: "Brave people who went first",
    idleTitle: "Who will you meet?",
    theme: ["#1A6B6B", "#5FD0C0"],
    kind: "photo",
    items: cards(() => EXPLORERS),
    tier: "big",
  },
  {
    id: "birds",
    title: "Birds",
    emoji: "🦜",
    art: ["birds/parrot", "jungle", "#B0E8EE"],
    cheer: "Tweet, tweet!",
    finale: "Fly with the flock!",
    melody: "352457",
    blurb: "Feathered friends near and far",
    theme: ["#886029", "#936B2E"],
    kind: "illustration",
    items: cards(() => BIRDS),
    tier: "big",
  },
  {
    id: "sports",
    title: "Sports",
    emoji: "⚽",
    art: ["sports/soccer", "meadow", "#A5DEFF"],
    cheer: "Great catch!",
    finale: "You scored a goal!",
    melody: "033555",
    blurb: "Match the games we play",
    theme: ["#AE472A", "#B65832"],
    kind: "illustration",
    items: cards(() => SPORTS),
    tier: "big",
  },
];

/* fill in the defaults so the engine never has to ask */
LEVELS.forEach((lv) => {
  lv.tier ||= "little";
  lv.rounds ||= {
    starter: ROUNDS_START,
    little: ROUNDS_LITTLE,
    big: ROUNDS_BIG,
  }[lv.tier];
});

/* Drop any level whose data file failed to load.

   Without this, one missing data/<level>.js throws while this array is
   being built, LEVELS never exists, and the home screen renders no levels
   at all — every other level goes dark because of one bad file. A child
   losing one adventure is a small problem; losing all of them is not. */
for (let i = LEVELS.length - 1; i >= 0; i--) {
  const lv = LEVELS[i];
  if (!Array.isArray(lv.items) || !lv.items.length) {
    console.error(`Wonderflip: level "${lv.id}" has no cards — skipping it.`);
    LEVELS.splice(i, 1);
  }
}

const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
