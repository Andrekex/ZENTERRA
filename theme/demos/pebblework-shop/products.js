/* Pebblework — demo catalogue. The studio, products and prices are invented. */

const GLAZES = {
  sea: { name: 'Sea green', color: '#5f8f8b' },
  oat: { name: 'Oat', color: '#e6d9c0' },
  ink: { name: 'Ink blue', color: '#2f3b52' },
  moss: { name: 'Moss', color: '#7f8c58' },
  clay: { name: 'Terracotta', color: '#c2714f' },
  blush: { name: 'Blush', color: '#e3b3a4' },
};

const CATEGORIES = { mug: 'Mugs and cups', bowl: 'Bowls', plate: 'Plates', vase: 'Vases', planter: 'Planters' };

const PRODUCTS = [
  { id: 'harbour-mug', name: 'Harbour mug', shape: 'mug', category: 'mug', price: 28, glazes: ['sea', 'oat', 'ink'], stock: 24, isNew: true, added: 3,
    blurb: 'Our everyday mug: a thick wall that keeps coffee hot and a handle that fits three fingers.', details: ['350 ml', 'Stoneware, fired to 1260 °C', 'Dishwasher and microwave safe'] },
  { id: 'morning-mug', name: 'Morning mug, large', shape: 'mug', category: 'mug', price: 32, glazes: ['oat', 'clay', 'moss'], stock: 15, added: 40,
    blurb: 'The big one, for slow mornings and tea that goes cold because you forgot it.', details: ['480 ml', 'Stoneware', 'Dishwasher safe'] },
  { id: 'espresso-pair', name: 'Espresso cups, pair', shape: 'cups', category: 'mug', price: 30, glazes: ['ink', 'clay', 'oat'], stock: 9, added: 21,
    blurb: 'Two small cups with no handle, thrown to sit warm in the palm.', details: ['90 ml each', 'Sold as a pair', 'Dishwasher safe'] },
  { id: 'low-bowl', name: 'Low bowl', shape: 'bowl', category: 'bowl', price: 34, glazes: ['sea', 'oat', 'blush'], stock: 18, added: 55,
    blurb: 'Wide and shallow, for salads, pasta and the things that look better spread out.', details: ['Ø 20 cm', 'Stoneware', 'Dishwasher safe'] },
  { id: 'ramen-bowl', name: 'Deep ramen bowl', shape: 'deepbowl', category: 'bowl', price: 42, glazes: ['ink', 'moss'], stock: 3, added: 12,
    blurb: 'Tall sides keep broth where it belongs; the foot ring keeps your fingers cool.', details: ['900 ml', 'Stoneware', 'Dishwasher safe'] },
  { id: 'serving-bowl', name: 'Serving bowl', shape: 'bowl', category: 'bowl', price: 68, glazes: ['sea', 'oat'], stock: 6, isNew: true, added: 5,
    blurb: 'The bowl that goes in the middle of the table and gets passed around.', details: ['Ø 30 cm', 'Stoneware', 'Hand wash recommended'] },
  { id: 'side-plate', name: 'Side plate', shape: 'plate', category: 'plate', price: 24, glazes: ['oat', 'sea', 'blush'], stock: 30, added: 70,
    blurb: 'For toast, cake and small plates that turn into a whole dinner.', details: ['Ø 21 cm', 'Stoneware', 'Dishwasher safe'] },
  { id: 'dinner-plate', name: 'Dinner plate', shape: 'plate', category: 'plate', price: 36, glazes: ['oat', 'ink'], stock: 20, added: 64,
    blurb: 'A broad rim and a flat centre, glazed edge to edge.', details: ['Ø 27 cm', 'Stoneware', 'Dishwasher safe'] },
  { id: 'bud-vase', name: 'Bud vase', shape: 'budvase', category: 'vase', price: 38, glazes: ['blush', 'sea', 'clay'], stock: 11, isNew: true, added: 2,
    blurb: 'One stem, one window, done. Narrow neck so a single flower stands up straight.', details: ['14 cm tall', 'Watertight', 'Wipe clean'] },
  { id: 'tall-vase', name: 'Tall vase', shape: 'vase', category: 'vase', price: 64, glazes: ['ink', 'oat'], stock: 4, added: 30,
    blurb: 'A generous shoulder for branches and big market bunches.', details: ['32 cm tall', 'Watertight', 'Wipe clean'] },
  { id: 'little-planter', name: 'Little planter', shape: 'planter', category: 'planter', price: 30, glazes: ['moss', 'clay'], stock: 14, added: 45,
    blurb: 'For herbs on the windowsill. Comes with a drainage hole and a matching saucer.', details: ['Ø 12 cm', 'Drainage hole', 'Saucer included'] },
  { id: 'large-planter', name: 'Large planter', shape: 'planter', category: 'planter', price: 58, glazes: ['oat', 'moss'], stock: 0, added: 80,
    blurb: 'Room for a fig, a monstera or a small lemon tree.', details: ['Ø 24 cm', 'Drainage hole', 'Saucer included'] },
];

const SHIPPING = [
  { id: 'standard', name: 'Standard', detail: '3–5 working days', price: 5.9 },
  { id: 'express', name: 'Express', detail: '1–2 working days', price: 12.9 },
  { id: 'pickup', name: 'Pick up at the studio', detail: 'Ready tomorrow after 12:00', price: 0 },
];
const FREE_SHIPPING_FROM = 75;
const PROMO_CODES = { WELCOME10: 0.1 };
