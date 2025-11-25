import { Perfume } from './types';

export const PERFUMES: Perfume[] = [
  {
    id: '1',
    name: "Midnight Velour",
    brand: "GF Perfumes SD",
    price: 180,
    category: "Women",
    description: "An intoxicating blend of dark florals and warm spices, designed for the mysterious soul.",
    notes: {
      top: ["Black Cherry", "Saffron"],
      middle: ["Rose Absolute", "Jasmine Sambac"],
      base: ["Oud", "Vanilla Bean"]
    },
    image: "https://picsum.photos/id/101/600/800", // Placeholder
  },
  {
    id: '2',
    name: "Golden Ember",
    brand: "GF Perfumes SD",
    price: 155,
    category: "Unisex",
    description: "The warmth of a dying fire captured in a bottle. Smoky, resinous, and deeply comforting.",
    notes: {
      top: ["Cardamom", "Pink Pepper"],
      middle: ["Incense", "Tobacco Leaf"],
      base: ["Ambergris", "Sandalwood"]
    },
    image: "https://picsum.photos/id/102/600/800", 
  },
  {
    id: '3',
    name: "Noir Ocean",
    brand: "GF Perfumes SD",
    price: 140,
    category: "Men",
    description: "A deep dive into the abyss. Crisp aquatic notes meet the darkness of vetiver.",
    notes: {
      top: ["Sea Salt", "Bergamot"],
      middle: ["Cypress", "Rosemary"],
      base: ["Vetiver", "Patchouli"]
    },
    image: "https://picsum.photos/id/103/600/800",
  },
  {
    id: '4',
    name: "Crimson Silk",
    brand: "GF Perfumes SD",
    price: 210,
    category: "Women",
    description: "Luxurious, smooth, and dangerous. A potion of red fruits and musks.",
    notes: {
      top: ["Pomegranate", "Raspberry"],
      middle: ["Peony", "Pink Lotus"],
      base: ["White Musk", "Mahogany"]
    },
    image: "https://picsum.photos/id/104/600/800",
    isSale: true,
    salePrice: 175
  },
  {
    id: '5',
    name: "Royal Oud",
    brand: "GF Perfumes SD",
    price: 350,
    category: "Unisex",
    description: "Fit for a king or queen. The rarest agarwood distilled into liquid gold.",
    notes: {
      top: ["Lemon", "Bergamot"],
      middle: ["Angelica", "Galbanum"],
      base: ["Indian Oud", "Cedar"]
    },
    image: "https://picsum.photos/id/106/600/800",
  },
  {
    id: '6',
    name: "Gentleman's Reserve",
    brand: "GF Perfumes SD",
    price: 165,
    category: "Men",
    description: "Classic, timeless, and sophisticated. Leather and brandy accords.",
    notes: {
      top: ["Cognac", "Juniper"],
      middle: ["Leather", "Lavender"],
      base: ["Oakmoss", "Tonka Bean"]
    },
    image: "https://picsum.photos/id/107/600/800",
  }
];
