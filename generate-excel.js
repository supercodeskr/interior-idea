const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "test_files");
if (!fs.existsSync(dir)) fs.mkdirSync(dir);

const verticals = [
  {
    type: "Textile",
    headerVariations: [
      ["Fabric Name", "Price per mtr", "Category", "Description", "SKU"],
      ["COLLECTIONS", "R.R.P", "CATALOGUE", "DESC", "S.NO"]
    ],
    categories: ["Sheers", "Plains", "Fire-Retardant", "Satin", "Upholstery"],
    prefixes: ["Velvet", "Linen", "Silk", "Cotton", "Wool"],
    suffixes: ["Aura", "Breeze", "Damask", "Charm", "Elegance"]
  },
  {
    type: "Furniture",
    headerVariations: [
      ["Product Name", "Selling Price", "Room", "Wood Finish", "Item Code"],
      ["Furniture Piece", "MSRP", "Type", "Material", "ID"]
    ],
    categories: ["Living Room", "Dining", "Bedroom", "Outdoor", "Office"],
    prefixes: ["Oak", "Walnut", "Teak", "Marble", "Leather", "Velvet"],
    suffixes: ["Sofa", "Dining Table", "Lounge Chair", "Bed Frame", "Coffee Table"]
  },
  {
    type: "Lighting",
    headerVariations: [
      ["Fixture Name", "Retail Price", "Lighting Type", "Wattage", "Model"],
      ["Item", "Cost", "Category", "Bulb Type", "SKU"]
    ],
    categories: ["Chandeliers", "Pendants", "Wall Sconces", "Floor Lamps", "Table Lamps"],
    prefixes: ["Crystal", "Brass", "Matte Black", "Brushed Gold", "Glass"],
    suffixes: ["Chandelier", "Pendant", "Sconce", "Lamp", "Flush Mount"]
  },
  {
    type: "Wallpaper",
    headerVariations: [
      ["Design Name", "Price per Roll", "Style", "Repeat size", "Code"],
      ["Pattern", "RRP", "Theme", "Material", "Ref"]
    ],
    categories: ["Botanical", "Geometric", "Damask", "Textured", "Mural"],
    prefixes: ["Tropical", "Art Deco", "Vintage", "Modern", "Classic"],
    suffixes: ["Leaf", "Hexagon", "Stripe", "Linen", "Fresco"]
  }
];

let fileCount = 1;

for (let v of verticals) {
  for (let i = 0; i < 12; i++) { // Roughly 48 files total
    const headers = v.headerVariations[Math.floor(Math.random() * v.headerVariations.length)];
    const data = [headers];
    
    const numRows = Math.floor(Math.random() * 15) + 5; 
    
    for (let r = 0; r < numRows; r++) {
      const name = `${v.prefixes[Math.floor(Math.random() * v.prefixes.length)]} ${v.suffixes[Math.floor(Math.random() * v.suffixes.length)]}`;
      const price = Math.floor(Math.random() * 15000) + 1500;
      const cat = v.categories[Math.floor(Math.random() * v.categories.length)];
      const desc = `${cat} Premium Quality`;
      const sku = `HK-${1000 + r + fileCount*10}`;
      
      data.push([name, price, cat, desc, sku]);
    }
    
    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    
    const filename = path.join(dir, `${v.type.toLowerCase()}_catalog_${i+1}.xlsx`);
    XLSX.writeFile(wb, filename);
    fileCount++;
  }
}
console.log("Generated ~50 multi-vertical Excel files in test_files/");
