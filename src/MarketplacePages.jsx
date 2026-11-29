import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Store,
  MapPin,
  Clock,
  Check,
  Copy,
  ExternalLink,
  Plus,
  Trash2,
  Settings,
  Package,
  Search,
  Phone,
  Star,
  Sparkles,
  ArrowRight,
  LogOut,
  Crown,
} from 'lucide-react';
import CakeScene from './CakeScene.jsx';
import { templates } from './templates.js';
import {
  BAKER_PACKAGES,
  BAKERY_SPECIALTIES,
  PAKISTAN_CITIES,
  SEED_BAKERIES,
  deletePublishedCake,
  estimateForBakery,
  fetchAllBakeries,
  fetchBakeryBySlug,
  getBakerSession,
  getShopMenuItems,
  loadBakerDashboard,
  loginBakeryShop,
  registerBakeryShop,
  setBakerSession,
  slugifyShop,
  updateBakerProfile,
  updateBakeryOrderStatus,
} from './shops.js';

const money = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

function ShopMonogram({ name, color }) {
  const letters = String(name || 'CS')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return (
    <span className="shop-monogram" style={{ background: color || '#8c6244' }}>
      {letters || 'CS'}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   REUSABLE BAKER PACKAGES SECTION (Landing + Seller Portal)
   ═══════════════════════════════════════════════════════════════ */
export function PackagesSection({ activePlanId = null, onSelectPlan = null, compact = false }) {
  const [billing, setBilling] = useState('monthly');

  return (
    <section id="packages" className={compact ? 'packages-section compact' : 'landing-section packages-section'}>
      <div className="section-center-head">
        <span className="overline">BAKER BUSINESS PACKAGES</span>
        <h2>Simple plans built to grow your bakery.</h2>
        <p>
          Start free with your own 3D cake storefront, or upgrade for unlimited signature cakes, homepage spotlighting, and 0% commission.
        </p>
        <div className="billing-toggle">
          <button
            type="button"
            className={billing === 'monthly' ? 'active' : ''}
            onClick={() => setBilling('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            className={billing === 'yearly' ? 'active' : ''}
            onClick={() => setBilling('yearly')}
          >
            Yearly <em>Save 20%</em>
          </button>
        </div>
      </div>

      <div className="packages-grid">
        {BAKER_PACKAGES.map((pkg) => {
          const price = billing === 'yearly' ? pkg.yearlyPrice : pkg.monthlyPrice;
          const isCurrent = activePlanId === pkg.id;
          return (
            <article
              key={pkg.id}
              className={`package-card${pkg.featured ? ' featured' : ''}${isCurrent ? ' current' : ''}`}
            >
              <div className="package-head">
                <span className="package-badge">{isCurrent ? 'CURRENT PLAN' : pkg.badge}</span>
                <h3>{pkg.name}</h3>
                <p>{pkg.tagline}</p>
              </div>

              <div className="package-price">
                {price === 0 ? (
                  <>
                    <b>Free</b>
                    <span>PKR 0 / forever</span>
                  </>
                ) : (
                  <>
                    <b>{money(price)}</b>
                    <span>/ month {billing === 'yearly' ? '(billed annually)' : ''}</span>
                  </>
                )}
              </div>

              <div className="package-commission">{pkg.commission}</div>

              <ul className="package-features">
                {pkg.features.map((feat) => (
                  <li key={feat}>
                    <Check size={14} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {onSelectPlan ? (
                <button
                  type="button"
                  disabled={isCurrent}
                  className={pkg.featured ? 'pro-primary btn-lg pkg-btn gold' : 'pro-primary btn-lg pkg-btn'}
                  onClick={() => onSelectPlan(pkg.id, billing)}
                >
                  {isCurrent ? 'Active Package' : `Switch to ${pkg.name}`}
                </button>
              ) : (
                <Link
                  to={`/sell?plan=${pkg.id}&billing=${billing}`}
                  className={pkg.featured ? 'pro-primary btn-lg pkg-btn gold' : 'pro-primary btn-lg pkg-btn'}
                >
                  {pkg.cta} <ArrowRight size={15} />
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   1. BAKERIES MARKETPLACE DIRECTORY (/bakeries)
   ═══════════════════════════════════════════════════════════════ */
export function BakeriesDirectory({ Header, TemplatePreviewArt }) {
  const [bakeries, setBakeries] = useState([]);
  const [city, setCity] = useState('All');
  const [specialty, setSpecialty] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetchAllBakeries().then(setBakeries);
  }, []);

  const cities = ['All', ...new Set([...PAKISTAN_CITIES, ...bakeries.map((b) => b.city).filter(Boolean)])];
  const filtered = bakeries.filter((b) => {
    if (city !== 'All' && String(b.city || '').toLowerCase() !== city.toLowerCase()) return false;
    if (specialty !== 'All' && !(b.specialties || []).includes(specialty)) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const hay = `${b.shopName} ${b.ownerName} ${b.city} ${b.tagline} ${(b.specialties || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <>
      <Header />
      <main className="marketplace-page">
        <section className="mp-hero">
          <div>
            <span className="overline">ARTISAN BAKERY MARKETPLACE</span>
            <h1>
              Discover local bakers,
              <br />
              <em>design your cake in 3D.</em>
            </h1>
            <p>
              Browse verified patisseries and home bakers across Pakistan. Visit any shop, customize your exact 3D cake with their live pricing, and order directly.
            </p>
          </div>
          <div className="mp-hero-cta">
            <span className="overline">ARE YOU A BAKER?</span>
            <h3>Open your own 3D Cake Shop</h3>
            <p>Get a branded storefront, 3D cake customizer, custom pricing & order dashboard — free to start.</p>
            <Link className="pro-primary" to="/sell">
              <Store size={15} /> Create Your Bakery Shop <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <section className="mp-filters">
          <div className="mp-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bakery name, city, Mehndi, Graduation, Nikah..."
            />
          </div>
          <div className="mp-filter-group">
            <span>CITY</span>
            <div className="pill-row compact">
              {cities.map((c) => (
                <button key={c} type="button" className={city === c ? 'pill active' : 'pill'} onClick={() => setCity(c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="mp-filter-group">
            <span>SPECIALTY</span>
            <div className="pill-row compact">
              {['All', ...BAKERY_SPECIALTIES].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={specialty === s ? 'pill active' : 'pill'}
                  onClick={() => setSpecialty(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mp-grid-wrap">
          <div className="mp-count">
            Showing <b>{filtered.length}</b> artisan {filtered.length === 1 ? 'bakery' : 'bakeries'}
          </div>
          {filtered.length === 0 ? (
            <div className="mp-empty">
              <h3>No bakeries match your filter yet.</h3>
              <p>Try clearing a filter, or launch your own bakery shop in this city!</p>
              <Link className="pro-primary" to="/sell">
                Open a Shop Here <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="bakery-grid">
              {filtered.map((b) => {
                const startPrice = Number(b.customPricing?.round) || 1800;
                const menuPreview = getShopMenuItems(b).slice(0, 1)[0];
                return (
                  <article className="bakery-card" key={b.slug} style={{ '--shop-accent': b.accentColor || '#8c6244' }}>
                    <div className="bakery-card-banner">
                      <ShopMonogram name={b.shopName} color={b.accentColor} />
                      <div className="bakery-card-badges">
                        {b.verified && (
                          <span className="verified-pill">
                            <Check size={11} /> Verified Baker
                          </span>
                        )}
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
                        <span>
                          <Clock size={12} /> {b.leadTimeDays || 2}d notice
                        </span>
                        <span>From {money(startPrice)}</span>
                      </div>
                      <p>{b.tagline}</p>

                      <div className="occasion-tags">
                        {(b.specialties || []).slice(0, 4).map((sp) => (
                          <span key={sp}>{sp}</span>
                        ))}
                      </div>

                      {menuPreview && TemplatePreviewArt && (
                        <div className="bakery-mini-strip">
                          <small>Signature: {menuPreview.name}</small>
                          <small>{(b.customCakes?.length || 0) + (b.featuredTemplates?.length || 4)} designs</small>
                        </div>
                      )}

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
          )}
        </section>
      </main>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   2. INDIVIDUAL BRANDED BAKER STOREFRONT (/shop/:slug)
   ═══════════════════════════════════════════════════════════════ */
export function BakeryShop({ Header, TemplatePreviewArt }) {
  const { slug } = useParams();
  const [bakery, setBakery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchBakeryBySlug(slug).then((b) => {
      setBakery(b);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="templates-page">
          <p>Loading bakery storefront...</p>
        </div>
      </>
    );
  }

  if (!bakery) {
    return (
      <>
        <Header />
        <div className="templates-page">
          <span className="overline">SHOP NOT FOUND</span>
          <h1>We couldn’t find this bakery.</h1>
          <p>Browse all active partner bakeries or launch your own 3D cake storefront.</p>
          <div className="hero-buttons">
            <Link className="pro-primary" to="/bakeries">
              Explore Bakeries <ArrowRight size={15} />
            </Link>
            <Link className="pro-outline" to="/sell">
              Open Your Shop
            </Link>
          </div>
        </div>
      </>
    );
  }

  const menuItems = getShopMenuItems(bakery);
  const showcaseItem = menuItems[0];
  const showcaseDesign = showcaseItem?.isCustom
    ? showcaseItem.design
    : showcaseItem
      ? {
          shape: showcaseItem.shape,
          tiers: showcaseItem.tiers,
          size: showcaseItem.size || '8 inch',
          flavour: showcaseItem.flavour || 'vanilla',
          icingColor: showcaseItem.icingColor,
          tierColors: showcaseItem.tierColors || [],
          topColor: showcaseItem.topColor || '',
          pipingColor: showcaseItem.pipingColor || '#fff8ed',
          frosting: showcaseItem.frosting,
          texture: showcaseItem.texture || 'smooth',
          piping: showcaseItem.piping || 'none',
          drip: showcaseItem.drip || 'none',
          message: showcaseItem.message || bakery.shopName,
          objects: showcaseItem.objects || [],
        }
      : templates[0];

  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Header />
      <main className="shop-page" style={{ '--shop-accent': bakery.accentColor || '#8c6244' }}>
        <section className="shop-hero">
          <div className="shop-hero-info">
            <div className="shop-id-row">
              <ShopMonogram name={bakery.shopName} color={bakery.accentColor} />
              <div>
                <span className="verified-pill">
                  <Check size={11} /> VERIFIED 3D PARTNER BAKERY
                </span>
                <h1>{bakery.shopName}</h1>
                <div className="bakery-meta">
                  <span>
                    <MapPin size={13} /> {bakery.city}
                  </span>
                  <span>
                    <Clock size={13} /> {bakery.leadTimeDays || 2} day(s) notice
                  </span>
                  <span>
                    <Star size={13} /> {Number(bakery.rating || 4.9).toFixed(1)} ({bakery.reviewCount || 0} reviews)
                  </span>
                </div>
              </div>
            </div>

            <p className="shop-tagline">{bakery.tagline}</p>
            {bakery.bio && <p className="shop-bio">{bakery.bio}</p>}

            <div className="occasion-tags">
              {(bakery.specialties || []).map((sp) => (
                <span key={sp}>{sp}</span>
              ))}
            </div>

            <div className="hero-buttons">
              <Link className="pro-primary btn-lg" to={`/studio?shop=${bakery.slug}`}>
                <Sparkles size={15} /> Design Custom 3D Cake <ArrowRight size={15} />
              </Link>
              <button type="button" className="pro-outline" onClick={copyLink}>
                <Copy size={14} /> {copied ? 'Shop link copied!' : 'Share shop link'}
              </button>
              {bakery.whatsapp && (
                <a
                  className="pro-outline"
                  href={`https://wa.me/${String(bakery.whatsapp).replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                    `Hi ${bakery.shopName}, I found your 3D Cake Shop and would like to inquire about a custom cake!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Phone size={14} /> WhatsApp Baker
                </a>
              )}
            </div>
          </div>

          <div className="shop-hero-stage">
            <div className="visual-frame pro-stage">
              <span className="stage-live-badge">
                <i className="pulse-dot" /> SIGNATURE 3D PREVIEW · DRAG TO ROTATE
              </span>
              <CakeScene design={showcaseDesign} selectedId={null} onSelect={() => {}} onMove={() => {}} />
            </div>
          </div>
        </section>

        {/* Transparent Baker Pricing Strip */}
        <section className="shop-pricing-strip">
          <div>
            <small>ROUND BASE</small>
            <b>{money(bakery.customPricing?.round || 1800)}</b>
          </div>
          <div>
            <small>SQUARE BASE</small>
            <b>{money(bakery.customPricing?.square || 2100)}</b>
          </div>
          <div>
            <small>HEART BASE</small>
            <b>{money(bakery.customPricing?.heart || 2300)}</b>
          </div>
          <div>
            <small>PER EXTRA TIER</small>
            <b>+{money(bakery.customPricing?.tierAdd ?? 900)}</b>
          </div>
          <div>
            <small>DELIVERY ({bakery.city.toUpperCase()})</small>
            <b>{bakery.deliveryFee ? money(bakery.deliveryFee) : 'Free Pickup'}</b>
          </div>
        </section>

        {/* Shop Menu */}
        <section className="landing-section featured pro-featured">
          <div className="feature-head">
            <div>
              <span className="overline">{bakery.shopName.toUpperCase()} MENU</span>
              <h2>Customize & order in 3D</h2>
            </div>
            <Link className="pro-primary" to={`/studio?shop=${bakery.slug}`}>
              Start from scratch in 3D <ArrowRight size={14} />
            </Link>
          </div>

          <div className="feature-grid pro-template-cards">
            {menuItems.map((item) => {
              const targetUrl = item.isCustom
                ? `/studio?shop=${bakery.slug}&custom=${encodeURIComponent(item.id)}`
                : `/studio?shop=${bakery.slug}&template=${encodeURIComponent(item.id)}`;
              const itemPrice = item.isCustom ? item.price || estimateForBakery(item.design, bakery) : estimateForBakery(item, bakery);
              return (
                <Link to={targetUrl} className="feature-template pro-tpl-card" key={item.id}>
                  <TemplatePreviewArt template={item} />
                  <div className="pro-tpl-body">
                    <div className="pro-tpl-meta">
                      <span>{item.isCustom ? 'BAKERY EXCLUSIVE' : `${item.tiers} Tier · ${item.shape}`}</span>
                      <b>{money(itemPrice)}</b>
                    </div>
                    <h3>{item.name}</h3>
                    <p>
                      {item.frosting} · {item.objects?.length || 0} 3D toppers · Baked by {bakery.shopName}
                    </p>
                    <span className="pro-tpl-link">
                      Customize & order <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   3. BAKER SELLER PORTAL & SHOP DASHBOARD (/sell)
   ═══════════════════════════════════════════════════════════════ */
export function BakerPortal({ Header, TemplatePreviewArt }) {
  const [params] = useSearchParams();
  const initialPlan = ['starter', 'pro', 'enterprise'].includes(params.get('plan')) ? params.get('plan') : 'pro';
  const initialBilling = params.get('billing') === 'yearly' ? 'yearly' : 'monthly';
  const [session, setSession] = useState(() => getBakerSession());
  const [authTab, setAuthTab] = useState('register');
  const [dashTab, setDashTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  // Register form state
  const [reg, setReg] = useState({
    shopName: '',
    ownerName: '',
    email: '',
    password: '',
    city: 'Lahore',
    whatsapp: '',
    tagline: 'Bespoke 3D celebration cakes handcrafted to order.',
    bio: '',
    accentColor: '#8c6244',
    specialties: ['Mehndi', 'Wedding', 'Birthday', 'Graduation'],
    deliveryFee: 350,
    leadTimeDays: 2,
    plan: initialPlan,
    billingCycle: initialBilling,
    roundPrice: 2000,
    squarePrice: 2300,
    heartPrice: 2500,
    tierAdd: 950,
  });

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Editable shop settings state (when logged in)
  const [profileForm, setProfileForm] = useState(null);

  useEffect(() => {
    if (!session) return;
    loadBakerDashboard(session).then(({ bakery, orders: list }) => {
      setSession((prev) => (prev ? { ...prev, bakery } : prev));
      setOrders(list);
      setProfileForm({
        shopName: bakery.shopName || '',
        ownerName: bakery.ownerName || '',
        city: bakery.city || 'Lahore',
        phone: bakery.phone || '',
        whatsapp: bakery.whatsapp || '',
        tagline: bakery.tagline || '',
        bio: bakery.bio || '',
        accentColor: bakery.accentColor || '#8c6244',
        specialties: bakery.specialties || [],
        deliveryFee: bakery.deliveryFee ?? 350,
        leadTimeDays: bakery.leadTimeDays ?? 2,
        customPricing: {
          round: bakery.customPricing?.round ?? 1800,
          square: bakery.customPricing?.square ?? 2100,
          heart: bakery.customPricing?.heart ?? 2300,
          tierAdd: bakery.customPricing?.tierAdd ?? 900,
        },
      });
    });
  }, [session?.bakery?.slug]);

  const toggleRegSpec = (sp) => {
    setReg((r) => ({
      ...r,
      specialties: r.specialties.includes(sp) ? r.specialties.filter((x) => x !== sp) : [...r.specialties, sp],
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const next = await registerBakeryShop({
        shopName: reg.shopName,
        ownerName: reg.ownerName,
        email: reg.email,
        password: reg.password,
        city: reg.city,
        whatsapp: reg.whatsapp,
        phone: reg.whatsapp,
        tagline: reg.tagline,
        bio: reg.bio,
        accentColor: reg.accentColor,
        specialties: reg.specialties,
        deliveryFee: Number(reg.deliveryFee),
        leadTimeDays: Number(reg.leadTimeDays),
        plan: reg.plan,
        billingCycle: reg.billingCycle,
        customPricing: {
          round: Number(reg.roundPrice),
          square: Number(reg.squarePrice),
          heart: Number(reg.heartPrice),
          tierAdd: Number(reg.tierAdd),
        },
      });
      setSession(next);
      setNotice(`Your shop "${next.bakery.shopName}" is live!`);
    } catch (err) {
      setError(err.message || 'Could not create bakery shop.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const next = await loginBakeryShop(loginEmail, loginPass);
      setSession(next);
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  const openDemoBaker = () => {
    const demo = SEED_BAKERIES[0];
    const demoSession = { token: 'local-demo-token', bakery: demo, mode: 'local' };
    setBakerSession(demoSession);
    setSession(demoSession);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm) return;
    setBusy(true);
    setNotice('');
    try {
      const updated = await updateBakerProfile(session, {
        ...profileForm,
        deliveryFee: Number(profileForm.deliveryFee) || 0,
        leadTimeDays: Number(profileForm.leadTimeDays) || 2,
        customPricing: {
          round: Number(profileForm.customPricing.round) || 1800,
          square: Number(profileForm.customPricing.square) || 2100,
          heart: Number(profileForm.customPricing.heart) || 2300,
          tierAdd: Number(profileForm.customPricing.tierAdd) >= 0 ? Number(profileForm.customPricing.tierAdd) : 900,
        },
      });
      setSession((s) => ({ ...s, bakery: updated }));
      setNotice('Shop settings & custom prices saved!');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    await updateBakeryOrderStatus(session, orderId, status);
    setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
  };

  const handleDeleteCake = async (cakeId) => {
    const updated = await deletePublishedCake(session, cakeId);
    setSession((s) => ({ ...s, bakery: updated }));
  };

  const signOut = () => {
    setBakerSession(null);
    setSession(null);
    setOrders([]);
    setNotice('');
  };

  // NOT LOGGED IN: Business Onboarding + Register / Login
  if (!session) {
    const previewSlug = slugifyShop(reg.shopName) || 'your-bakery-name';
    return (
      <>
        <Header />
        <main className="sell-page">
          <div className="sell-grid">
            <div className="sell-pitch">
              <span className="overline">FOR BAKERIES & HOME CHEFS</span>
              <h1>
                Launch your own
                <br />
                <em>3D Cake Shop.</em>
              </h1>
              <p>
                Give your customers an interactive 3D studio to design Mehndi, Nikah, Wedding, Graduation & Birthday cakes — priced automatically with your own rates and delivered straight to your dashboard & WhatsApp.
              </p>

              <div className="sell-perks">
                {[
                  ['Your Own Branded Storefront', 'Share a dedicated link like /shop/your-bakery on Instagram & WhatsApp bio.'],
                  ['Interactive 3D Customizer Included', 'Customers choose tiers, layer & top colours, 12 drips, 18 toppings & moveable text.'],
                  ['100% Custom Pricing Control', 'Set your own round, square, heart, per-tier, and city delivery prices anytime.'],
                  ['Publish Signature 3D Cakes', 'Sculpt your bestseller cakes in 3D Studio and publish them directly to your shop menu.'],
                ].map(([h, t]) => (
                  <div className="sell-perk" key={h}>
                    <span className="perk-check">
                      <Check size={13} />
                    </span>
                    <div>
                      <b>{h}</b>
                      <small>{t}</small>
                    </div>
                  </div>
                ))}
              </div>

              <button type="button" className="pro-outline demo-baker-btn" onClick={openDemoBaker}>
                <Sparkles size={15} /> Preview Demo Baker Dashboard (Atelier Gulberg)
              </button>
            </div>

            <div className="sell-auth-card">
              <div className="sell-auth-tabs">
                <button
                  type="button"
                  className={authTab === 'register' ? 'active' : ''}
                  onClick={() => {
                    setAuthTab('register');
                    setError('');
                  }}
                >
                  Open a New Shop
                </button>
                <button
                  type="button"
                  className={authTab === 'login' ? 'active' : ''}
                  onClick={() => {
                    setAuthTab('login');
                    setError('');
                  }}
                >
                  Baker Sign In
                </button>
              </div>

              {authTab === 'register' ? (
                <form className="sell-form" onSubmit={handleRegister}>
                  <div className="sell-form-row">
                    <label className="pro-field">
                      <span>Bakery / Shop Name *</span>
                      <input
                        required
                        value={reg.shopName}
                        onChange={(e) => setReg({ ...reg, shopName: e.target.value })}
                        placeholder="e.g. Velvet Rose Patisserie"
                      />
                    </label>
                    <label className="pro-field">
                      <span>Chef / Owner Name *</span>
                      <input
                        required
                        value={reg.ownerName}
                        onChange={(e) => setReg({ ...reg, ownerName: e.target.value })}
                        placeholder="e.g. Chef Areeba"
                      />
                    </label>
                  </div>
                  <div className="slug-preview">
                    Your live shop link: <b>{window.location.origin}/shop/{previewSlug}</b>
                  </div>

                  <div className="sell-form-row">
                    <label className="pro-field">
                      <span>Business Email *</span>
                      <input
                        type="email"
                        required
                        value={reg.email}
                        onChange={(e) => setReg({ ...reg, email: e.target.value })}
                        placeholder="orders@yourbakery.com"
                      />
                    </label>
                    <label className="pro-field">
                      <span>Password (6+ chars) *</span>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={reg.password}
                        onChange={(e) => setReg({ ...reg, password: e.target.value })}
                      />
                    </label>
                  </div>

                  <div className="sell-form-row">
                    <label className="pro-field">
                      <span>City *</span>
                      <select value={reg.city} onChange={(e) => setReg({ ...reg, city: e.target.value })}>
                        {PAKISTAN_CITIES.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="pro-field">
                      <span>WhatsApp Number (for orders)</span>
                      <input
                        value={reg.whatsapp}
                        onChange={(e) => setReg({ ...reg, whatsapp: e.target.value })}
                        placeholder="923001234567"
                      />
                    </label>
                  </div>

                  <label className="pro-field">
                    <span>Shop Tagline</span>
                    <input
                      value={reg.tagline}
                      onChange={(e) => setReg({ ...reg, tagline: e.target.value })}
                      placeholder="Short catchy line for your storefront"
                    />
                  </label>

                  <div className="sell-form-row three-col">
                    <label className="pro-field">
                      <span>Round Base (PKR)</span>
                      <input
                        type="number"
                        min={500}
                        value={reg.roundPrice}
                        onChange={(e) => setReg({ ...reg, roundPrice: e.target.value })}
                      />
                    </label>
                    <label className="pro-field">
                      <span>Extra Tier (PKR)</span>
                      <input
                        type="number"
                        min={0}
                        value={reg.tierAdd}
                        onChange={(e) => setReg({ ...reg, tierAdd: e.target.value })}
                      />
                    </label>
                    <label className="pro-field">
                      <span>Delivery (PKR)</span>
                      <input
                        type="number"
                        min={0}
                        value={reg.deliveryFee}
                        onChange={(e) => setReg({ ...reg, deliveryFee: e.target.value })}
                      />
                    </label>
                  </div>

                  <div className="pro-field">
                    <span>Specialties</span>
                    <div className="pill-row compact">
                      {BAKERY_SPECIALTIES.map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          className={reg.specialties.includes(sp) ? 'pill active' : 'pill'}
                          onClick={() => toggleRegSpec(sp)}
                        >
                          {sp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pro-field">
                    <span>Choose Your Package</span>
                    <div className="reg-plan-grid">
                      {BAKER_PACKAGES.map((pkg) => (
                        <button
                          key={pkg.id}
                          type="button"
                          className={reg.plan === pkg.id ? 'reg-plan-opt active' : 'reg-plan-opt'}
                          onClick={() => setReg({ ...reg, plan: pkg.id })}
                        >
                          <b>{pkg.name}</b>
                          <small>
                            {pkg.monthlyPrice === 0 ? 'Free' : `${money(pkg.monthlyPrice)}/mo`}
                          </small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="color-picker-row">
                    <input
                      type="color"
                      value={reg.accentColor}
                      onChange={(e) => setReg({ ...reg, accentColor: e.target.value })}
                    />
                    <span>Brand storefront colour</span>
                  </div>

                  {error && <p className="form-error">{error}</p>}
                  <button className="pro-primary btn-lg" disabled={busy}>
                    <Store size={15} /> {busy ? 'Creating your shop...' : 'Launch My Bakery Shop'}
                  </button>
                </form>
              ) : (
                <form className="sell-form" onSubmit={handleLogin}>
                  <p className="inspector-hint">Sign in to manage your bakery’s incoming 3D cake orders, pricing, and published menu.</p>
                  <label className="pro-field">
                    <span>Business Email</span>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="orders@yourbakery.com"
                    />
                  </label>
                  <label className="pro-field">
                    <span>Password</span>
                    <input
                      type="password"
                      required
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                    />
                  </label>
                  {error && <p className="form-error">{error}</p>}
                  <button className="pro-primary btn-lg" disabled={busy}>
                    {busy ? 'Signing in...' : 'Sign In to My Shop'}
                  </button>
                </form>
              )}
            </div>
          </div>
          <PackagesSection
            activePlanId={reg.plan}
            onSelectPlan={(planId, billingCycle) => {
              setReg((r) => ({ ...r, plan: planId, billingCycle }));
              setAuthTab('register');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            compact
          />
        </main>
      </>
    );
  }

  // LOGGED IN: BAKER SELLER DASHBOARD
  const bakery = session.bakery;
  const activePlan = BAKER_PACKAGES.find((p) => p.id === (bakery.plan || 'pro')) || BAKER_PACKAGES[1];
  const shopUrl = `${window.location.origin}/shop/${bakery.slug}`;
  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.price || 0), 0);

  const handlePlanSwitch = async (planId, billingCycle) => {
    setBusy(true);
    try {
      const updated = await updateBakerProfile(session, { plan: planId, billingCycle });
      setSession((s) => ({ ...s, bakery: updated }));
      const chosen = BAKER_PACKAGES.find((p) => p.id === planId);
      setNotice(`Switched your shop package to ${chosen?.name || planId} (${billingCycle})!`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Header />
      <main className="admin-page baker-dash">
        <div className="dash-top-card" style={{ '--shop-accent': bakery.accentColor || '#8c6244' }}>
          <div className="shop-id-row">
            <ShopMonogram name={bakery.shopName} color={bakery.accentColor} />
            <div>
              <span className="overline">
                BAKER SELLER DASHBOARD · {bakery.city} · PLAN: {activePlan.name.toUpperCase()}
              </span>
              <h1>{bakery.shopName}</h1>
              <div className="share-link-bar">
                <span>{shopUrl}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shopUrl);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }}
                >
                  <Copy size={12} /> {copied ? 'Copied!' : 'Copy link'}
                </button>
              </div>
            </div>
          </div>
          <div className="dash-top-actions">
            <Link className="pro-primary" to={`/studio?shop=${bakery.slug}&publish=1`}>
              <Plus size={15} /> Create & Publish 3D Cake
            </Link>
            <Link className="pro-outline" to={`/shop/${bakery.slug}`}>
              <ExternalLink size={14} /> View Live Shop
            </Link>
            <button type="button" className="pro-outline" onClick={signOut}>
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>

        {notice && <div className="dash-notice">{notice}</div>}

        <div className="admin-stats">
          {[
            ['Total Orders', orders.length],
            ['Pending Orders', orders.filter((o) => o.status === 'pending').length],
            ['Shop Revenue', money(revenue)],
            ['Published 3D Cakes', bakery.customCakes?.length || 0],
          ].map(([label, val]) => (
            <article key={label}>
              <span>{label}</span>
              <b>{val}</b>
            </article>
          ))}
        </div>

        <div className="dash-tabs">
          <button type="button" className={dashTab === 'orders' ? 'active' : ''} onClick={() => setDashTab('orders')}>
            <Package size={15} /> Incoming Orders ({orders.length})
          </button>
          <button type="button" className={dashTab === 'menu' ? 'active' : ''} onClick={() => setDashTab('menu')}>
            <Sparkles size={15} /> Published 3D Cakes ({bakery.customCakes?.length || 0})
          </button>
          <button type="button" className={dashTab === 'settings' ? 'active' : ''} onClick={() => setDashTab('settings')}>
            <Settings size={15} /> Shop Settings & Pricing
          </button>
          <button type="button" className={dashTab === 'plan' ? 'active' : ''} onClick={() => setDashTab('plan')}>
            <Crown size={15} /> Packages ({activePlan.name})
          </button>
        </div>

        {dashTab === 'orders' && (
          <div className="admin-orders">
            <div className="feature-head">
              <h2>Customer 3D Cake Orders</h2>
              <select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}>
                {['all', 'pending', 'confirmed', 'preparing', 'completed', 'cancelled'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            {orders.length === 0 ? (
              <div className="mp-empty">
                <h3>No orders received yet.</h3>
                <p>Share your shop link ({shopUrl}) or place a test order from your 3D storefront to see it appear here instantly!</p>
                <Link className="pro-primary" to={`/studio?shop=${bakery.slug}`}>
                  Test Ordering from My Shop <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="admin-table">
                <div className="admin-row admin-row-head">
                  <span>Order & 3D Cake Spec</span>
                  <span>Customer</span>
                  <span>Total</span>
                  <span>Delivery</span>
                  <span>Status</span>
                </div>
                {orders
                  .filter((o) => orderFilter === 'all' || o.status === orderFilter)
                  .map((o) => (
                    <div className="admin-row" key={o._id}>
                      <span>
                        <b>{o.orderNumber}</b>
                        <small>
                          {o.design?.shape} · {o.design?.tiers}T · {o.design?.flavour} · {o.design?.frosting}
                          {o.design?.drip && o.design.drip !== 'none' ? ` · ${o.design.drip} drip` : ''}
                        </small>
                        {o.design?.message && <small>Text: “{o.design.message}”</small>}
                      </span>
                      <span>
                        <b>{o.customer?.name}</b>
                        <small>{o.customer?.phone}</small>
                        <small>{o.customer?.address}</small>
                      </span>
                      <span>
                        <b>{money(o.price)}</b>
                      </span>
                      <span>{String(o.customer?.deliveryDate || '').slice(0, 10)}</span>
                      <select value={o.status || 'pending'} onChange={(e) => handleOrderStatus(o._id, e.target.value)}>
                        {['pending', 'confirmed', 'preparing', 'completed', 'cancelled'].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {dashTab === 'menu' && (
          <div className="admin-orders">
            <div className="feature-head">
              <h2>Your Custom 3D Cake Menu</h2>
              <Link className="pro-primary" to={`/studio?shop=${bakery.slug}&publish=1`}>
                <Plus size={14} /> Sculpt & Publish New 3D Cake
              </Link>
            </div>
            {!(bakery.customCakes?.length) ? (
              <div className="mp-empty">
                <h3>Publish your own signature 3D cakes!</h3>
                <p>Open the 3D Studio, design your bakery’s signature Mehndi, Wedding, or Birthday cake, and click “Publish to My Shop”.</p>
                <Link className="pro-primary" to={`/studio?shop=${bakery.slug}&publish=1`}>
                  Open 3D Studio to Publish <ArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="feature-grid pro-template-cards">
                {bakery.customCakes.map((c) => {
                  const preview = {
                    ...c,
                    shape: c.design?.shape || 'round',
                    tiers: c.design?.tiers || 2,
                    icingColor: c.design?.icingColor || '#f1d7d0',
                    tierColors: c.design?.tierColors || [],
                    topColor: c.design?.topColor || '',
                  };
                  return (
                    <div className="feature-template pro-tpl-card" key={c.id}>
                      {TemplatePreviewArt && <TemplatePreviewArt template={preview} />}
                      <div className="pro-tpl-body">
                        <div className="pro-tpl-meta">
                          <span>{c.category}</span>
                          <b>{money(c.price || estimateForBakery(c.design, bakery))}</b>
                        </div>
                        <h3>{c.name}</h3>
                        <div className="pill-row">
                          <Link className="pro-outline" to={`/studio?shop=${bakery.slug}&custom=${c.id}`}>
                            Open in 3D
                          </Link>
                          <button type="button" className="pro-outline" onClick={() => handleDeleteCake(c.id)}>
                            <Trash2 size={13} /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {dashTab === 'settings' && profileForm && (
          <form className="admin-orders sell-form" onSubmit={handleSaveProfile}>
            <h2>Shop Profile & Custom Pricing</h2>
            <div className="sell-form-row">
              <label className="pro-field">
                <span>Shop Name</span>
                <input
                  required
                  value={profileForm.shopName}
                  onChange={(e) => setProfileForm({ ...profileForm, shopName: e.target.value })}
                />
              </label>
              <label className="pro-field">
                <span>Owner / Chef Name</span>
                <input
                  required
                  value={profileForm.ownerName}
                  onChange={(e) => setProfileForm({ ...profileForm, ownerName: e.target.value })}
                />
              </label>
            </div>
            <div className="sell-form-row">
              <label className="pro-field">
                <span>City</span>
                <select value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}>
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="pro-field">
                <span>WhatsApp Number</span>
                <input
                  value={profileForm.whatsapp}
                  onChange={(e) => setProfileForm({ ...profileForm, whatsapp: e.target.value })}
                />
              </label>
            </div>
            <label className="pro-field">
              <span>Storefront Tagline</span>
              <input
                value={profileForm.tagline}
                onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
              />
            </label>
            <label className="pro-field">
              <span>About Your Bakery</span>
              <textarea
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              />
            </label>

            <h3 style={{ fontFamily: 'Playfair Display, serif', margin: '10px 0 4px' }}>Your Custom Cake Pricing (PKR)</h3>
            <div className="sell-form-row four-col">
              <label className="pro-field">
                <span>Round Base</span>
                <input
                  type="number"
                  min={500}
                  value={profileForm.customPricing.round}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      customPricing: { ...profileForm.customPricing, round: +e.target.value },
                    })
                  }
                />
              </label>
              <label className="pro-field">
                <span>Square Base</span>
                <input
                  type="number"
                  min={500}
                  value={profileForm.customPricing.square}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      customPricing: { ...profileForm.customPricing, square: +e.target.value },
                    })
                  }
                />
              </label>
              <label className="pro-field">
                <span>Heart Base</span>
                <input
                  type="number"
                  min={500}
                  value={profileForm.customPricing.heart}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      customPricing: { ...profileForm.customPricing, heart: +e.target.value },
                    })
                  }
                />
              </label>
              <label className="pro-field">
                <span>Per Extra Tier</span>
                <input
                  type="number"
                  min={0}
                  value={profileForm.customPricing.tierAdd}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      customPricing: { ...profileForm.customPricing, tierAdd: +e.target.value },
                    })
                  }
                />
              </label>
            </div>

            <div className="sell-form-row">
              <label className="pro-field">
                <span>Delivery Fee (PKR)</span>
                <input
                  type="number"
                  min={0}
                  value={profileForm.deliveryFee}
                  onChange={(e) => setProfileForm({ ...profileForm, deliveryFee: +e.target.value })}
                />
              </label>
              <label className="pro-field">
                <span>Lead Time (Days Notice)</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={profileForm.leadTimeDays}
                  onChange={(e) => setProfileForm({ ...profileForm, leadTimeDays: +e.target.value })}
                />
              </label>
            </div>

            <div className="color-picker-row">
              <input
                type="color"
                value={profileForm.accentColor}
                onChange={(e) => setProfileForm({ ...profileForm, accentColor: e.target.value })}
              />
              <span>Storefront brand colour</span>
            </div>

            <button className="pro-primary btn-lg" disabled={busy}>
              {busy ? 'Saving...' : 'Save Shop Settings & Pricing'}
            </button>
          </form>
        )}

        {dashTab === 'plan' && (
          <div className="admin-orders">
            <PackagesSection
              activePlanId={bakery.plan || 'pro'}
              onSelectPlan={handlePlanSwitch}
              compact
            />
          </div>
        )}
      </main>
    </>
  );
}
