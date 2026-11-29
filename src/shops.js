import api from './api.js';
import { templates } from './templates.js';

const LOCAL_SHOPS_KEY = 'cake-studio-local-bakeries-v1';
const LOCAL_ORDERS_KEY = 'cake-studio-local-orders-v1';
const BAKER_SESSION_KEY = 'cake-studio-baker-session-v1';

export const DECO_PRICES = {
  doll: 450,
  kaaba: 480,
  chocbar: 190,
  ferrero: 210,
  wafer: 160,
  flower: 180,
  marigold: 160,
  dholki: 380,
  gradcap: 360,
  diploma: 220,
  ring: 320,
  crescent: 280,
  crown: 350,
  candle: 80,
  pearl: 120,
  berry: 150,
  cherry: 110,
  macaron: 180,
  truffle: 190,
  bow: 200,
  butterfly: 250,
  star: 120,
  leaf: 100,
};

export const BAKERY_SPECIALTIES = ['Princess', 'Islamic', 'Mehndi', 'Nikah', 'Wedding', 'Graduation', 'Birthday', 'Chocolate', 'Luxury', 'Vintage', 'Floral'];
export const PAKISTAN_CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar'];

export const BAKER_PACKAGES = [
  {
    id: 'starter',
    name: 'Home Baker',
    badge: 'FREE FOREVER',
    tagline: 'Perfect for home chefs & Instagram bakers launching their first 3D shop.',
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: 'Start Free Shop',
    featured: false,
    commission: '0% on direct link · 8% marketplace',
    features: [
      'Your own branded shop URL (/shop/your-bakery)',
      'Interactive 3D Cake Studio embedded for buyers',
      'Publish up to 5 custom 3D signature cakes',
      'Set your own base, per-tier & delivery prices',
      'Instant WhatsApp order alerts & specs',
      'Access to Mehndi, Nikah, Grad & Birthday templates',
    ],
  },
  {
    id: 'pro',
    name: 'Patisserie Pro',
    badge: 'MOST POPULAR',
    tagline: 'Built for growing bakeries & custom cake studios scaling daily 3D orders.',
    monthlyPrice: 4900,
    yearlyPrice: 3900,
    cta: 'Choose Patisserie Pro',
    featured: true,
    commission: '0% commission on all orders',
    features: [
      'Everything in Home Baker, plus:',
      'Unlimited published 3D signature cakes',
      'Verified Baker badge & Homepage Featured slot',
      'Full 12 Drip Styles, 18 Toppings & Draggable Text',
      'Order management dashboard & revenue tracking',
      'Zero commission on every marketplace order',
    ],
  },
  {
    id: 'enterprise',
    name: 'Couture Chain',
    badge: 'MULTI-BRANCH',
    tagline: 'For established bridal cake houses, luxury patisseries & multi-city brands.',
    monthlyPrice: 12500,
    yearlyPrice: 9900,
    cta: 'Launch Couture Chain',
    featured: false,
    commission: '0% commission · White-label',
    features: [
      'Everything in Patisserie Pro, plus:',
      '#1 Priority Spotlight in City & Occasion search',
      'Multi-city branch presence & staff accounts',
      'Custom domain mapping (cakes.yourbakery.pk)',
      'Custom branded 3D toppers & bridal exclusives',
      'Dedicated WhatsApp Business & VIP onboarding',
    ],
  },
];

