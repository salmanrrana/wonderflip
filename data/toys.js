const TOYS = [
  {
    id: "bear",
    name: "Teddy Bear",
    years: "Soft and cuddly",
    fact: "Soft stuffing fills a teddy bear. Give yourself a big bear hug!",
  },
  {
    id: "ball",
    name: "Ball",
    years: "Round and bouncy",
    fact: "A ball can roll in any direction. Show me a bounce with your hands.",
  },
  {
    id: "blocks",
    name: "Blocks",
    years: "Stack them up",
    fact: "Flat sides help blocks sit on top of each other. How many can you see?",
  },
  {
    id: "kite",
    name: "Kite",
    years: "Up in the wind",
    fact: "The wind can lift a kite. A long string keeps it close to you.",
  },
  {
    id: "drum",
    name: "Drum",
    years: "Make a beat",
    fact: "The top of a drum wiggles when you tap it. Can you tap a little beat on your knees?",
  },
  {
    id: "train",
    name: "Train",
    years: "All aboard!",
    fact: "A train engine pulls cars along a track. Can you make a choo-choo sound?",
  },
  {
    id: "boat",
    name: "Sailboat",
    years: "A little sail",
    fact: "Wind pushes on the sail to move a boat. Puff out your cheeks and blow like the wind!",
  },
  {
    id: "robot",
    name: "Robot",
    years: "Beep, boop!",
    fact: "A robot follows instructions. Can you pretend to be a robot and lift one arm?",
  },
  {
    id: "car",
    name: "Car",
    years: "Round wheels",
    fact: "The wheels turn as a toy car rolls. Draw a wheel in the air with your finger.",
  },
].map((item) => ({
  ...item,
  say: item.name,
  color: "#C05B38",
  role: "Toy box",
}));
