const SHAPES = [
  {
    id: "star",
    name: "Star",
    years: "Five points",
    fact: "This star has five points. Spread five fingers like a star!",
  },
  {
    id: "triangle",
    name: "Triangle",
    years: "Three sides",
    fact: "A triangle has three straight sides. Can you point to its three corners?",
  },
  {
    id: "circle",
    name: "Circle",
    years: "Round and round",
    fact: "A circle goes all the way around with no corners. Trace it with your finger.",
  },
  {
    id: "square",
    name: "Square",
    years: "Four equal sides",
    fact: "A square has four straight sides. Every side is just as long as the others.",
  },
  {
    id: "heart",
    name: "Heart",
    years: "Two bumps",
    fact: "This heart has two round bumps at the top. Find the point at the bottom.",
  },
  {
    id: "oval",
    name: "Oval",
    years: "Long and round",
    fact: "An oval looks like a stretched circle. It can be tall or wide.",
  },
  {
    id: "diamond",
    name: "Diamond",
    years: "Point to point",
    fact: "This diamond looks like a kite. Can you find its top and bottom points?",
  },
  {
    id: "rectangle",
    name: "Rectangle",
    years: "Four corners",
    fact: "This rectangle has two long sides and two short sides. Can you find a door like that?",
  },
  {
    id: "hexagon",
    name: "Hexagon",
    years: "Six sides",
    fact: "A hexagon has six sides. Bees make shapes like this in their honeycomb.",
  },
].map((item) => ({ ...item, say: item.name, color: "#735BC5", role: "Shape" }));