export const SEED_BAKERIES = [
  {
    _id: 'seed-atelier-gulberg',
    shopName: 'Atelier Gulberg Patisserie',
    slug: 'atelier-gulberg',
    ownerName: 'Chef Hina Tariq',
    email: 'hina@ateliergulberg.pk',
    city: 'Lahore',
    phone: '+92 300 4128890',
    whatsapp: '923004128890',
    tagline: 'Couture 3-tier Mehndi, Nikah & Bridal fondant masterpieces.',
    bio: 'Founded in Gulberg, Lahore, our atelier specializes in sculptural Pakistani wedding, Nikah, and Mehndi Dholki cakes crafted with Belgian couverture and Swiss meringue buttercream.',
    accentColor: '#9b6b43',
    specialties: ['Mehndi', 'Nikah', 'Wedding', 'Luxury'],
    deliveryFee: 450,
    leadTimeDays: 3,
    rating: 4.9,
    reviewCount: 148,
    verified: true,
    customPricing: { round: 2200, square: 2500, heart: 2700, tierAdd: 1100 },
    featuredTemplates: ['mehndi-dholki', 'nikah-crescent', 'baraat-bridal', 'wedding', 'engagement-ring', 'royal-tiara'],
    customCakes: [],
  },
  {
    _id: 'seed-velvet-gold',
    shopName: 'Velvet & Gold Cakery',
    slug: 'velvet-gold',
    ownerName: 'Chef Daniyal Shah',
    email: 'hello@velvetgold.pk',
    city: 'Islamabad',
    phone: '+92 333 5194420',
    whatsapp: '923335194420',
    tagline: 'Modern black & gold Graduation, Luxury & Metallic Drip cakes.',
    bio: 'F-7 Islamabad’s boutique cake studio known for crisp matte-black fondant, metallic gold drips, and personalized convocation & milestone celebration cakes.',
    accentColor: '#2c3142',
    specialties: ['Graduation', 'Luxury', 'Chocolate', 'Birthday'],
    deliveryFee: 400,
    leadTimeDays: 2,
    rating: 4.9,
    reviewCount: 112,
    verified: true,
    customPricing: { round: 2000, square: 2300, heart: 2500, tierAdd: 1000 },
    featuredTemplates: ['grad-black-gold', 'grad-navy-scholar', 'midnight-gold', 'gold', 'ferrero-crown', 'bdy-coquette-luxe'],
    customCakes: [],
  },
  {
    _id: 'seed-chai-crumb',
    shopName: 'Chai & Crumb Bakehouse',
    slug: 'chai-crumb',
    ownerName: 'Chef Mehwish Ali',
    email: 'orders@chaicrumb.pk',
    city: 'Karachi',
    phone: '+92 321 8231105',
    whatsapp: '923218231105',
    tagline: 'Rich Belgian truffle drips, Lotus Biscoff & coquette birthday cakes.',
    bio: 'Clifton & DHA Karachi’s favorite home-grown patisserie baking moist chocolate fudge, red velvet, and vintage cherry birthday cakes fresh every morning.',
    accentColor: '#7a3b2e',
    specialties: ['Birthday', 'Chocolate', 'Vintage', 'Kids'],
    deliveryFee: 350,
    leadTimeDays: 1,
    rating: 4.8,
    reviewCount: 204,
    verified: true,
    customPricing: { round: 1800, square: 2100, heart: 2300, tierAdd: 900 },
    featuredTemplates: ['chocolate', 'bdy-coquette-luxe', 'bdy-bento-vintage', 'berry', 'coquette-bow', 'kids'],
    customCakes: [],
  },
  {
    _id: 'seed-noor-mahal',
    shopName: 'Noor Mahal Celebration Cakes',
    slug: 'noor-mahal',
    ownerName: 'Chef Sana Kamran',
    email: 'sana@noormahalcakes.pk',
    city: 'Lahore',
    phone: '+92 345 4892211',
    whatsapp: '923454892211',
    tagline: 'Vibrant Mayun, Dholki & Shahi Baraat couture celebration cakes.',
    bio: 'Bringing festive colour and handcrafted sugar marigolds, dholkis, and emerald botanicals to every Mehndi, Mayun, and Walima table across Lahore.',
    accentColor: '#2d6a4f',
    specialties: ['Mehndi', 'Wedding', 'Nikah', 'Floral'],
    deliveryFee: 400,
    leadTimeDays: 3,
    rating: 5.0,
    reviewCount: 96,
    verified: true,
    customPricing: { round: 2100, square: 2400, heart: 2600, tierAdd: 1050 },
    featuredTemplates: ['mayun-marigold', 'dholki-night', 'mehndi-dholki', 'emerald-wedding', 'pistachio-rose', 'baraat-bridal'],
    customCakes: [],
  },
  {
    _id: 'seed-saffron-sugar',
    shopName: 'Saffron & Sugar Studio',
    slug: 'saffron-sugar',
    ownerName: 'Chef Maham Raza',
    email: 'maham@saffronsugar.pk',
    city: 'Rawalpindi',
    phone: '+92 312 5509831',
    whatsapp: '923125509831',
    tagline: 'Dreamy vintage Lambeth piping, floral grad & pastel heart cakes.',
    bio: 'Artisan buttercream artist specializing in nostalgic Lambeth heart cakes, pressed-flower aesthetics, and pastel graduation & bridal shower designs.',
    accentColor: '#b56576',
    specialties: ['Vintage', 'Floral', 'Graduation', 'Birthday'],
    deliveryFee: 300,
    leadTimeDays: 2,
    rating: 4.9,
    reviewCount: 83,
    verified: true,
    customPricing: { round: 1750, square: 2050, heart: 2250, tierAdd: 850 },
    featuredTemplates: ['vintage-heart', 'grad-floral-pastel', 'floral', 'coquette-bow', 'sunset-ombre', 'pistachio-rose'],
    customCakes: [],
  },
  {
    _id: 'seed-maison-creme',
    shopName: 'Maison Crème Patisserie',
    slug: 'maison-creme',
    ownerName: 'Chef Bilal Gillani',
    email: 'info@maisoncreme.pk',
    city: 'Multan',
    phone: '+92 301 7742100',
    whatsapp: '923017742100',
    tagline: 'Quiet-luxury ivory wedding, engagement & minimalist tiered cakes.',
    bio: 'Refined Parisian technique meets timeless South Asian hospitality — specializing in ivory fondant, pearl clusters, and delicate champagne-gold tiers.',
    accentColor: '#a78255',
    specialties: ['Nikah', 'Wedding', 'Luxury', 'Birthday'],
    deliveryFee: 300,
    leadTimeDays: 2,
    rating: 4.8,
    reviewCount: 67,
    verified: true,
    customPricing: { round: 1700, square: 2000, heart: 2200, tierAdd: 850 },
    featuredTemplates: ['minimal', 'wedding', 'nikah-crescent', 'engagement-ring', 'winter-berry', 'gold'],
    customCakes: [],
  },
];

