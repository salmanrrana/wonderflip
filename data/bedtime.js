const BEDTIME = [
  {
    id: "moon",
    name: "Moon",
    years: "A silver smile",
    fact: "Sometimes the Moon looks like a big round ball. Sometimes it looks like a tiny smile.",
  },
  {
    id: "lamp",
    name: "Lamp",
    years: "A soft light",
    fact: "The shade on a lamp helps soften its light. What can you see when your lamp is on?",
  },
  {
    id: "pillow",
    name: "Pillow",
    years: "Rest your head",
    fact: "A pillow feels soft under your head. Pretend your hands are a pillow.",
  },
  {
    id: "bed",
    name: "Bed",
    years: "Time to rest",
    fact: "A mattress is the soft part of your bed. Stretch your arms and give a big yawn!",
  },
  {
    id: "book",
    name: "Storybook",
    years: "One more page",
    fact: "The cover of a book protects its pages. What is your favorite bedtime story?",
  },
  {
    id: "brush",
    name: "Toothbrush",
    years: "Tiny bristles",
    fact: "The little hairs on a toothbrush are called bristles. They help clean your teeth.",
  },
  {
    id: "pajamas",
    name: "Pajamas",
    years: "Ready for sleep",
    fact: "Pajamas are clothes for sleeping. Can you find the star on this pair?",
  },
  {
    id: "slippers",
    name: "Slippers",
    years: "One for each foot",
    fact: "Two slippers make a pair. Can you wiggle the toes on both feet?",
  },
  {
    id: "blanket",
    name: "Blanket",
    years: "Snuggle up",
    fact: "A blanket keeps warm air close to you. Wrap your arms around yourself and snuggle up.",
  },
].map((item) => ({
  ...item,
  say: item.name,
  color: "#5056A1",
  role: "Bedtime",
}));
