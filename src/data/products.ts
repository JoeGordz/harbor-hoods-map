import { Suburb } from "@/data/suburbs";

export interface Product {
  id: string;
  name: string;
  price: string;
  image: string;
  color: string;
  category: string;
  suburbId: string;
}

// Generate products for each suburb
export const generateProductsForSuburb = (suburb: Suburb): Product[] => {
  const categories = ["Tops", "Bottoms", "Outerwear", "Accessories", "Knitwear", "Shirts"];
  const colors = ["Cream", "Charcoal", "Sage", "Terracotta", "Navy", "Oatmeal", "Stone", "Olive"];
  const items = [
    "Cotton T-Shirt",
    "Linen Trousers",
    "Wool Coat",
    "Cashmere Sweater",
    "Canvas Jacket",
    "Silk Blouse",
    "Denim Jeans",
    "Leather Belt",
    "Knit Cardigan",
    "Oxford Shirt",
    "Merino Pullover",
    "Chino Pants",
  ];

  const products: Product[] = [];
  const count = suburb.productCount;

  for (let i = 0; i < count; i++) {
    const itemName = items[i % items.length];
    const colorName = colors[i % colors.length];
    const category = categories[i % categories.length];

    products.push({
      id: `${suburb.id}-${i + 1}`,
      name: `${suburb.name} ${itemName}`,
      price: `$${Math.floor(Math.random() * 200 + 85)}`,
      image: `/placeholder.svg`,
      color: colorName,
      category,
      suburbId: suburb.id,
    });
  }

  return products;
};