export function slugifyShop(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function estimateForBakery(design, bakery = null) {
  const cp = bakery?.customPricing;
  const shapeBase =
    design.shape === 'doll'
      ? Number(cp?.doll) || 2800
      : design.shape === 'heart'
        ? Number(cp?.heart) || 2300
        : design.shape === 'square'
          ? Number(cp?.square) || 2100
          : Number(cp?.round) || 1800;
  const perTier = Number(cp?.tierAdd) >= 0 && cp?.tierAdd !== undefined ? Number(cp.tierAdd) : 900;
  const frostingAdd = { buttercream: 0, fondant: 350, 'whipped cream': 200, ganache: 400, naked: 250 }[design.frosting] || 0;
  const textureAdd = { smooth: 0, ribbed: 200, crumb: 250, mosque: 350 }[design.texture] || 0;
  return (
    shapeBase +
    (Math.max(1, Number(design.tiers || 1)) - 1) * perTier +
    ({ '6 inch': 0, '8 inch': 700, '10 inch': 1400 }[design.size] || 0) +
    ({ vanilla: 0, chocolate: 250, 'red velvet': 450, lemon: 200 }[design.flavour] || 0) +
    frostingAdd +
    textureAdd +
    (design.piping && design.piping !== 'none' ? 250 : 0) +
    (design.drip && design.drip !== 'none' ? 300 : 0) +
    (design.objects || []).reduce((s, o) => s + (DECO_PRICES[o.type] || 0), 0)
  );
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota errors
  }
}

export function getLocalBakeries() {
  return readJSON(LOCAL_SHOPS_KEY, []);
}

export function saveLocalBakery(bakery) {
  const list = getLocalBakeries();
  const idx = list.findIndex((b) => b.slug === bakery.slug);
  if (idx >= 0) list[idx] = bakery;
  else list.unshift(bakery);
  writeJSON(LOCAL_SHOPS_KEY, list);
  return bakery;
}

export function getAllLocalAndSeedBakeries() {
  const locals = getLocalBakeries();
  const map = new Map();
  SEED_BAKERIES.forEach((b) => map.set(b.slug, b));
  locals.forEach((b) => map.set(b.slug, b));
  return [...map.values()];
}

export function getBakerSession() {
  return readJSON(BAKER_SESSION_KEY, null);
}

export function setBakerSession(session) {
  if (!session) localStorage.removeItem(BAKER_SESSION_KEY);
  else writeJSON(BAKER_SESSION_KEY, session);
}

export function getLocalOrdersForBakery(slug) {
  const all = readJSON(LOCAL_ORDERS_KEY, []);
  return all.filter((o) => o.bakerySlug === slug);
}

export function saveLocalOrder(order) {
  const all = readJSON(LOCAL_ORDERS_KEY, []);
  all.unshift(order);
  writeJSON(LOCAL_ORDERS_KEY, all);
  return order;
}

