/**
 * Catalog of winter outfits, accessories, and festive keepsakes sold at
 * the existing 10 Covent Garden Christmas Market stalls.
 * Wearable items (coat / hat / scarf) immediately change the 3D player character!
 */
export const SHOP_CATALOG = {
  'hot-chocolate': [
    { id: 'cocoa-mug', name: 'Peppermint Mocha', price: 10, slot: null, desc: 'Warm holiday drink souvenir.' },
    { id: 'scarf-berry', name: 'Cranberry Knit Scarf', price: 15, slot: 'scarf', scarfColor: '#c92e46' },
  ],
  gingerbread: [
    { id: 'ginger-tin', name: 'Iced Gingerbread Tin', price: 12, slot: null, desc: 'Spiced festive cookie box.' },
    { id: 'coat-ginger', name: 'Caramel Wool Coat', price: 25, slot: 'coat', coatColor: '#9c6230', trimColor: '#f5e8d2' },
  ],
  sweets: [
    { id: 'candy-cane', name: 'Peppermint Candy Box', price: 10, slot: null, desc: 'Classic striped London sweets.' },
    { id: 'hat-plum', name: 'Sugar Plum Beanie', price: 18, slot: 'hat', hatColor: '#7a2c59' },
  ],
  gifts: [
    { id: 'snow-globe', name: 'London Snow Globe', price: 20, slot: null, desc: 'A miniature snowy Regent St.' },
    { id: 'coat-royal', name: 'Royal Navy Overcoat', price: 30, slot: 'coat', coatColor: '#1f3b6e', trimColor: '#f2e8d4' },
  ],
  decorations: [
    { id: 'glass-bauble', name: 'Hand-Painted Bauble', price: 15, slot: null, desc: 'Sparkling glass ornament.' },
    { id: 'scarf-gold', name: 'Golden Garland Scarf', price: 22, slot: 'scarf', scarfColor: '#e6b84c' },
  ],
  candles: [
    { id: 'pine-candle', name: 'Cedar & Fir Candle', price: 15, slot: null, desc: 'Cozy winter pine fragrance.' },
    { id: 'hat-cream', name: 'Winter Ivory Beanie', price: 18, slot: 'hat', hatColor: '#e8e0d2' },
  ],
  scarves: [
    { id: 'scarf-tartan', name: 'Emerald Tartan Scarf', price: 16, slot: 'scarf', scarfColor: '#1d6b4b' },
    { id: 'coat-emerald', name: 'Evergreen Winter Coat', price: 28, slot: 'coat', coatColor: '#1b543c', trimColor: '#f5d98a' },
  ],
  food: [
    { id: 'mince-pies', name: 'Warm Mince Pie Box', price: 10, slot: null, desc: 'Freshly baked holiday pies.' },
    { id: 'hat-crimson', name: 'Santa Velvet Hat', price: 20, slot: 'hat', hatColor: '#c41d2c' },
  ],
  toys: [
    { id: 'toy-train', name: 'Wooden Steam Train', price: 22, slot: null, desc: 'Handcrafted holiday toy.' },
    { id: 'scarf-frost', name: 'Frost Blue Scarf', price: 16, slot: 'scarf', scarfColor: '#4c94d4' },
  ],
  'mulled-wine': [
    { id: 'apple-cider', name: 'Spiced Apple Cider', price: 12, slot: null, desc: 'Cinnamon-warmed cup.' },
    { id: 'coat-burgundy', name: 'Classic Regent Coat', price: 0, slot: 'coat', coatColor: '#912230', trimColor: '#efe7dc' },
  ],
};

/**
 * Starter defaults so the Inventory/Equip menu always maps IDs back to 3D colors.
 */
export const ITEM_BY_ID = new Map([
  ['coat-burgundy', { id: 'coat-burgundy', name: 'Classic Regent Coat', slot: 'coat', coatColor: '#912230', trimColor: '#efe7dc' }],
  ['hat-navy', { id: 'hat-navy', name: 'Midnight Knit Beanie', slot: 'hat', hatColor: '#1e2c4a' }],
  ['scarf-cream', { id: 'scarf-cream', name: 'Cream Knit Scarf', slot: 'scarf', scarfColor: '#e8d7bd' }],
]);

for (const list of Object.values(SHOP_CATALOG)) {
  for (const item of list) {
    ITEM_BY_ID.set(item.id, item);
  }
}

export function getStallProducts(stallId) {
  return SHOP_CATALOG[stallId] || [];
}
