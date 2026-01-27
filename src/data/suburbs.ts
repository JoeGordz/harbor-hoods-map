export interface Suburb {
  id: string;
  name: string;
  tagline: string;
  description: string;
  productCount: number;
  color: string;
}

export const wellingtonSuburbs: Suburb[] = [
  {
    id: "te-aro",
    name: "Te Aro",
    tagline: "Urban Core",
    description: "The beating heart of Wellington's creative scene. Bold styles for city dwellers.",
    productCount: 18,
    color: "hsl(15, 50%, 55%)", // terracotta
  },
  {
    id: "cuba-street",
    name: "Cuba Street",
    tagline: "Bohemian Spirit",
    description: "Eclectic, vibrant, and unapologetically unique. Streetwear with soul.",
    productCount: 24,
    color: "hsl(150, 20%, 35%)", // sage
  },
  {
    id: "thorndon",
    name: "Thorndon",
    tagline: "Heritage Elegance",
    description: "Classic sophistication meets modern refinement. Timeless pieces for the distinguished.",
    productCount: 16,
    color: "hsl(35, 25%, 45%)",
  },
  {
    id: "mt-victoria",
    name: "Mt Victoria",
    tagline: "Village Vibes",
    description: "Laid-back charm with an artistic edge. Comfortable elegance for everyday.",
    productCount: 14,
    color: "hsl(200, 25%, 40%)",
  },
  {
    id: "oriental-bay",
    name: "Oriental Bay",
    tagline: "Coastal Luxe",
    description: "Where the city meets the sea. Elevated casual for waterfront living.",
    productCount: 20,
    color: "hsl(195, 40%, 50%)",
  },
  {
    id: "newtown",
    name: "Newtown",
    tagline: "Cultural Fusion",
    description: "Diverse, authentic, and full of character. Global influences, local spirit.",
    productCount: 22,
    color: "hsl(340, 35%, 50%)",
  },
  {
    id: "wellington-central",
    name: "Wellington Central",
    tagline: "Business & Beyond",
    description: "Polished professionals and after-work adventures. Sharp tailoring meets versatility.",
    productCount: 26,
    color: "hsl(220, 20%, 35%)",
  },
  {
    id: "brooklyn",
    name: "Brooklyn",
    tagline: "Hillside Haven",
    description: "Above the clouds, grounded in style. Outdoor-inspired pieces with urban appeal.",
    productCount: 12,
    color: "hsl(120, 15%, 40%)",
  },
  {
    id: "island-bay",
    name: "Island Bay",
    tagline: "Seaside Soul",
    description: "Coastal community vibes. Relaxed fits for beach-to-street transitions.",
    productCount: 15,
    color: "hsl(180, 30%, 45%)",
  },
  {
    id: "karori",
    name: "Karori",
    tagline: "Suburban Chic",
    description: "Where nature meets neighborhood. Practical pieces with refined touches.",
    productCount: 10,
    color: "hsl(80, 20%, 45%)",
  },
];

export const getSuburbById = (id: string): Suburb | undefined => {
  return wellingtonSuburbs.find((suburb) => suburb.id === id);
};