export function updateLocalOrderStatus(orderId, status) {
  const all = readJSON(LOCAL_ORDERS_KEY, []);
  const next = all.map((o) => (o._id === orderId ? { ...o, status } : o));
  writeJSON(LOCAL_ORDERS_KEY, next);
  return next;
}

export async function fetchAllBakeries() {
  const base = getAllLocalAndSeedBakeries();
  try {
    const { data } = await api.get('/bakeries');
    const remote = Array.isArray(data.bakeries) ? data.bakeries : [];
    const map = new Map();
    base.forEach((b) => map.set(b.slug, b));
    remote.forEach((b) => map.set(b.slug, b));
    return [...map.values()];
  } catch {
    return base;
  }
}

export async function fetchBakeryBySlug(slug) {
  const clean = String(slug || '').toLowerCase();
  if (!clean) return null;
  try {
    const { data } = await api.get(`/bakeries/${encodeURIComponent(clean)}`);
    if (data.bakery) return data.bakery;
  } catch {
    // fallback to local + seed
  }
  return getAllLocalAndSeedBakeries().find((b) => b.slug === clean) || null;
}

export async function registerBakeryShop(payload) {
  try {
    const { data } = await api.post('/bakeries/register', payload);
    const session = { token: data.token, bakery: data.bakery, mode: 'server' };
    setBakerSession(session);
    saveLocalBakery(data.bakery);
    return session;
  } catch (err) {
    if (err.response && err.response.status >= 400 && err.response.status < 500) {
      throw new Error(err.response.data?.message || 'Could not register shop');
    }
    // Offline/demo mode: persist shop in browser so baker can still launch & test full storefront
    let slug = slugifyShop(payload.shopName) || `shop-${Date.now().toString(36)}`;
    const existing = getAllLocalAndSeedBakeries();
    if (existing.some((b) => b.slug === slug)) slug = `${slug}-${Date.now().toString().slice(-3)}`;
    const bakery = {
      _id: `local-${Date.now().toString(36)}`,
      shopName: payload.shopName.trim(),
      slug,
      ownerName: payload.ownerName.trim(),
      email: payload.email.toLowerCase().trim(),
      password: payload.password,
      city: payload.city.trim(),
      phone: payload.phone || '',
      whatsapp: String(payload.whatsapp || payload.phone || '').replace(/[^\d+]/g, ''),
      tagline: payload.tagline || 'Handcrafted bespoke 3D cakes made to order.',
      bio: payload.bio || '',
      accentColor: payload.accentColor || '#8c6244',
      specialties: payload.specialties?.length ? payload.specialties : ['Birthday', 'Wedding'],
      deliveryFee: Number(payload.deliveryFee) || 350,
      leadTimeDays: Number(payload.leadTimeDays) || 2,
      plan: payload.plan || 'starter',
      billingCycle: payload.billingCycle || 'monthly',
      rating: 5.0,
      reviewCount: 0,
      verified: true,
      customPricing: {
        round: Number(payload.customPricing?.round) || 1800,
        square: Number(payload.customPricing?.square) || 2100,
        heart: Number(payload.customPricing?.heart) || 2300,
        tierAdd: Number(payload.customPricing?.tierAdd) >= 0 ? Number(payload.customPricing?.tierAdd) : 900,
      },
      featuredTemplates: ['mehndi-dholki', 'grad-black-gold', 'nikah-crescent', 'bdy-coquette-luxe'],
      customCakes: [],
    };
    saveLocalBakery(bakery);
    const session = { token: 'local-demo-token', bakery, mode: 'local' };
    setBakerSession(session);
    return session;
  }
}

export async function loginBakeryShop(email, password) {
  const cleanEmail = String(email || '').toLowerCase().trim();
  try {
    const { data } = await api.post('/bakeries/login', { email: cleanEmail, password });
    const session = { token: data.token, bakery: data.bakery, mode: 'server' };
    setBakerSession(session);
    saveLocalBakery(data.bakery);
    return session;
  } catch (err) {
    if (err.response && err.response.status === 401) {
      throw new Error(err.response.data?.message || 'Incorrect email or password');
    }
    // Check local browser-created bakeries
    const found = getLocalBakeries().find((b) => b.email === cleanEmail && (!b.password || b.password === password));
    if (found) {
      const session = { token: 'local-demo-token', bakery: found, mode: 'local' };
      setBakerSession(session);
      return session;
    }
    throw new Error('Could not sign in. Register a new bakery shop or use the Demo Baker login.');
  }
}

