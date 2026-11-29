import React, { useState, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Undo2,
  Redo2,
  Save,
  Download,
  Upload,
  Copy,
  Trash2,
  Flower2,
  Sun,
  Drum,
  GraduationCap,
  ScrollText,
  Gem,
  MoonStar,
  Flame,
  CircleDot,
  Heart,
  Cookie,
  Ribbon,
  Sparkles,
  Star,
  Cherry,
  Candy,
  Crown,
  Leaf,
  ShoppingBag,
  Layers,
  Home,
  LogOut,
  RotateCcw,
  Store,
  MapPin,
  Check,
  Plus,
  Wand2,
} from 'lucide-react';
import CakeScene, { newDecoration, decorationTypes } from './CakeScene.jsx';
import { templates, templateCategories } from './templates.js';
import { BakeriesDirectory, BakeryShop, BakerPortal, PackagesSection } from './MarketplacePages.jsx';
import {
  BAKERY_SPECIALTIES,
  SEED_BAKERIES,
  estimateForBakery,
  fetchAllBakeries,
  getBakerSession,
  publishCakeToShop,
  saveLocalOrder,
} from './shops.js';
import api from './api.js';
import './pro.css';

const defaultTextStyle = {
  placement: 'top',
  font: 'script',
  color: '',
  outline: false,
  size: 1,
  rotation: 0,
  tier: 0,
  offset: [0, 0.08],
};

const initial = {
  shape: 'round',
  tiers: 2,
  size: '8 inch',
  flavour: 'vanilla',
  icingColor: '#f1d7d0',
  tierColors: [],
  topColor: '',
  pipingColor: '#fff8ed',
  frosting: 'buttercream',
  texture: 'smooth',
  piping: 'shell',
  drip: 'none',
  dripPattern: 'classic',
  dripColor: '',
  objects: [],
  message: 'Happy Birthday',
  textStyle: { ...defaultTextStyle },
};

const swatches = [
  '#f1d7d0',
  '#fff1dc',
  '#d9e8dc',
  '#d9d4ec',
  '#e9b6c7',
  '#5c3b2e',
  '#fefefe',
  '#e7c2a1',
  '#f4c430',
  '#f28c28',
  '#2d6a4f',
  '#c92a76',
  '#7a1626',
  '#1e325c',
  '#1f2026',
  '#cfe3f5',
];

const money = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