export async function loadBakerDashboard(session) {
  if (session?.mode === 'server' && session.token) {
    try {
      const { data } = await api.get('/bakeries/me/dashboard', {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      saveLocalBakery(data.bakery);
      setBakerSession({ ...session, bakery: data.bakery });
      return { bakery: data.bakery, orders: data.orders };
    } catch {
      // fall through to local
    }
  }
  const latest = getAllLocalAndSeedBakeries().find((b) => b.slug === session.bakery.slug) || session.bakery;
  return { bakery: latest, orders: getLocalOrdersForBakery(latest.slug) };
}

export async function updateBakerProfile(session, patch) {
  if (session?.mode === 'server' && session.token) {
    try {
      const { data } = await api.patch('/bakeries/me/profile', patch, {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      saveLocalBakery(data.bakery);
      setBakerSession({ ...session, bakery: data.bakery });
      return data.bakery;
    } catch (err) {
      if (err.response) throw new Error(err.response.data?.message || 'Failed to update profile');
    }
  }
  const updated = { ...session.bakery, ...patch };
  saveLocalBakery(updated);
  setBakerSession({ ...session, bakery: updated });
  return updated;
}

export async function publishCakeToShop(session, { name, category, design }) {
  if (session?.mode === 'server' && session.token) {
    try {
      const { data } = await api.post(
        '/bakeries/me/cakes',
        { name, category, design },
        { headers: { Authorization: `Bearer ${session.token}` } }
      );
      saveLocalBakery(data.bakery);
      setBakerSession({ ...session, bakery: data.bakery });
      return data.bakery;
    } catch (err) {
      if (err.response) throw new Error(err.response.data?.message || 'Failed to publish cake');
    }
  }
  const latest = getAllLocalAndSeedBakeries().find((b) => b.slug === session.bakery.slug) || session.bakery;
  const entry = {
    id: `cake-${Date.now().toString(36)}`,
    name: String(name || 'Signature 3D Cake').trim(),
    category: category || 'Signature',
    price: estimateForBakery(design, latest),
    design: JSON.parse(JSON.stringify(design)),
  };
  const updated = { ...latest, customCakes: [entry, ...(latest.customCakes || [])] };
  saveLocalBakery(updated);
  setBakerSession({ ...session, bakery: updated });
  return updated;
}

export async function deletePublishedCake(session, cakeId) {
  if (session?.mode === 'server' && session.token) {
    try {
      const { data } = await api.delete(`/bakeries/me/cakes/${encodeURIComponent(cakeId)}`, {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      saveLocalBakery(data.bakery);
      setBakerSession({ ...session, bakery: data.bakery });
      return data.bakery;
    } catch {
      // fall through
    }
  }
  const latest = getAllLocalAndSeedBakeries().find((b) => b.slug === session.bakery.slug) || session.bakery;
  const updated = { ...latest, customCakes: (latest.customCakes || []).filter((c) => c.id !== cakeId) };
  saveLocalBakery(updated);
  setBakerSession({ ...session, bakery: updated });
  return updated;
}

export async function updateBakeryOrderStatus(session, orderId, status) {
  if (session?.mode === 'server' && session.token) {
    try {
      await api.patch(
        `/bakeries/me/orders/${encodeURIComponent(orderId)}`,
        { status },
        { headers: { Authorization: `Bearer ${session.token}` } }
      );
      return;
    } catch {
      // fall through
    }
  }
  updateLocalOrderStatus(orderId, status);
}

export function getShopMenuItems(bakery) {
  const customItems = (bakery.customCakes || []).map((c) => ({
    ...c,
    isCustom: true,
    shape: c.design?.shape || 'round',
    tiers: c.design?.tiers || 2,
    icingColor: c.design?.icingColor || '#f1d7d0',
    tierColors: c.design?.tierColors || [],
    topColor: c.design?.topColor || '',
    frosting: c.design?.frosting || 'buttercream',
    objects: c.design?.objects || [],
  }));
  const featuredIds = Array.isArray(bakery.featuredTemplates) && bakery.featuredTemplates.length
    ? bakery.featuredTemplates
    : templates.filter((t) => (bakery.specialties || []).includes(t.category)).slice(0, 6).map((t) => t.id);
  const templateItems = featuredIds
    .map((id) => templates.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => ({ ...t, isCustom: false }));
  return [...customItems, ...templateItems];
}