const deco = {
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

const decoMeta = {
  doll: { label: 'Princess Doll', Icon: Wand2 },
  kaaba: { label: 'Hajj Kaaba', Icon: MoonStar },
  chocbar: { label: 'Choc Bar', Icon: Cookie },
  ferrero: { label: 'Ferrero Gold', Icon: Gem },
  wafer: { label: 'Wafer Sticks', Icon: Candy },
  flower: { label: 'Sugar Rose', Icon: Flower2 },
  marigold: { label: 'Marigold', Icon: Sun },
  dholki: { label: 'Mehndi Dholki', Icon: Drum },
  gradcap: { label: 'Grad Cap', Icon: GraduationCap },
  diploma: { label: 'Diploma Scroll', Icon: ScrollText },
  ring: { label: 'Diamond Ring', Icon: Gem },
  crescent: { label: 'Nikah Crescent', Icon: MoonStar },
  crown: { label: 'Royal Crown', Icon: Crown },
  candle: { label: 'Spiral Candle', Icon: Flame },
  pearl: { label: 'Pearl Cluster', Icon: CircleDot },
  berry: { label: 'Strawberry', Icon: Heart },
  cherry: { label: 'Cherry', Icon: Cherry },
  macaron: { label: 'Macaron', Icon: Cookie },
  truffle: { label: 'Choc Truffle', Icon: Candy },
  bow: { label: 'Satin Bow', Icon: Ribbon },
  butterfly: { label: 'Butterfly', Icon: Sparkles },
  star: { label: 'Gold Star', Icon: Star },
  leaf: { label: 'Sugar Leaf', Icon: Leaf },
};

const estimate = (d) =>
  (d.shape === 'doll' ? 2800 : d.shape === 'heart' ? 2300 : d.shape === 'square' ? 2100 : 1800) +
  (d.tiers - 1) * 900 +
  ({ '6 inch': 0, '8 inch': 700, '10 inch': 1400 }[d.size] || 0) +
  ({ vanilla: 0, chocolate: 250, 'red velvet': 450, lemon: 200 }[d.flavour] || 0) +
  (d.objects || []).reduce((s, o) => s + (deco[o.type] || 0), 0);

const copy = (d) => JSON.parse(JSON.stringify(d));

const hydrateTemplate = (t) => {
  const cloned = copy(t);
  return {
    ...initial,
    ...cloned,
    templateId: cloned.id,
    tierColors: Array.isArray(cloned.tierColors) ? cloned.tierColors : [],
    topColor: cloned.topColor || '',
    pipingColor: cloned.pipingColor || '#fff8ed',
    textStyle: {
      ...defaultTextStyle,
      ...(cloned.textStyle || {}),
      offset: [...(cloned.textStyle?.offset || defaultTextStyle.offset)],
    },
    objects: (cloned.objects || []).map((o) => ({ ...o, id: crypto.randomUUID() })),
  };
};

const heroCakeDesign = {
  ...initial,
  tiers: 3,
  icingColor: '#f4e0d7',
  tierColors: ['#edd2c8', '#f5e1d8', '#fdf2ec'],
  topColor: '#fff9f5',
  pipingColor: '#fffaf4',
  frosting: 'fondant',
  piping: 'shell',
  message: 'Cake Studio',
  objects: [
    { id: 'h-rose-1', type: 'flower', position: [-0.08, 2.17, -0.14], rotation: [0, 0.4, 0], scale: 1.35, color: '#f3a9b8' },
    { id: 'h-rose-2', type: 'flower', position: [0.16, 2.17, -0.18], rotation: [0, 1.5, 0], scale: 1.05, color: '#fce3d8' },
    { id: 'h-leaf-1', type: 'leaf', position: [0.28, 2.17, -0.12], rotation: [0, 0.8, 0], scale: 1.15, color: '#6b8e6b' },
    { id: 'h-bf-1', type: 'butterfly', position: [-0.62, 1.54, 0.2], rotation: [0, 0.9, 0], scale: 1.0, color: '#f0cf88' },
    { id: 'h-pearl-1', type: 'pearl', position: [0.64, 1.45, 0.22], rotation: [0, 0, 0], scale: 0.95, color: '#fffaf2' },
    { id: 'h-mac-1', type: 'macaron', position: [0.76, 0.73, 0.24], rotation: [0, 0.5, 0], scale: 0.95, color: '#f2bcc9' },
  ],
};

const heroShowcaseItems = [
  {
    key: 'signature',
    label: 'Signature',
    subtitle: '3-Tier Ombré Floral & Butterfly',
    templateId: 'wedding',
    design: heroCakeDesign,
  },
  {
    key: 'princess',
    label: 'Princess Doll',
    subtitle: '3D Barbie Ballgown & Pearl Swags',
    templateId: 'barbie-pink-princess',
    design: hydrateTemplate(templates.find((t) => t.id === 'barbie-pink-princess') || templates[0]),
  },
  {
    key: 'hajj',
    label: 'Hajj Mubarak',
    subtitle: '3D Kaaba, Mosque Skyline & Signpost',
    templateId: 'hajj-mubarak',
    design: hydrateTemplate(templates.find((t) => t.id === 'hajj-mubarak') || templates[0]),
  },
  {
    key: 'chocolate',
    label: 'Choc Overload',
    subtitle: 'Belgian Bars, Ferrero & Crumb Coat',
    templateId: 'chocolate-overload',
    design: hydrateTemplate(templates.find((t) => t.id === 'chocolate-overload') || templates[0]),
  },
  {
    key: 'mehndi',
    label: 'Mehndi',
    subtitle: 'Royal Mehndi Dholki & Marigolds',
    templateId: 'mehndi-dholki',
    design: hydrateTemplate(templates.find((t) => t.id === 'mehndi-dholki') || templates[0]),
  },
  {
    key: 'graduation',
    label: 'Graduation',
    subtitle: 'Class of 2026 Cap & Diploma',
    templateId: 'grad-black-gold',
    design: hydrateTemplate(templates.find((t) => t.id === 'grad-black-gold') || templates[0]),
  },
  {
    key: 'nikah',
    label: 'Nikah',
    subtitle: 'Ethereal Gold Crescent & Ring',
    templateId: 'nikah-crescent',
    design: hydrateTemplate(templates.find((t) => t.id === 'nikah-crescent') || templates[0]),
  },
  {
    key: 'birthday',
    label: 'Birthday',
    subtitle: 'Coquette Bows & Flickering Candles',
    templateId: 'bdy-coquette-luxe',
    design: hydrateTemplate(templates.find((t) => t.id === 'bdy-coquette-luxe') || templates[0]),
  },
];

function Header() {
  return (
    <>
      <div className="luxury-ribbon">
        <span>BESPOKE 3D PATISSERIE</span>
        <i>◆</i>
        <span>MEHNDI · NIKAH · WEDDING · GRADUATION · BIRTHDAY</span>
        <i>◆</i>
        <span>DESIGN LIVE IN 3D</span>
      </div>
      <header className="site-header sticky-header">
        <Link className="logo" to="/">
          <em className="logo-badge">C</em>
          <span>CAKE STUDIO</span>
          <i>3D</i>
        </Link>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/bakeries">Bakeries</Link>
          <Link to="/templates">Templates</Link>
          <Link to="/studio">3D Studio</Link>
          <a href="/#packages">Packages</a>
          <Link to="/sell" className="nav-sell-link">
            <Store size={13} /> Open a Shop
          </Link>
        </nav>
        <Link className="header-action" to="/studio">
          Start designing <ArrowRight size={15} />
        </Link>
      </header>
    </>
  );
}

function TemplatePreviewArt({ template }) {
  const topTone = template.topColor || template.icingColor;
  const t0 = (template.tierColors && template.tierColors[0]) || template.icingColor;
  const t1 = (template.tierColors && template.tierColors[1]) || template.icingColor;
  const t2 = (template.tierColors && template.tierColors[2]) || t1;
  return (
    <div
      className={`template-art ${template.shape} tiers-${template.tiers}`}
      style={{ '--tone': t0, '--tone-2': t1, '--tone-3': t2, '--top-tone': topTone }}
    >
      <div className="cake-stack">
        {template.tiers >= 3 && <span className="tier-mini tier-3" />}
        {template.tiers >= 2 && <span className="tier-mini tier-2" />}
        <span className="tier-mini tier-1" />
      </div>
      <span className="art-badge">{template.category}</span>
    </div>
  );
}

function Landing() {
  const [heroKey, setHeroKey] = useState('signature');
  const [collectionTab, setCollectionTab] = useState('Featured');
  const [partnerBakeries, setPartnerBakeries] = useState(SEED_BAKERIES);
  const activeHero = heroShowcaseItems.find((h) => h.key === heroKey) || heroShowcaseItems[0];

  useEffect(() => {
    fetchAllBakeries().then(setPartnerBakeries);
  }, []);

  const featuredTabs = ['Featured', 'Princess', 'Islamic', 'Chocolate', 'Mehndi', 'Graduation', 'Nikah', 'Birthday'];
  const shownTemplates =
    collectionTab === 'Featured'
      ? ['barbie-pink-princess', 'hajj-mubarak', 'chocolate-overload', 'fudge-naked-layer', 'summer-berry-sponge', 'mehndi-dholki']
          .map((id) => templates.find((t) => t.id === id))
          .filter(Boolean)
      : templates.filter((t) => t.category === collectionTab).slice(0, 6);

  const occasions = [
    {
      title: 'Mehndi & Dholki',
      category: 'Mehndi',
      accent: '#f4c430',
      bg: 'linear-gradient(135deg, #fff9e6, #fef0d1)',
      desc: 'Vibrant marigold, emerald & fuchsia tiers with sculpted 3D Dholkis and genda-phool garlands.',
      tags: ['3D Dholki', 'Marigolds', 'Gold Gota Piping'],
      Icon: Drum,
    },
    {
      title: 'Graduation',
      category: 'Graduation',
      accent: '#1f2026',
      bg: 'linear-gradient(135deg, #f3f4f8, #e9ebf2)',
      desc: 'Prestigious matte black, navy & gold designs topped with a 3D mortarboard cap and diploma scroll.',
      tags: ['Grad Cap', 'Diploma Scroll', 'Gold Drip'],
      Icon: GraduationCap,
    },
    {
      title: 'Nikah & Engagement',
      category: 'Nikah',
      accent: '#c9a66b',
      bg: 'linear-gradient(135deg, #fcfaf5, #f5ede0)',
      desc: 'Ethereal pearl-white tiers adorned with metallic gold crescents, solitaire diamond rings, and roses.',
      tags: ['Gold Crescent', 'Diamond Ring', 'Ivory Roses'],
      Icon: MoonStar,
    },
    {
      title: 'Grand Weddings',
      category: 'Wedding',
      accent: '#7a1626',
      bg: 'linear-gradient(135deg, #fdf5f6, #f7e6e8)',
      desc: '3-tier Shahi Baraat crimson and botanical pearl masterpieces crafted with couture Lambeth piping.',
      tags: ['3-Tier Fondant', 'Royal Crown', 'Sugar Roses'],
      Icon: Crown,
    },
    {
      title: 'Birthdays & Luxury',
      category: 'Birthday',
      accent: '#d97a98',
      bg: 'linear-gradient(135deg, #fff6f8, #fce8ee)',
      desc: 'Coquette satin bows, flickering spiral candles, Belgian truffles, and glossy rainbow or pink drips.',
      tags: ['Flickering Candles', 'Satin Bows', '12 Drip Styles'],
      Icon: Flame,
    },
  ];

  const capabilities = [
    {
      Icon: Layers,
      eyebrow: 'MULTI-TONE & OMBRÉ',
      title: 'Layer & Top Glaze Colours',
      text: 'Customize every individual tier colour for ombré or bridal palettes, plus an independent top surface colour.',
    },
    {
      Icon: Sparkles,
      eyebrow: '12 ARTISAN FINISHES',
      title: 'Metallic & Gourmet Drips',
      text: 'Pour Metallic Gold, Rose Gold, Belgian Chocolate, Lotus Biscoff, Rainbow Confetti, or Double Drips in 4 flow lengths.',
    },
    {
      Icon: Flower2,
      eyebrow: `${decorationTypes.length} HANDCRAFTED MODELS`,
      title: 'Drag & Sculpt 3D Toppings',
      text: 'Place Sugar Roses, Mehndi Dholkis, Grad Caps, Crowns, Macarons & flickering Candles anywhere on your cake.',
    },
    {
      Icon: Star,
      eyebrow: 'MOVEABLE TYPOGRAPHY',
      title: 'Custom 3D Cake Lettering',
      text: 'Drag text directly on top, wrap it seamlessly around the front face, or style an upright acrylic topper.',
    },
  ];

  const reviews = [
    {
      quote: 'We designed our 3-tier Mehndi Dholki cake right on the 3D canvas and showed the exact colors to the whole family before ordering!',
      author: 'Ayesha K.',
      event: 'Mehndi Celebration · Lahore',
    },
    {
      quote: 'The black & gold graduation cap cake with our custom Class of 2026 standing topper came out looking identical to our 3D preview.',
      author: 'Hamza R.',
      event: 'University Graduation · Islamabad',
    },
    {
      quote: 'Being able to customize every layer shade, top glaze, and drag the crescent & roses in 3D made planning our Nikah cake effortless.',
      author: 'Zainab & Bilal',
      event: 'Nikah Ceremony · Karachi',
    },
  ];

  return (
    <>
      <Header />
      <main className="landing">
        {/* ═══ HERO WITH LIVE 3D OCCASION SWITCHER ═══ */}
        <section className="landing-hero pro-hero">
          <div className="hero-copy-col">
            <span className="hero-pill">
              <i className="pulse-dot" /> LIVE 3D CAKE DESIGN ATELIER
            </span>
            <h1>
              Your dream cake,
              <br />
              <em>sculpted in 3D.</em>
            </h1>
            <p>
              From vibrant Pakistani Mehndi Dholkis and ethereal Nikah crescents to prestigious Graduation and couture Birthday cakes — design every tier, drip, and topper live in 3D.
            </p>
            <div className="hero-buttons">
              <Link className="pro-primary btn-lg" to="/studio">
                Open the 3D Studio <ArrowRight size={16} />
              </Link>
              <Link className="pro-outline btn-lg" to="/templates">
                Explore {templates.length} Templates
              </Link>
            </div>
            <div className="hero-stats pro-stats">
              <span>
                <b>{templates.length}+</b> Occasion Templates
              </span>
              <span>
                <b>{decorationTypes.length}</b> Realistic 3D Toppings
              </span>
              <span>
                <b>12</b> Patisserie Drip Styles
              </span>
            </div>
          </div>

          <div className="landing-visual pro-visual">
            <div className="hero-switcher">
              {heroShowcaseItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={heroKey === item.key ? 'hero-switch-btn active' : 'hero-switch-btn'}
                  onClick={() => setHeroKey(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="visual-frame pro-stage">
              <span className="stage-live-badge">
                <i className="pulse-dot" /> INTERACTIVE 3D · DRAG TO ROTATE
              </span>
              <CakeScene
                design={activeHero.design}
                selectedId={null}
                onSelect={() => {}}
                onMove={() => {}}
              />
            </div>
            <div className="hero-stage-footer">
              <div>
                <strong>{activeHero.subtitle}</strong>
                <small>Estimated from {money(estimate(activeHero.design))}</small>
              </div>
              <Link className="stage-cta" to={`/studio?template=${activeHero.templateId}`}>
                Customize this <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* ═══ CRAFT MARQUEE BAR ═══ */}
        <div className="craft-strip">
          <span>ROYAL MEHNDI DHOLKI</span>
          <i>◆</i>
          <span>ETHEREAL NIKAH MUBARAK</span>
          <i>◆</i>
          <span>CLASS OF 2026 GRADUATION</span>
          <i>◆</i>
          <span>SHAHI BARAAT BRIDAL</span>
          <i>◆</i>
          <span>COQUETTE BIRTHDAY</span>
          <i>◆</i>
          <span>METALLIC GOLD & BISCOFF DRIPS</span>
        </div>

        {/* ═══ OCCASIONS SPOTLIGHT ═══ */}
        <section className="landing-section occasions-section">
          <div className="section-center-head">
            <span className="overline">SIGNATURE OCCASIONS</span>
            <h2>Crafted for every milestone.</h2>
            <p>
              Explore authentic cake collections tailored to the celebrations that bring everyone together — every detail fully editable in 3D.
            </p>
          </div>
          <div className="occasions-grid">
            {occasions.map(({ title, category, accent, bg, desc, tags, Icon }) => (
              <Link
                key={title}
                to={`/templates?category=${encodeURIComponent(category)}`}
                className="occasion-card"
                style={{ '--occ-accent': accent, '--occ-bg': bg }}
              >
                <div className="occasion-top">
                  <span className="occasion-icon">
                    <Icon size={20} />
                  </span>
                  <span className="occasion-arrow">
                    <ArrowRight size={15} />
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <div className="occasion-tags">
                  {tags.map((tg) => (
                    <span key={tg}>{tg}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ═══ 3D STUDIO CAPABILITIES ═══ */}
        <section className="landing-section studio-pillars-section">
          <div className="feature-head">
            <div>
              <span className="overline">THE 3D DESIGN LAB</span>
              <h2>Every detail, handcrafted by you.</h2>
            </div>
            <Link to="/studio" className="text-cta">
              Try the 3D Studio free <ArrowRight size={14} />
            </Link>
          </div>
          <div className="pillars-grid">
            {capabilities.map(({ Icon, eyebrow, title, text }) => (
              <article className="pillar-card" key={title}>
                <span className="pillar-icon">
                  <Icon size={20} />
                </span>
                <small>{eyebrow}</small>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ═══ INTERACTIVE FEATURED TEMPLATES COLLECTION ═══ */}
        <section className="landing-section featured pro-featured">
          <div className="feature-head">
            <div>
              <span className="overline">CURATED 3D LIBRARY</span>
              <h2>Beautiful beginnings</h2>
            </div>
            <Link to="/templates" className="text-cta">
              View all {templates.length} templates <ArrowRight size={14} />
            </Link>
          </div>

          <div className="pill-row collection-pills">
            {featuredTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={collectionTab === tab ? 'pill active' : 'pill'}
                onClick={() => setCollectionTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="feature-grid pro-template-cards">
            {shownTemplates.map((t) => (
              <Link to={`/studio?template=${t.id}`} className="feature-template pro-tpl-card" key={t.id}>
                <TemplatePreviewArt template={t} />
                <div className="pro-tpl-body">
                  <div className="pro-tpl-meta">
                    <span>
                      {t.tiers} Tier{t.tiers > 1 ? 's' : ''} · {t.shape}
                    </span>
                    <b>{money(estimate(t))}</b>
                  </div>
                  <h3>{t.name}</h3>
                  <p>
                    {t.frosting} · {t.objects.length} handcrafted 3D toppers
                  </p>
                  <span className="pro-tpl-link">
                    Customize in 3D <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ═══ 3-STEP EXPERIENCE TIMELINE ═══ */}
        <section className="landing-section process-section">
          <div className="section-center-head">
            <span className="overline">HOW IT WORKS</span>
            <h2>From imagination to centerpiece</h2>
          </div>
          <div className="feature-grid process-grid">
            {[
              ['01', 'Pick a template or start fresh', `Choose from ${templates.length}+ Mehndi, Graduation, Nikah, Wedding & Birthday designs — or sculpt your own from scratch.`],
              ['02', 'Style every layer live in 3D', 'Customize per-tier & top colours, pour metallic or ganache drips, drag realistic 3D toppers, and position custom lettering.'],
              ['03', 'Save & send to the bakery', 'See instant PKR pricing as you design, export your blueprint, and place your bespoke order in one click.'],
            ].map(([n, h, t]) => (
              <article key={n} className="process-card">
                <span className="step-num">{n}</span>
                <h3>{h}</h3>
                <p>{t}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ═══ PARTNER BAKERIES MARKETPLACE SECTION ═══ */}
        <section className="landing-section partner-bakeries-section">
          <div className="feature-head">
            <div>
              <span className="overline">VERIFIED BAKERY SHOPS</span>
              <h2>Order from top local bakers</h2>
            </div>
            <Link to="/bakeries" className="text-cta">
              Explore all {partnerBakeries.length} bakeries <ArrowRight size={14} />
            </Link>
          </div>
          <div className="bakery-grid landing-bakery-grid">
            {partnerBakeries.slice(0, 3).map((b) => {
              const initials = String(b.shopName || 'CS')
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase();
              return (
                <article className="bakery-card" key={b.slug} style={{ '--shop-accent': b.accentColor || '#8c6244' }}>
                  <div className="bakery-card-banner">
                    <span className="shop-monogram" style={{ background: b.accentColor || '#8c6244' }}>
                      {initials}
                    </span>
                    <div className="bakery-card-badges">
                      <span className="verified-pill">
                        <Check size={11} /> Verified Baker
                      </span>
                      <span className="rating-pill">
                        <Star size={11} /> {Number(b.rating || 4.9).toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="bakery-card-body">
                    <h3>{b.shopName}</h3>
                    <div className="bakery-meta">
                      <span>
                        <MapPin size={12} /> {b.city}
                      </span>
                      <span>From {money(b.customPricing?.round || 1800)}</span>
                    </div>
                    <p>{b.tagline}</p>
                    <div className="occasion-tags">
                      {(b.specialties || []).slice(0, 3).map((sp) => (
                        <span key={sp}>{sp}</span>
                      ))}
                    </div>
                    <div className="bakery-card-actions">
                      <Link className="pro-primary" to={`/shop/${b.slug}`}>
                        Visit Shop <ArrowRight size={14} />
                      </Link>
                      <Link className="pro-outline" to={`/studio?shop=${b.slug}`}>
                        Design in 3D
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ═══ FOR BAKERS BUSINESS BANNER ═══ */}
        <section className="landing-section business-banner-wrap">
          <div className="business-banner">
            <div className="business-banner-copy">
              <span className="overline cta-overline">CAKE STUDIO FOR BUSINESS</span>
              <h2>
                Own a bakery or home kitchen?
                <br />
                <em>Sell custom 3D cakes online.</em>
              </h2>
              <p>
                Create your own branded storefront in minutes. Let customers sculpt their exact Mehndi, Nikah, Wedding, Graduation, or Birthday cake in 3D, auto-priced with your own rates.
              </p>
              <div className="hero-buttons">
                <Link className="pro-primary btn-lg business-gold-btn" to="/sell">
                  <Store size={16} /> Open Your Bakery Shop Free <ArrowRight size={16} />
                </Link>
                <Link className="pro-outline cta-outline btn-lg" to="/bakeries">
                  See Live Partner Shops
                </Link>
              </div>
            </div>
            <div className="business-perks-grid">
              {[
                ['Branded Shop Link', 'Share /shop/your-bakery directly on Instagram, TikTok & WhatsApp bio.'],
                ['Your Own Pricing', 'Control round, square, heart, per-tier, and city delivery fees anytime.'],
                ['Publish 3D Signature Cakes', 'Sculpt your bestsellers in 3D and list them on your storefront menu.'],
                ['Direct Orders & WhatsApp', 'Receive complete 3D cake specs, delivery dates & customer details in your dashboard.'],
              ].map(([h, t]) => (
                <div className="business-perk-card" key={h}>
                  <b>
                    <Check size={14} /> {h}
                  </b>
                  <p>{t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ BAKER BUSINESS PACKAGES & PRICING ═══ */}
        <PackagesSection />

        {/* ═══ CLIENT LOVE / TESTIMONIALS ═══ */}
        <section className="landing-section reviews-section">
          <div className="section-center-head">
            <span className="overline">CELEBRATED MOMENTS</span>
            <h2>Loved by hosts & families</h2>
          </div>
          <div className="feature-grid reviews-grid">
            {reviews.map((r) => (
              <article key={r.author} className="review-card">
                <div className="review-stars">★★★★★</div>
                <p>“{r.quote}”</p>
                <div className="review-author">
                  <b>{r.author}</b>
                  <small>{r.event}</small>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ═══ GRAND CLOSING CTA ═══ */}
        <section className="landing-cta pro-cta">
          <span className="overline cta-overline">READY TO CREATE?</span>
          <h2>
            Every celebration deserves
            <br />
            <em>a one-of-a-kind centerpiece.</em>
          </h2>
          <p>Launch the interactive 3D Cake Studio right now — no sign-up required.</p>
          <div className="cta-actions">
            <Link className="pro-primary btn-lg" to="/studio">
              Launch 3D Studio <ArrowRight size={16} />
            </Link>
            <Link className="pro-outline cta-outline btn-lg" to="/templates">
              Browse All {templates.length} Templates
            </Link>
          </div>
        </section>
      </main>

      <footer className="pro-footer rich-footer">
        <div className="footer-brand">
          <Link className="logo" to="/">
            <em className="logo-badge">C</em>
            <span>CAKE STUDIO</span>
            <i>3D</i>
          </Link>
          <p>Bespoke 3D cake design studio crafted for Mehndi, Nikah, Weddings, Graduations, Birthdays, and life’s sweetest milestones.</p>
        </div>
        <div className="footer-col">
          <b>MARKETPLACE</b>
          <Link to="/bakeries">Browse Bakeries</Link>
          <Link to="/sell">Open Your Shop</Link>
          <Link to="/studio">3D Cake Lab</Link>
          <Link to="/templates">All Templates</Link>
          <Link to="/admin">Platform Admin</Link>
        </div>
        <div className="footer-col">
          <b>OCCASIONS</b>
          <Link to="/templates?category=Mehndi">Mehndi & Dholki</Link>
          <Link to="/templates?category=Graduation">Graduation Cakes</Link>
          <Link to="/templates?category=Nikah">Nikah & Engagement</Link>
          <Link to="/templates?category=Wedding">Bridal Weddings</Link>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CAKE STUDIO 3D</span>
          <span>Made for the moments that matter.</span>
        </div>
      </footer>
    </>
  );
}

function Templates() {
  const [params] = useSearchParams();
  const initialCat = params.get('category');
  const [filter, setFilter] = useState(
    initialCat && templateCategories.includes(initialCat) ? initialCat : 'All'
  );
  return (
    <>
      <Header />
      <div className="templates-page">
        <span className="overline">EDITABLE DESIGNS</span>
        <h1>Find your perfect starting point.</h1>
        <p>
          Choose from {templates.length} handcrafted 3D templates, then customize layer colours, top glaze, frosting, drips, and realistic decorations in the 3D Studio.
        </p>
        <div className="pill-row">
          {templateCategories.map((c) => (
            <button className={filter === c ? 'pill active' : 'pill'} onClick={() => setFilter(c)} key={c}>
              {c}
            </button>
          ))}
        </div>
        <div className="template-grid">
          {templates
            .filter((t) => filter === 'All' || t.category === filter)
            .map((t) => (
              <Link className="template-tile" to={`/studio?template=${t.id}`} key={t.id}>
                <TemplatePreviewArt template={t} />
                <div className="tile-info">
                  <b>{t.name}</b>
                  <small>
                    {t.category} · {t.tiers} tier(s) · {t.shape} · {money(estimate(t))}
                  </small>
                  <span>Customize in 3D →</span>
                </div>
              </Link>
            ))}
        </div>
      </div>
    </>
  );
}

function Studio() {
  const [params] = useSearchParams();
  const [design, setDesign] = useState(() => {
    const t = templates.find((x) => x.id === params.get('template'));
    return t ? hydrateTemplate(t) : initial;
  });
  const [bakeries, setBakeries] = useState(SEED_BAKERIES);
  const [selectedShopSlug, setSelectedShopSlug] = useState(() => params.get('shop') || SEED_BAKERIES[0].slug);
  const [bakerSession, setBakerSessionState] = useState(() => getBakerSession());
  const [publishForm, setPublishForm] = useState({ name: '', category: 'Signature' });
  const [active, setActive] = useState(() => (params.get('publish') === '1' ? 'Publish' : 'Structure'));
  const [tplFilter, setTplFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', deliveryDate: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const history = useRef([]);
  const future = useRef([]);
  const file = useRef(null);

  useEffect(() => {
    fetchAllBakeries().then((list) => {
      setBakeries(list);
      const urlShop = params.get('shop');
      const customId = params.get('custom');
      const matched = urlShop ? list.find((b) => b.slug === urlShop) : null;
      if (matched) {
        setSelectedShopSlug(matched.slug);
        if (customId) {
          const customCake = (matched.customCakes || []).find((c) => c.id === customId);
          if (customCake?.design) {
            setDesign({ ...initial, ...copy(customCake.design) });
          }
        }
      }
    });
  }, []);

  const activeBakery = bakeries.find((b) => b.slug === selectedShopSlug) || null;
  const liveCakePrice = estimateForBakery(design, activeBakery);
  const liveDeliveryFee = Number(activeBakery?.deliveryFee || 0);
  const liveTotal = liveCakePrice + liveDeliveryFee;

  const change = (fn) => {
    setDesign((d) => {
      history.current.push(copy(d));
      if (history.current.length > 70) history.current.shift();
      future.current = [];
      return typeof fn === 'function' ? fn(d) : fn;
    });
  };

  const update = (key, value) => change((d) => ({ ...d, [key]: value }));

  const updateTierColor = (tierIndex, color) => {
    change((d) => {
      const next = Array.from({ length: d.tiers }, (_, i) => (d.tierColors && d.tierColors[i]) || d.icingColor);
      next[tierIndex] = color;
      return { ...d, tierColors: next };
    });
  };

  const resetLayerColors = () => change((d) => ({ ...d, tierColors: [] }));

  const add = (type) => {
    const obj = newDecoration(type, design);
    change((d) => ({ ...d, objects: [...(d.objects || []), obj] }));
    setSelected(obj.id);
  };

  const edit = (patch) =>
    change((d) => ({ ...d, objects: d.objects.map((o) => (o.id === selected ? { ...o, ...patch } : o)) }));

  const undo = () => {
    if (!history.current.length) return;
    future.current.push(copy(design));
    setDesign(history.current.pop());
  };

  const redo = () => {
    if (!future.current.length) return;
    history.current.push(copy(design));
    setDesign(future.current.pop());
  };

  const current = design.objects?.find((o) => o.id === selected);

  const exportJSON = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(design, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cake-design.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = async (e) => {
    try {
      const parsed = JSON.parse(await e.target.files[0].text());
      if (!['round', 'square', 'heart', 'doll'].includes(parsed.shape) || !Array.isArray(parsed.objects))
        throw Error('Invalid cake design');
      change({ ...initial, ...parsed });
      setSelected(null);
      setNotice('Design imported.');
    } catch {
      setNotice('Invalid design file.');
    }
    e.target.value = '';
  };

  const save = async () => {
    setBusy(true);
    try {
      const { data } = await api.post('/designs', design);
      setNotice(`Saved to MongoDB: ${data.design._id}`);
    } catch {
      localStorage.setItem('cake-studio-draft', JSON.stringify(design));
      setNotice('Backend unavailable. Saved a draft in this browser.');
    } finally {
      setBusy(false);
    }
  };

  const order = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/orders', {
        customer,
        design,
        notes: customer.notes,
        bakerySlug: activeBakery?.slug || '',
        bakeryId: activeBakery?._id && !String(activeBakery._id).startsWith('seed-') && !String(activeBakery._id).startsWith('local-') ? activeBakery._id : '',
      });
      setNotice(`Order ${data.order.orderNumber} sent to ${data.order.bakeryName || activeBakery?.shopName || 'the bakery'}!`);
      const number = data.order.bakeryWhatsapp || activeBakery?.whatsapp || import.meta.env.VITE_WHATSAPP_NUMBER;
      if (number) {
        const cleanNum = String(number).replace(/[^\d]/g, '');
        window.open(
          `https://wa.me/${cleanNum}?text=${encodeURIComponent(
            `Cake Studio order ${data.order.orderNumber} for ${activeBakery?.shopName || 'Cake Studio'} | ${customer.name} | ${money(data.order.price)} | Delivery: ${customer.deliveryDate}`
          )}`,
          '_blank',
          'noopener,noreferrer'
        );
      }
    } catch (err) {
      if (err.response && err.response.status >= 400 && err.response.status < 500) {
        setNotice(err.response.data?.message || 'Please check your order details.');
      } else {
        // Offline/local storefront mode: persist order directly to baker's local dashboard
        const orderNumber = `CS-${Date.now().toString().slice(-8)}`;
        saveLocalOrder({
          _id: `ord-${Date.now().toString(36)}`,
          orderNumber,
          bakerySlug: activeBakery?.slug || 'atelier-gulberg',
          bakeryName: activeBakery?.shopName || 'Cake Studio',
          customer,
          design: copy(design),
          price: liveTotal,
          deliveryFee: liveDeliveryFee,
          notes: customer.notes,
          status: 'pending',
          createdAt: new Date().toISOString(),
        });
        setNotice(`Order ${orderNumber} placed with ${activeBakery?.shopName || 'bakery'}! View it anytime in the Baker Dashboard.`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePublishToShop = async (e) => {
    e.preventDefault();
    if (!bakerSession) return;
    setBusy(true);
    try {
      const updated = await publishCakeToShop(bakerSession, {
        name: publishForm.name || design.message || 'Signature 3D Cake',
        category: publishForm.category || 'Signature',
        design,
      });
      setBakerSessionState((s) => (s ? { ...s, bakery: updated } : s));
      setBakeries((prev) => prev.map((b) => (b.slug === updated.slug ? updated : b)));
      setPublishForm({ name: '', category: 'Signature' });
      setNotice(`Published to "${updated.shopName}"! Customers can now order it on /shop/${updated.slug}.`);
    } catch (err) {
      setNotice(err.message || 'Could not publish cake.');
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    'Templates',
    'Structure',
    'Frosting & Colors',
    'Piping & Drips',
    'Decorations',
    'Text',
    'Layers',
    'Order',
    ...(bakerSession ? ['Publish'] : []),
  ];
  const tierNames = design.tiers === 1 ? ['Layer 1 (Base)'] : design.tiers === 2 ? ['Layer 1 (Bottom)', 'Layer 2 (Top)'] : ['Layer 1 (Bottom)', 'Layer 2 (Middle)', 'Layer 3 (Top)'];

  return (
    <div className="studio-page">
      <div className="studio-top">
        <Link to="/" className="studio-logo">
          C <span>CAKE STUDIO / DESIGN LAB</span>
        </Link>
        <div className="studio-actions">
          <button onClick={undo}>
            <Undo2 size={15} /> Undo
          </button>
          <button onClick={redo}>
            <Redo2 size={15} /> Redo
          </button>
          <button onClick={exportJSON}>
            <Download size={15} /> Export
          </button>
          <button onClick={() => file.current.click()}>
            <Upload size={15} /> Import
          </button>
          <input ref={file} hidden type="file" accept=".json" onChange={importJSON} />
          {bakerSession && (
            <button onClick={() => setActive('Publish')} className="studio-publish-btn">
              <Store size={15} /> Publish to Shop
            </button>
          )}
          <button onClick={save} disabled={busy} className="pro-primary">
            <Save size={15} /> Save design
          </button>
        </div>
      </div>

      <div className="studio-layout">
        <aside className="studio-sidebar">
          <h2>Design tools</h2>
          <p>Make every detail your own.</p>
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActive(tab)} className={active === tab ? 'sidebar-tab selected' : 'sidebar-tab'}>
              {tab}
              <span>›</span>
            </button>
          ))}
          <Link to="/" className="back-home">
            <Home size={14} /> Back to website
          </Link>
        </aside>

        <section className="studio-canvas">
          <div className="canvas-bar">
            <div className="studio-baker-picker">
              <Store size={13} />
              <span>BAKER:</span>
              <select value={selectedShopSlug} onChange={(e) => setSelectedShopSlug(e.target.value)}>
                {bakeries.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.shopName} ({b.city})
                  </option>
                ))}
              </select>
              {activeBakery && (
                <Link to={`/shop/${activeBakery.slug}`} className="studio-shop-link">
                  View shop →
                </Link>
              )}
            </div>
            <span>Drag text or decorations · Orbit cake · Zoom</span>
          </div>
          <CakeScene
            design={design}
            selectedId={selected}
            onSelect={(id) => {
              setSelected(id);
              if (id === '__text__') setActive('Text');
            }}
            onMove={(id, position) =>
              setDesign((d) => ({ ...d, objects: d.objects.map((o) => (o.id === id ? { ...o, position } : o)) }))
            }
            onMoveText={(offset) =>
              setDesign((d) => ({
                ...d,
                textStyle: { ...defaultTextStyle, ...(d.textStyle || {}), offset },
              }))
            }
          />
          <div className="canvas-bottom">
            <span>
              {design.shape.toUpperCase()} · {design.tiers} TIERS · {design.frosting.toUpperCase()}
              {activeBakery ? ` · ${activeBakery.shopName.toUpperCase()}` : ''}
            </span>
            <b>{money(liveCakePrice)}</b>
          </div>
        </section>

        <aside className="studio-inspector">
          <div className="inspector-title">
            <span>DESIGN SETTINGS</span>
            <h2>{active}</h2>
          </div>

          {active === 'Templates' && (
            <>
              <div className="pill-row compact">
                {templateCategories.map((c) => (
                  <button key={c} className={tplFilter === c ? 'pill active' : 'pill'} onClick={() => setTplFilter(c)}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="mini-templates">
                {templates
                  .filter((t) => tplFilter === 'All' || t.category === tplFilter)
                  .map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        change(hydrateTemplate(t));
                        setSelected(null);
                      }}
                    >
                      <span
                        className="mini-template-dot"
                        style={{
                          background: t.topColor
                            ? `linear-gradient(180deg, ${t.topColor} 45%, ${t.icingColor} 45%)`
                            : t.icingColor,
                        }}
                      />
                      <span className="mini-template-text">
                        <b>{t.name}</b>
                        <small>
                          {t.category} · {t.tiers}T · {t.shape}
                        </small>
                      </span>
                    </button>
                  ))}
              </div>
            </>
          )}

          {active === 'Structure' && (
            <>
              <Field label="Cake shape">
                <div className="pill-row">
                  {[
                    ['round', 'Round'],
                    ['square', 'Square'],
                    ['heart', 'Heart'],
                    ['doll', 'Princess Doll'],
                  ].map(([val, label]) => (
                    <button
                      className={design.shape === val ? 'pill active' : 'pill'}
                      key={val}
                      onClick={() => update('shape', val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Number of tiers">
                <select value={design.tiers} onChange={(e) => update('tiers', +e.target.value)}>
                  {[1, 2, 3].map((x) => (
                    <option key={x} value={x}>
                      {x} tier(s)
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Cake size">
                <select value={design.size} onChange={(e) => update('size', e.target.value)}>
                  {['6 inch', '8 inch', '10 inch'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              <Field label="Flavour">
                <select value={design.flavour} onChange={(e) => update('flavour', e.target.value)}>
                  {['vanilla', 'chocolate', 'red velvet', 'lemon'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
            </>
          )}

          {active === 'Frosting & Colors' && (
            <>
              <Field label="Frosting material">
                <select value={design.frosting} onChange={(e) => update('frosting', e.target.value)}>
                  {[
                    ['buttercream', 'Buttercream'],
                    ['fondant', 'Smooth Fondant'],
                    ['whipped cream', 'Whipped Cream'],
                    ['ganache', 'Glossy Ganache'],
                    ['naked', 'Naked Exposed Sponge Layers'],
                  ].map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Surface texture">
                <select value={design.texture} onChange={(e) => update('texture', e.target.value)}>
                  {[
                    ['smooth', 'Smooth'],
                    ['ribbed', 'Ribbed Flutes'],
                    ['crumb', 'Chocolate Crumb Coat'],
                    ['mosque', 'Mosque Skyline Wrap'],
                  ].map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Main icing colour">
                <div className="swatch-grid">
                  {swatches.map((c) => (
                    <button
                      key={c}
                      aria-label={c}
                      className={design.icingColor === c ? 'swatch chosen' : 'swatch'}
                      style={{ background: c }}
                      onClick={() => update('icingColor', c)}
                    />
                  ))}
                </div>
                <div className="color-picker-row">
                  <input type="color" value={design.icingColor} onChange={(e) => update('icingColor', e.target.value)} />
                  <span>{design.icingColor.toUpperCase()}</span>
                </div>
              </Field>

              <div className="color-section">
                <div className="color-section-head">
                  <span>TOP LAYER SURFACE COLOUR</span>
                  {design.topColor && (
                    <button type="button" className="mini-reset" onClick={() => update('topColor', '')}>
                      <RotateCcw size={11} /> Match layer
                    </button>
                  )}
                </div>
                <div className="swatch-grid">
                  {swatches.map((c) => (
                    <button
                      key={'top-' + c}
                      aria-label={'Top ' + c}
                      className={design.topColor === c ? 'swatch chosen' : 'swatch'}
                      style={{ background: c }}
                      onClick={() => update('topColor', c)}
                    />
                  ))}
                </div>
                <div className="color-picker-row">
                  <input
                    type="color"
                    value={design.topColor || design.icingColor}
                    onChange={(e) => update('topColor', e.target.value)}
                  />
                  <span>{design.topColor ? design.topColor.toUpperCase() : 'Matching cake layer'}</span>
                </div>
              </div>

              <div className="color-section">
                <div className="color-section-head">
                  <span>INDIVIDUAL LAYER COLOURS</span>
                  {design.tierColors?.length > 0 && (
                    <button type="button" className="mini-reset" onClick={resetLayerColors}>
                      <RotateCcw size={11} /> Sync all
                    </button>
                  )}
                </div>
                <div className="tier-color-list">
                  {tierNames.map((label, idx) => {
                    const currentTierColor = (design.tierColors && design.tierColors[idx]) || design.icingColor;
                    return (
                      <div className="tier-color-row" key={idx}>
                        <div className="tier-color-top">
                          <span>{label}</span>
                          <div className="tier-color-input">
                            <input
                              type="color"
                              value={currentTierColor}
                              onChange={(e) => updateTierColor(idx, e.target.value)}
                            />
                            <small>{currentTierColor.toUpperCase()}</small>
                          </div>
                        </div>
                        <div className="swatch-grid mini">
                          {swatches.slice(0, 8).map((c) => (
                            <button
                              key={`${idx}-${c}`}
                              aria-label={`${label} ${c}`}
                              className={currentTierColor === c ? 'swatch sm chosen' : 'swatch sm'}
                              style={{ background: c }}
                              onClick={() => updateTierColor(idx, c)}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {active === 'Piping & Drips' && (
            <>
              <p className="inspector-hint">Piping and drips follow the perimeter of round, square AND heart cakes.</p>
              <Field label="Piping style">
                <select value={design.piping} onChange={(e) => update('piping', e.target.value)}>
                  {['none', 'shell', 'rosette', 'lambeth'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              {design.piping !== 'none' && (
                <Field label="Piping colour">
                  <div className="swatch-grid">
                    {['#fff8ed', '#ffffff', '#f5d0dc', '#e4c37b', '#d9e8dc', '#cfe3f5', '#6b4232', '#b33849'].map((c) => (
                      <button
                        key={'pip-' + c}
                        aria-label={'Piping ' + c}
                        className={(design.pipingColor || '#fff8ed') === c ? 'swatch chosen' : 'swatch'}
                        style={{ background: c }}
                        onClick={() => update('pipingColor', c)}
                      />
                    ))}
                  </div>
                  <div className="color-picker-row">
                    <input
                      type="color"
                      value={design.pipingColor || '#fff8ed'}
                      onChange={(e) => update('pipingColor', e.target.value)}
                    />
                    <span>{(design.pipingColor || '#fff8ed').toUpperCase()}</span>
                  </div>
                </Field>
              )}
              <Field label="Drip style">
                <select
                  value={design.drip}
                  onChange={(e) => change((d) => ({ ...d, drip: e.target.value, dripColor: '' }))}
                >
                  {[
                    ['none', 'No Drip'],
                    ['chocolate', 'Dark Belgian Chocolate'],
                    ['white-choc', 'White Chocolate Ganache'],
                    ['gold', 'Metallic Gold Drip'],
                    ['rose-gold', 'Metallic Rose Gold'],
                    ['silver', 'Metallic Silver'],
                    ['caramel', 'Salted Caramel'],
                    ['biscoff', 'Lotus Biscoff'],
                    ['pink', 'Strawberry Pink'],
                    ['berry', 'Raspberry Berry Coulis'],
                    ['matcha', 'Pistachio / Matcha'],
                    ['rainbow', 'Rainbow Confetti Drip'],
                    ['double', 'Double Drip (Choc + Gold)'],
                  ].map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
              {design.drip !== 'none' && (
                <>
                  <Field label="Drip flow length">
                    <div className="pill-row compact">
                      {[
                        ['short', 'Petite'],
                        ['classic', 'Classic'],
                        ['long', 'Long Cascade'],
                        ['thick', 'Thick Ganache'],
                      ].map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          className={(design.dripPattern || 'classic') === val ? 'pill active' : 'pill'}
                          onClick={() => update('dripPattern', val)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </Field>
                  {design.drip !== 'rainbow' && (
                    <div className="color-section">
                      <div className="color-section-head">
                        <span>CUSTOM DRIP COLOUR</span>
                        {design.dripColor && (
                          <button type="button" className="mini-reset" onClick={() => update('dripColor', '')}>
                            <RotateCcw size={11} /> Preset colour
                          </button>
                        )}
                      </div>
                      <div className="swatch-grid">
                        {['#3d2117', '#fff5e4', '#e2bd5d', '#d8958b', '#e89ab2', '#b86d24', '#8c233f', '#83a871', '#1f2026', '#2563eb'].map((c) => (
                          <button
                            key={'drp-' + c}
                            type="button"
                            aria-label={'Drip ' + c}
                            className={design.dripColor === c ? 'swatch chosen' : 'swatch'}
                            style={{ background: c }}
                            onClick={() => update('dripColor', c)}
                          />
                        ))}
                      </div>
                      <div className="color-picker-row">
                        <input
                          type="color"
                          value={design.dripColor || '#3d2117'}
                          onChange={(e) => update('dripColor', e.target.value)}
                        />
                        <span>{design.dripColor ? design.dripColor.toUpperCase() : 'Using style preset'}</span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {active === 'Decorations' && (
            <>
              <p className="inspector-hint">
                Click any handcrafted decoration to place it, then select and drag it anywhere across the cake tiers.
              </p>
              <div className="deco-grid">
                {decorationTypes.map((type) => {
                  const meta = decoMeta[type] || { label: type, Icon: Flower2 };
                  const Icon = meta.Icon;
                  return (
                    <button key={type} onClick={() => add(type)}>
                      <span className="deco-mark">
                        <Icon size={21} />
                      </span>
                      <b>{meta.label}</b>
                      <small>+ Add · {money(deco[type])}</small>
                    </button>
                  );
                })}
              </div>
              {current && (
                <ObjectEditor
                  current={current}
                  edit={edit}
                  duplicate={() => {
                    const clone = {
                      ...copy(current),
                      id: crypto.randomUUID(),
                      position: [current.position[0] + 0.15, current.position[1], current.position[2]],
                    };
                    change((d) => ({ ...d, objects: [...d.objects, clone] }));
                    setSelected(clone.id);
                  }}
                  remove={() => {
                    change((d) => ({ ...d, objects: d.objects.filter((o) => o.id !== selected) }));
                    setSelected(null);
                  }}
                />
              )}
            </>
          )}

          {active === 'Text' && (() => {
            const ts = { ...defaultTextStyle, ...(design.textStyle || {}) };
            const off = Array.isArray(ts.offset) && ts.offset.length === 2 ? ts.offset : [0, ts.placement === 'front' ? 0 : 0.08];
            const patchText = (patch) =>
              change((d) => ({
                ...d,
                textStyle: { ...defaultTextStyle, ...(d.textStyle || {}), ...patch },
              }));
            const setPlacement = (placement) =>
              patchText({
                placement,
                offset: placement === 'front' ? [0, 0] : [0, 0.08],
                rotation: 0,
              });
            return (
              <>
                <p className="inspector-hint">
                  Tip: Click and drag the text directly on the 3D cake to reposition it, or fine-tune with the sliders below.
                </p>
                <Field label="Personalized cake message">
                  <textarea
                    rows={2}
                    maxLength={60}
                    value={design.message}
                    onChange={(e) => update('message', e.target.value)}
                    placeholder="Your special message (press Enter for new line)"
                  />
                </Field>

                <Field label="Text placement">
                  <div className="pill-row compact">
                    {[
                      ['top', 'Top Surface'],
                      ['front', 'Front Side'],
                      ['topper', 'Standing Topper'],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        className={ts.placement === val ? 'pill active' : 'pill'}
                        onClick={() => setPlacement(val)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </Field>

                {ts.placement === 'front' && design.tiers > 1 && (
                  <Field label="Front text layer">
                    <select
                      value={Math.min(ts.tier ?? 0, design.tiers - 1)}
                      onChange={(e) => patchText({ tier: +e.target.value })}
                    >
                      {tierNames.map((label, idx) => (
                        <option key={idx} value={idx}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}

                <Field label="Font style">
                  <div className="pill-row compact">
                    {[
                      ['script', 'Script'],
                      ['classic', 'Classic Serif'],
                      ['modern', 'Modern Sans'],
                      ['cursive', 'Handwritten'],
                    ].map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        className={ts.font === val ? 'pill active' : 'pill'}
                        onClick={() => patchText({ font: val })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </Field>

                <div className="color-section">
                  <div className="color-section-head">
                    <span>TEXT COLOUR</span>
                    {ts.color && (
                      <button type="button" className="mini-reset" onClick={() => patchText({ color: '' })}>
                        <RotateCcw size={11} /> Auto contrast
                      </button>
                    )}
                  </div>
                  <div className="swatch-grid">
                    {['#49352f', '#fff8ed', '#d4a644', '#d96b8a', '#9e1c30', '#1e325c', '#2d6a4f', '#1f2026'].map((c) => (
                      <button
                        key={'txt-' + c}
                        type="button"
                        aria-label={'Text color ' + c}
                        className={ts.color === c ? 'swatch chosen' : 'swatch'}
                        style={{ background: c }}
                        onClick={() => patchText({ color: c })}
                      />
                    ))}
                  </div>
                  <div className="color-picker-row">
                    <input
                      type="color"
                      value={ts.color || '#49352f'}
                      onChange={(e) => patchText({ color: e.target.value })}
                    />
                    <span>{ts.color ? ts.color.toUpperCase() : 'Auto contrast'}</span>
                  </div>
                </div>

                <div className="color-section">
                  <div className="color-section-head">
                    <span>MOVE & TRANSFORM TEXT</span>
                    <button
                      type="button"
                      className="mini-reset"
                      onClick={() =>
                        patchText({
                          offset: ts.placement === 'front' ? [0, 0] : [0, 0.08],
                          rotation: 0,
                          size: 1,
                        })
                      }
                    >
                      <RotateCcw size={11} /> Center
                    </button>
                  </div>

                  <Field label={`Text size ${Math.round(ts.size * 100)}%`}>
                    <input
                      type="range"
                      min="0.5"
                      max="1.75"
                      step="0.05"
                      value={ts.size}
                      onChange={(e) => patchText({ size: +e.target.value })}
                    />
                  </Field>

                  <Field label={ts.placement === 'front' ? 'Slide left ↔ right' : 'Move left ↔ right'}>
                    <input
                      type="range"
                      min={ts.placement === 'front' ? '-1' : '-0.6'}
                      max={ts.placement === 'front' ? '1' : '0.6'}
                      step="0.02"
                      value={off[0]}
                      onChange={(e) => patchText({ offset: [+e.target.value, off[1]] })}
                    />
                  </Field>

                  <Field label={ts.placement === 'front' ? 'Move down ↕ up' : 'Move back ↕ front'}>
                    <input
                      type="range"
                      min={ts.placement === 'front' ? '-0.2' : '-0.6'}
                      max={ts.placement === 'front' ? '0.2' : '0.6'}
                      step="0.02"
                      value={off[1]}
                      onChange={(e) => patchText({ offset: [off[0], +e.target.value] })}
                    />
                  </Field>

                  <Field label={`Rotation ${Math.round(ts.rotation)}°`}>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      step="5"
                      value={ts.rotation}
                      onChange={(e) => patchText({ rotation: +e.target.value })}
                    />
                  </Field>

                  {ts.placement !== 'topper' && (
                    <Field label="Text border">
                      <div className="pill-row compact">
                        <button
                          type="button"
                          className={!ts.outline ? 'pill active' : 'pill'}
                          onClick={() => patchText({ outline: false })}
                        >
                          Clean (No Shadow)
                        </button>
                        <button
                          type="button"
                          className={ts.outline === true ? 'pill active' : 'pill'}
                          onClick={() => patchText({ outline: true })}
                        >
                          Subtle Outline
                        </button>
                      </div>
                    </Field>
                  )}
                </div>
              </>
            );
          })()}

          {active === 'Layers' && (
            <>
              <p className="inspector-hint">Click any decoration to select, resize, rotate, or recolour it.</p>
              {design.objects.length === 0 ? (
                <p>No decorations yet.</p>
              ) : (
                design.objects.map((o, i) => (
                  <button
                    key={o.id}
                    className={selected === o.id ? 'layer-item active' : 'layer-item'}
                    onClick={() => {
                      setSelected(o.id);
                      setActive('Decorations');
                    }}
                  >
                    <Layers size={14} /> {i + 1}. {decoMeta[o.type]?.label || o.type}
                    <span className="layer-dot" style={{ background: o.color }} />
                  </button>
                ))
              )}
            </>
          )}

          {active === 'Order' && (
            <form className="studio-order" onSubmit={order}>
              <Field label="Select bakery to fulfill order">
                <select value={selectedShopSlug} onChange={(e) => setSelectedShopSlug(e.target.value)}>
                  {bakeries.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.shopName} · {b.city} (Base {money(b.customPricing?.round || 1800)})
                    </option>
                  ))}
                </select>
              </Field>
              {activeBakery && (
                <div className="order-bakery-summary">
                  <div>
                    <span>Cake price ({activeBakery.shopName})</span>
                    <b>{money(liveCakePrice)}</b>
                  </div>
                  <div>
                    <span>Delivery ({activeBakery.city})</span>
                    <b>{liveDeliveryFee ? money(liveDeliveryFee) : 'Free'}</b>
                  </div>
                  <div className="order-total-line">
                    <span>Total payable</span>
                    <b>{money(liveTotal)}</b>
                  </div>
                </div>
              )}
              {[
                ['name', 'Full name'],
                ['phone', 'Phone number'],
                ['address', 'Delivery address'],
                ['deliveryDate', 'Preferred delivery date'],
                ['notes', 'Order notes'],
              ].map(([key, label]) => (
                <Field key={key} label={label}>
                  {key === 'notes' ? (
                    <textarea value={customer[key]} onChange={(e) => setCustomer({ ...customer, [key]: e.target.value })} />
                  ) : (
                    <input
                      required
                      type={key === 'deliveryDate' ? 'date' : 'text'}
                      value={customer[key]}
                      onChange={(e) => setCustomer({ ...customer, [key]: e.target.value })}
                    />
                  )}
                </Field>
              ))}
              <button className="pro-primary" disabled={busy}>
                Order from {activeBakery?.shopName || 'Bakery'} · {money(liveTotal)}
              </button>
            </form>
          )}

          {active === 'Publish' && bakerSession && (
            <form className="studio-order" onSubmit={handlePublishToShop}>
              <p className="inspector-hint">
                Publish your current 3D cake creation directly to <b>{bakerSession.bakery.shopName}</b>’s live menu so customers can customize & order it.
              </p>
              <Field label="Cake Display Name">
                <input
                  required
                  value={publishForm.name}
                  onChange={(e) => setPublishForm({ ...publishForm, name: e.target.value })}
                  placeholder="e.g. Royal Gold Mehndi 3-Tier"
                />
              </Field>
              <Field label="Occasion Category">
                <select
                  value={publishForm.category}
                  onChange={(e) => setPublishForm({ ...publishForm, category: e.target.value })}
                >
                  {['Signature', ...BAKERY_SPECIALTIES].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <div className="order-bakery-summary">
                <div className="order-total-line">
                  <span>Auto-calculated shop price</span>
                  <b>{money(estimateForBakery(design, bakerSession.bakery))}</b>
                </div>
              </div>
              <button className="pro-primary" disabled={busy}>
                <Plus size={14} /> {busy ? 'Publishing...' : `Publish to ${bakerSession.bakery.shopName}`}
              </button>
              <Link to={`/shop/${bakerSession.bakery.slug}`} className="pro-outline" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>
                View My Live Shop →
              </Link>
            </form>
          )}

          <div className="inspector-footer">
            <button onClick={() => setActive('Order')} className="pro-primary">
              <ShoppingBag size={15} /> Review & order
            </button>
            {notice && <p role="status">{notice}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="pro-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function ObjectEditor({ current, edit, duplicate, remove }) {
  return (
    <div className="object-editor">
      <h3>Selected: {decoMeta[current.type]?.label || current.type}</h3>
      <Field label={`Scale ${Math.round(current.scale * 100)}%`}>
        <input
          type="range"
          min=".25"
          max="2.8"
          step=".05"
          value={current.scale}
          onChange={(e) => edit({ scale: +e.target.value })}
        />
      </Field>
      <Field label="Rotation">
        <input
          type="range"
          min="0"
          max="6.28"
          step=".05"
          value={current.rotation[1]}
          onChange={(e) => edit({ rotation: [0, +e.target.value, 0] })}
        />
      </Field>
      <Field label="Colour">
        <input type="color" value={current.color} onChange={(e) => edit({ color: e.target.value })} />
      </Field>
      <div className="pill-row">
        <button onClick={duplicate}>
          <Copy size={14} /> Duplicate
        </button>
        <button onClick={remove}>
          <Trash2 size={14} /> Delete
        </button>
      </div>
    </div>
  );
}

function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const login = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setToken(data.token);
      const r = await api.get('/admin/orders', { headers: { Authorization: `Bearer ${data.token}` } });
      setOrders(r.data.orders);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not sign in');
    }
  };

  const changeStatus = async (id, status) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      await api.patch(`/admin/orders/${id}`, { status }, { headers });
      const r = await api.get('/admin/orders', { headers });
      setOrders(r.data.orders);
    } catch {
      setError('Could not update order');
    }
  };

  return (
    <>
      <Header />
      <main className="admin-page">
        <div className="admin-heading">
          <div>
            <span className="overline">BAKERY OPERATIONS</span>
            <h1>Admin dashboard</h1>
          </div>
          {token && (
            <button
              className="pro-outline"
              onClick={() => {
                setToken('');
                setOrders([]);
              }}
            >
              <LogOut size={14} /> Sign out
            </button>
          )}
        </div>
        {!token ? (
          <form className="admin-login" onSubmit={login}>
            <h2>Welcome back</h2>
            <p>Sign in with the admin account configured in your backend.</p>
            <Field label="Email">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password">
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <button className="pro-primary">Sign in</button>
            {error && <p>{error}</p>}
          </form>
        ) : (
          <>
            <div className="admin-stats">
              {[
                ['Total orders', orders.length],
                ['Pending', orders.filter((o) => o.status === 'pending').length],
                ['Confirmed', orders.filter((o) => o.status === 'confirmed').length],
                ['Completed', orders.filter((o) => o.status === 'completed').length],
              ].map(([label, value]) => (
                <article key={label}>
                  <span>{label}</span>
                  <b>{value}</b>
                </article>
              ))}
            </div>
            <div className="admin-orders">
              <div className="feature-head">
                <h2>Order management</h2>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  {['all', 'pending', 'confirmed', 'preparing', 'completed', 'cancelled'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="admin-table">
                <div className="admin-row admin-row-head">
                  <span>Order</span>
                  <span>Customer</span>
                  <span>Price</span>
                  <span>Delivery</span>
                  <span>Status</span>
                </div>
                {orders
                  .filter((o) => filter === 'all' || o.status === filter)
                  .map((o) => (
                    <div className="admin-row" key={o._id}>
                      <span>
                        <b>{o.orderNumber}</b>
                        <small>
                          {o.design?.shape} · {o.design?.tiers} tier(s)
                        </small>
                      </span>
                      <span>
                        {o.customer?.name}
                        <small>{o.customer?.phone}</small>
                      </span>
                      <span>{money(o.price)}</span>
                      <span>{o.customer?.deliveryDate?.slice(0, 10)}</span>
                      <select value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)}>
                        {['pending', 'confirmed', 'preparing', 'completed', 'cancelled'].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ))}
              </div>
            </div>
            {error && <p>{error}</p>}
          </>
        )}
      </main>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/bakeries" element={<BakeriesDirectory Header={Header} TemplatePreviewArt={TemplatePreviewArt} />} />
        <Route path="/shop/:slug" element={<BakeryShop Header={Header} TemplatePreviewArt={TemplatePreviewArt} />} />
        <Route path="/sell" element={<BakerPortal Header={Header} TemplatePreviewArt={TemplatePreviewArt} />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/studio" element={<Studio />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </BrowserRouter>
  );
}
