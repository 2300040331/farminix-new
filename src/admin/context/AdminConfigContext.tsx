import { footerPolicyLinks } from '../../data/policies';
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type {
  AdminSiteConfig,
  ThemeTokens,
  TopOfferBarConfig,
  HeaderConfig,
  NavItemConfig,
  HeroConfig,
  QueriesPageConfig,
  ReachOutPageConfig,
  BrandMarqueeConfig,
  FeatureStripConfig,
  CategorySectionConfig,
  PopularProductsConfig,
  SocialBlogConfig,
  EpicDealsConfig,
  FutureArrivalsConfig,
  BottomFeatureStripConfig,
  FooterConfig,
  IntroVideoConfig,
  OffersPageConfig,
  FeaturedOfferConfig,
  SectionOrderItem,
  StorePageVisibility,
  MediaItem,
  ShopNowPageConfig,
  ManufacturerConfig,
  AboutPageConfig,
  CartConfig,
  CheckoutPaymentConfig,
  CareersPageConfig,
} from '../types';
import type { Product, Category, Order, User } from '../../types';
import {
  defaultSiteConfig,
  defaultThemeTokens,
  defaultManufacturerConfig,
  defaultAboutPageConfig,
  defaultCartConfig,
  defaultCheckoutPaymentConfig,
  defaultCareersPageConfig,
  defaultIntroVideoConfig,
  defaultSocialBlogConfig,
} from '../defaultConfig';

interface AdminContextType {
  config: AdminSiteConfig; // Represents draft config in editor
  publishedConfig: AdminSiteConfig; // Represents published config on store
  hasChanges: boolean;
  isAdminLoggedIn: boolean;
  adminLogin: (email: string, pass: string) => Promise<boolean>;
  isSaving: boolean;
  saveError: string;
  saveSuccess: boolean;
  connectionStatus: 'connected' | 'reconnecting';
  adminLogout: () => void;
  publishConfig: () => Promise<boolean>;
  discardDraft: () => void;
  updateTheme: (tokens: Partial<ThemeTokens>) => void;
  updateSectionOrder: (newOrder: SectionOrderItem[]) => void;
  updatePageVisibility: (visibility: StorePageVisibility) => void;
  toggleSection: (id: string, enabled: boolean) => void;
  updateTopOfferBar: (cfg: Partial<TopOfferBarConfig>) => void;
  updateHeader: (cfg: Partial<HeaderConfig>) => void;
  updateNavItems: (items: NavItemConfig[]) => void;
  updateHero: (cfg: Partial<HeroConfig>) => void;
  updateQueriesPage: (cfg: QueriesPageConfig) => void;
  updateReachOutPage: (cfg: ReachOutPageConfig) => void;
  updateBrandMarquee: (cfg: Partial<BrandMarqueeConfig>) => void;
  updateFeatureStrip: (cfg: Partial<FeatureStripConfig>) => void;
  updateCategorySection: (cfg: Partial<CategorySectionConfig>) => void;
  updateCategories: (cats: Category[]) => void;
  updatePopularProducts: (cfg: Partial<PopularProductsConfig>) => void;
  updateSocialBlog: (cfg: Partial<SocialBlogConfig>) => void;
  updateEpicDeals: (cfg: Partial<EpicDealsConfig>) => void;
  updateFeaturedOffer: (cfg: Partial<FeaturedOfferConfig>) => void;
  updateFutureArrivals: (cfg: Partial<FutureArrivalsConfig>) => void;
  updateBottomFeatureStrip: (cfg: Partial<BottomFeatureStripConfig>) => void;
  updateFooter: (cfg: Partial<FooterConfig>) => void;
  updateIntroVideo: (cfg: Partial<IntroVideoConfig>) => void;
  updateOffersPage: (cfg: Partial<OffersPageConfig>) => void;
  updateShopNowConfig: (cfg: Partial<ShopNowPageConfig>) => void;
  updateManufacturer: (cfg: Partial<ManufacturerConfig>) => void;
  updateAboutPage: (cfg: Partial<AboutPageConfig>) => void;
  updateCareersPage: (cfg: Partial<CareersPageConfig>) => void;
  updateCartConfig: (cfg: Partial<CartConfig>) => void;
  updateCheckoutPayment: (cfg: Partial<CheckoutPaymentConfig>) => void;
  updateProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  editProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateOrders: (orders: Order[]) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  deleteOrder: (orderId: string) => void;
  updateUsers: (users: User[]) => void;
  addMedia: (item: MediaItem) => void;
  deleteMedia: (id: string) => void;
  resetToDefaults: () => void;
}

const DRAFT_KEY = 'farminix_admin_draft_config_v5';
const PUBLISHED_KEY = 'farminix_admin_published_config_v5';
const AUTH_KEY = 'farminix_admin_auth_v5';

const sanitizeManufacturer = (raw: any): ManufacturerConfig => {
  const merged = { ...defaultManufacturerConfig, ...(raw || {}) };
  return {
    ...merged,
    manufacturedBy: { ...defaultManufacturerConfig.manufacturedBy, ...raw?.manufacturedBy },
    marketedBy: { ...defaultManufacturerConfig.marketedBy, ...raw?.marketedBy },
  };
};

const sanitizePaymentConfig = (raw: any): CheckoutPaymentConfig => {
  const merged = { ...defaultCheckoutPaymentConfig, ...(raw || {}) };
  if (merged.razorpayKeyId === 'rzp_test_TkIMPriA788lqz') {
    merged.razorpayKeyId = (import.meta as any).env?.VITE_RAZORPAY_KEY_ID || '';
  }
  if (merged.razorpayKeySecret === 'eC5FdAw7dBccrFg0J7qaoO3e') {
    merged.razorpayKeySecret = '';
  }
  return merged;
};

const sanitizeAboutPage = (raw: any): AboutPageConfig => {
  // Admin content is authoritative. Heuristic cleanup here used to replace
  // legitimate edits with defaults every time the published config loaded.
  return { ...defaultAboutPageConfig, ...(raw || {}) };
};

const sanitizeProducts = (products: any[]): Product[] => {
  if (!Array.isArray(products)) {
    return removePlaceholderImages(defaultSiteConfig.products);
  }
  return products.map((prod) => {
    const cleanProd = { ...prod };
    if (cleanProd.stockCount != null) {
      cleanProd.stockCount = Math.max(0, Math.floor(Number(cleanProd.stockCount) || 0));
      cleanProd.inStock = cleanProd.stockCount > 0;
    }
    delete cleanProd.rating;
    delete cleanProd.reviewsCount;
    cleanProd.reviewsList = (cleanProd.reviewsList || []).filter((review: any) => review.source === 'admin');
    if (cleanProd.discountPercentage !== undefined) {
      cleanProd.discountPercentage = Number(cleanProd.discountPercentage);
    } else if (cleanProd.oldPrice && cleanProd.price && cleanProd.oldPrice > cleanProd.price) {
      cleanProd.discountPercentage = Math.round(((cleanProd.oldPrice - cleanProd.price) / cleanProd.oldPrice) * 100);
    }

    return cleanProd;
  });
};

const normalizeCatalogConfig = (config: AdminSiteConfig, source: Partial<AdminSiteConfig>): AdminSiteConfig => {
  const sourceVersion = source.productCatalogVersion || 0;
  const mergeVisibilityAndSections = (value: AdminSiteConfig): AdminSiteConfig => {
    const saved = (Array.isArray(value.sectionOrder) ? value.sectionOrder : []).slice().sort((a, b) => a.order - b.order);
    // Older published configs kept the reels section disabled from its original rollout.
    // Restore it once, then let the normal section visibility control stay authoritative.
    const restoreSocialBlog = (source.homepageSectionsVersion || 0) < 1;
    let migratedSections = restoreSocialBlog
      ? saved.map((section) => section.id === 'socialBlog' ? { ...section, enabled: true } : section)
      : saved;
    const addAfter = (id: string, anchorId: string) => {
      if (migratedSections.some((section) => section.id === id)) return;
      const fallback = defaultSiteConfig.sectionOrder.find((section) => section.id === id);
      if (!fallback) return;
      const anchorIndex = migratedSections.findIndex((section) => section.id === anchorId);
      migratedSections.splice(anchorIndex >= 0 ? anchorIndex + 1 : migratedSections.length, 0, { ...fallback, enabled: true });
    };
    if ((source.homepageSectionsVersion || 0) < 1 && !migratedSections.some((section) => section.id === 'socialBlog')) addAfter('socialBlog', 'popularProducts');
    if ((source.homepageSectionsVersion || 0) < 2) addAfter('featuredOffer', 'hero');
    if ((source.homepageSectionsVersion || 0) < 3) addAfter('riceReviews', 'socialBlog');
    const ids = new Set(migratedSections.map((section) => section.id));
    const nextOrder = (source.homepageSectionsVersion || 0) < 3
      ? migratedSections.length + 1
      : migratedSections.length ? Math.max(...migratedSections.map((section) => section.order || 0)) + 1 : 1;
    const removeOldSampleReviews = (source.homepageSectionsVersion || 0) < 4;
    const seedDefaultSocialReel = (source.homepageSectionsVersion || 0) < 5;
    const realRiceReviews = defaultSiteConfig.products.find((product) => product.id === 'r1')?.reviewsList || [];
    const currentSocialEntries = Array.isArray(value.socialBlog?.entries) ? value.socialBlog.entries : [];
    const migratedSocialBlog = {
      ...defaultSocialBlogConfig,
      ...(value.socialBlog || {}),
      enabled: restoreSocialBlog ? true : (value.socialBlog?.enabled ?? defaultSocialBlogConfig.enabled),
      entries: seedDefaultSocialReel && currentSocialEntries.length === 0 ? defaultSocialBlogConfig.entries : currentSocialEntries,
    };
    return {
      ...value,
      homepageSectionsVersion: 5,
      socialBlog: migratedSocialBlog,
      featuredOffer: { ...defaultSiteConfig.featuredOffer, ...(value.featuredOffer || {}) },
      products: removeOldSampleReviews ? (value.products || []).map((product) => {
        if (product.id !== 'r1') return product;
        const existingReviews = (product.reviewsList || []).filter((review) => !(review as any).isSample);
        const reviewById = new Map([...realRiceReviews, ...existingReviews].map((review) => [review.id, review]));
        return { ...product, reviewsList: Array.from(reviewById.values()) };
      }) : value.products,
      pageVisibility: { ...defaultSiteConfig.pageVisibility, ...(value.pageVisibility || {}) },
      sectionOrder: [...migratedSections.map((section, index) => ({ ...section, order: (source.homepageSectionsVersion || 0) < 3 ? index + 1 : section.order })), ...defaultSiteConfig.sectionOrder.filter((section) => !ids.has(section.id)).map((section, index) => ({ ...section, order: nextOrder + index }))],
    };
  };
  if (sourceVersion >= 4) return mergeVisibilityAndSections(config);
  const existingCategoryIds = new Set((config.categories || []).map((category) => category.id));
  const defaultProducts = new Map(defaultSiteConfig.products.map((product) => [product.id, removePlaceholderImages(product)]));
  const productsWithRestoredContent = (config.products || []).map((product) => {
    const saved = product;
    const fallback = defaultProducts.get(product.id);
    if (!fallback) return saved;
    const mergeList = <T,>(current: T[] | undefined, original: T[] | undefined, key?: keyof T): T[] => {
      const merged = [...(current || [])];
      for (const item of original || []) {
        const itemKey = key ? item[key] : item;
        if (!merged.some((existing) => (key ? existing[key] : existing) === itemKey)) merged.push(item);
      }
      return merged;
    };
    const hasShortDescription = (saved.description || '').length < (fallback.description || '').length * 0.75;
    return {
      ...fallback,
      ...saved,
      description: hasShortDescription ? fallback.description : saved.description,
      image: saved.image || fallback.image,
      galleryImages: mergeList(saved.galleryImages, fallback.galleryImages),
      weight: saved.weight || fallback.weight,
      weightOptions: mergeList(saved.weightOptions, fallback.weightOptions),
      price: saved.price > 0 ? saved.price : fallback.price,
      oldPrice: saved.oldPrice > 0 ? saved.oldPrice : fallback.oldPrice,
      brand: saved.brand || fallback.brand,
      deliveryTime: saved.deliveryTime || fallback.deliveryTime,
      badges: mergeList(saved.badges, fallback.badges),
      ingredients: mergeList(saved.ingredients, fallback.ingredients),
      highlights: mergeList(saved.highlights, fallback.highlights, 'title'),
      benefits: mergeList(saved.benefits, fallback.benefits),
      specifications: mergeList(saved.specifications, fallback.specifications, 'label'),
      howToUse: mergeList(saved.howToUse, fallback.howToUse),
      faqs: mergeList(saved.faqs, fallback.faqs, 'question'),
      storageInstructions: saved.storageInstructions || fallback.storageInstructions,
      origin: saved.origin || fallback.origin,
      shelfLife: saved.shelfLife || fallback.shelfLife,
      dietaryType: saved.dietaryType || fallback.dietaryType,
      nutritionBasis: saved.nutritionBasis || fallback.nutritionBasis,
      nutritionalInfo: {
        energy: saved.nutritionalInfo?.energy || fallback.nutritionalInfo?.energy || '',
        protein: saved.nutritionalInfo?.protein || fallback.nutritionalInfo?.protein || '',
        carbs: saved.nutritionalInfo?.carbs || fallback.nutritionalInfo?.carbs || '',
        fat: saved.nutritionalInfo?.fat || fallback.nutritionalInfo?.fat || '',
        fiber: saved.nutritionalInfo?.fiber || fallback.nutritionalInfo?.fiber,
        sugar: saved.nutritionalInfo?.sugar || fallback.nutritionalInfo?.sugar,
        sodium: saved.nutritionalInfo?.sodium || fallback.nutritionalInfo?.sodium,
      },
    };
  });
  const mergedProductIds = new Set(productsWithRestoredContent.map((product) => product.id));
  return mergeVisibilityAndSections({
    ...config,
    productCatalogVersion: 4,
    products: [
      ...productsWithRestoredContent,
      ...(sourceVersion < 1 ? defaultSiteConfig.products.filter((product) => product.catalogOnly && !mergedProductIds.has(product.id)) : []),
    ],
    categories: sourceVersion < 1
      ? [...(config.categories || []), ...defaultSiteConfig.categories.filter((category) => !existingCategoryIds.has(category.id))]
      : config.categories,
    categorySection: sourceVersion < 1 ? { ...config.categorySection, enabled: true } : config.categorySection,
    popularProducts: sourceVersion < 4 ? {
      ...config.popularProducts,
      enabled: true,
      featuredProductIds: ['r1'],
    } : config.popularProducts,
    sectionOrder: sourceVersion < 1
      ? config.sectionOrder.map((section) => section.id === 'categorySection' ? { ...section, enabled: true } : section)
      : config.sectionOrder,
  });
};

const sanitizeFooter = (raw: any): FooterConfig => {
  const merged = { ...defaultSiteConfig.footer, ...(raw || {}) };
  const placeholderSocials = new Set(['https://www.instagram.com', 'https://www.facebook.com', 'https://twitter.com', 'https://www.youtube.com']);
  const socialLinks = { ...defaultSiteConfig.footer.socialLinks, ...(raw?.socialLinks || {}) };
  for (const key of Object.keys(socialLinks) as Array<keyof typeof socialLinks>) {
    if (placeholderSocials.has(socialLinks[key])) socialLinks[key] = '';
  }
  const cleanLinks = (links: any, fallback: any[]) => Array.isArray(links)
    ? links.filter((link) => link && String(link.label || '').trim()).map((link) => ({ ...link, enabled: link.enabled !== false }))
    : fallback;
  const rawHelpLinks = cleanLinks(raw?.helpLinks, defaultSiteConfig.footer.helpLinks);
  const legacyHelp = rawHelpLinks.some((link: any) => ['24/7 Live Support', 'Track Order', 'FAQs & Help', 'Contact Us'].includes(link.label));
  return {
    ...merged,
    socialLinks,
    whatsappPhone: String(raw?.whatsappPhone || merged.whatsappPhone || defaultSiteConfig.footer.whatsappPhone).replace(/\D/g, ''),
    whatsappMessage: String(raw?.whatsappMessage || merged.whatsappMessage || defaultSiteConfig.footer.whatsappMessage),
    companyLinks: cleanLinks(raw?.companyLinks, defaultSiteConfig.footer.companyLinks),
    helpLinks: legacyHelp ? defaultSiteConfig.footer.helpLinks : rawHelpLinks,
    downloadApp: { googlePlayUrl: '', appleAppStoreUrl: '' },
    legalLinks: footerPolicyLinks(raw?.legalLinks),
  };
};

// Remove bundled stock-photo placeholders while retaining uploaded and real product assets.
const removePlaceholderImages = <T,>(value: T): T => JSON.parse(JSON.stringify(value), (_key, item) =>
  typeof item === 'string' && (/^https:\/\/(images\.unsplash\.com|picsum\.photos)\//.test(item) || /^\/prod_(daawat_rice|aashirvaad_atta|fortune_oil|tata_salt)\.jpg$/.test(item)) ? '' : item);

const SYNC_CHANNEL = 'farminix_site_config_sync';

const hydrateSiteConfig = (raw: any): AdminSiteConfig => {
  const parsed = removePlaceholderImages(raw || {});
  const navItems = Array.isArray(parsed.navItems)
    ? ((parsed.homepageSectionsVersion || 0) < 5
      ? (() => {
          const ids = new Set(parsed.navItems.map((n: NavItemConfig) => n.id));
          const miss = defaultSiteConfig.navItems.filter((n) => !ids.has(n.id));
          return [...parsed.navItems, ...miss];
        })()
      : parsed.navItems)
    : defaultSiteConfig.navItems;

  return normalizeCatalogConfig({
    ...defaultSiteConfig,
    ...parsed,
    products: sanitizeProducts(parsed.products),
    theme: { ...defaultThemeTokens, ...(parsed.theme || {}) },
    footer: sanitizeFooter(parsed.footer),
    socialBlog: {
      ...defaultSocialBlogConfig,
      ...(parsed.socialBlog || {}),
      entries: Array.isArray(parsed.socialBlog?.entries) ? parsed.socialBlog.entries : [],
    },
    introVideo: { ...defaultIntroVideoConfig, ...(parsed.introVideo || {}) },
    header: { ...defaultSiteConfig.header, ...(parsed.header || {}) },
    manufacturer: sanitizeManufacturer(parsed.manufacturer),
    aboutPage: sanitizeAboutPage(parsed.aboutPage),
    careersPage: { ...defaultCareersPageConfig, ...(parsed.careersPage || {}) },
    cart: { ...defaultCartConfig, ...(parsed.cart || {}) },
    checkoutPayment: sanitizePaymentConfig(parsed.checkoutPayment),
    futureArrivals: { ...defaultSiteConfig.futureArrivals, ...(parsed.futureArrivals || {}) },
    categorySection: { ...defaultSiteConfig.categorySection, ...(parsed.categorySection || {}) },
    featureStrip: { ...defaultSiteConfig.featureStrip, ...(parsed.featureStrip || {}) },
    bottomFeatureStrip: { ...defaultSiteConfig.bottomFeatureStrip, ...(parsed.bottomFeatureStrip || {}) },
    shopNowConfig: { ...defaultSiteConfig.shopNowConfig, ...(parsed.shopNowConfig || {}) },
    offersPage: { ...defaultSiteConfig.offersPage, ...(parsed.offersPage || {}) },
    popularProducts: { ...defaultSiteConfig.popularProducts, ...(parsed.popularProducts || {}) },
    epicDeals: { ...defaultSiteConfig.epicDeals, ...(parsed.epicDeals || {}) },
    featuredOffer: { ...defaultSiteConfig.featuredOffer, ...(parsed.featuredOffer || {}) },
    queriesPage: { ...defaultSiteConfig.queriesPage, ...(parsed.queriesPage || {}) },
    reachOutPage: { ...defaultSiteConfig.reachOutPage, ...(parsed.reachOutPage || {}) },
    navItems,
  }, parsed);
};

const syncSectionToggle = (order: SectionOrderItem[], id: string, name: string, enabled?: boolean): SectionOrderItem[] => {
  if (enabled === undefined) return order;
  return order.some((section) => section.id === id)
    ? order.map((section) => (section.id === id ? { ...section, enabled } : section))
    : [...order, { id, name, enabled, order: order.length + 1 }];
};

const publicationSnapshot = (config: AdminSiteConfig) => {
  const { razorpayKeySecret: _privateKey, ...payment } = config.checkoutPayment || {};
  return { ...config, orders: [], users: [], checkoutPayment: payment };
};

const AdminConfigContext = createContext<AdminContextType | undefined>(undefined);

export const AdminConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Published config (loaded by the storefront)
  const [publishedConfig, setPublishedConfig] = useState<AdminSiteConfig>(() => {
    try {
      const cached = localStorage.getItem(PUBLISHED_KEY);
      if (cached) return hydrateSiteConfig(JSON.parse(cached));
    } catch {}
    return defaultSiteConfig;
  });

  // Draft config (loaded and modified in the admin crm)
  const [config, setConfig] = useState<AdminSiteConfig>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return hydrateSiteConfig(JSON.parse(saved));

      const publishedSaved = localStorage.getItem(PUBLISHED_KEY);
      if (publishedSaved) return hydrateSiteConfig(JSON.parse(publishedSaved));
    } catch (e) {
      console.warn('Failed to parse draft admin config, using defaults', e);
    }
    return defaultSiteConfig;
  });

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [hasChanges, setHasChanges] = useState<boolean>(() => {
    const draft = localStorage.getItem(DRAFT_KEY);
    const pub = localStorage.getItem(PUBLISHED_KEY);
    if (!draft) return false;
    if (!pub) return true;
    try { return JSON.stringify(publicationSnapshot(JSON.parse(draft))) !== JSON.stringify(publicationSnapshot(JSON.parse(pub))); } catch { return true; }
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'reconnecting'>('connected');
  const draftRef = useRef(config);
  const dirtyRef = useRef(hasChanges);
  const savingRef = useRef(false);
  const publishVersion = useRef(0);
  const successTimerRef = useRef<number | undefined>(undefined);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const checkAdminSession = () => {
    void fetch('/api/site-config?session=1', { credentials: 'same-origin', cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : { authenticated: false }))
      .then((data) => setIsAdminLoggedIn(data.authenticated === true))
      .catch(() => {});
  };

  useEffect(() => {
    checkAdminSession();
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') checkAdminSession();
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, []);

  const applyPublishedUpdate = (rawConfig: any, forceReplaceDraft = false) => {
    const live = hydrateSiteConfig(rawConfig);
    setPublishedConfig(live);
    try { localStorage.setItem(PUBLISHED_KEY, JSON.stringify(live)); } catch {}
    if (!dirtyRef.current || forceReplaceDraft) {
      draftRef.current = live;
      setConfig(live);
      if (forceReplaceDraft) {
        dirtyRef.current = false;
        setHasChanges(false);
      }
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(live)); } catch {}
    }
    setConnectionStatus('connected');
    setSaveError('');
    return live;
  };

  // Cross-tab real-time synchronization via BroadcastChannel + localStorage fallback
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        const msg = event.data;
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'published' && msg.config) {
          applyPublishedUpdate(msg.config);
        } else if (msg.type === 'auth') {
          setIsAdminLoggedIn(Boolean(msg.authenticated));
        }
      };
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === PUBLISHED_KEY && e.newValue) {
        try {
          applyPublishedUpdate(JSON.parse(e.newValue));
        } catch (err) {
          console.error('Error syncing published config across tabs:', err);
        }
      }
      if (e.key === DRAFT_KEY && e.newValue) {
        try {
          const parsed = hydrateSiteConfig(JSON.parse(e.newValue));
          draftRef.current = parsed;
          dirtyRef.current = true;
          setConfig(parsed);
          setHasChanges(true);
        } catch {}
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      channel?.close();
      channelRef.current = null;
    };
  }, []);

  // Apply theme tokens as CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    // Storefront uses theme from publishedConfig
    const t = publishedConfig.theme;

    root.style.setProperty('--color-primary', t.colorPrimary);
    root.style.setProperty('--color-primary-hover', t.colorPrimaryHover);
    root.style.setProperty('--color-secondary', t.colorSecondary);
    root.style.setProperty('--color-secondary-hover', t.colorSecondaryHover);
    root.style.setProperty('--color-accent', t.colorAccent);
    root.style.setProperty('--color-bg', t.colorBackground);
    root.style.setProperty('--color-surface', t.colorSurface);
    root.style.setProperty('--color-text-primary', t.colorTextPrimary);
    root.style.setProperty('--color-text-muted', t.colorTextMuted);
    root.style.setProperty('--color-border', t.colorBorder);

    root.style.setProperty('--header-bg', t.headerBackground);
    root.style.setProperty('--header-text', t.headerTextColor);
    root.style.setProperty('--navbar-bg', t.navbarBackground);
    root.style.setProperty('--navbar-text', t.navbarTextColor);
    root.style.setProperty('--navbar-active', t.navbarActiveColor);

    root.style.setProperty('--btn-primary-bg', t.btnPrimaryBg);
    root.style.setProperty('--btn-primary-text', t.btnPrimaryText);
    root.style.setProperty('--card-bg', t.cardBg);
    root.style.setProperty('--card-border', t.cardBorder);
    root.style.setProperty('--footer-bg', t.footerBg);
    root.style.setProperty('--footer-text', t.footerTextColor);
  }, [publishedConfig.theme]);

  // Real-time SSE stream + fallback polling so changes appear instantaneously everywhere
  useEffect(() => {
    let disposed = false;
    let consecutiveFailures = 0;

    const refresh = async () => {
      const version = publishVersion.current;
      try {
        const response = await fetch('/api/site-config', { cache: 'no-store' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load live store.');
        if (disposed || savingRef.current || version !== publishVersion.current) return;
        consecutiveFailures = 0;
        if (data.config) {
          applyPublishedUpdate(data.config);
        } else {
          setConnectionStatus('connected');
          setSaveError('');
        }
      } catch (error) {
        if (disposed) return;
        consecutiveFailures += 1;
        setConnectionStatus('reconnecting');
        if (consecutiveFailures >= 2) {
          setSaveError(error instanceof Error ? error.message : 'Unable to connect to the live store.');
        }
      }
    };

    void refresh();

    let source: EventSource | null = null;
    if (typeof EventSource !== 'undefined') {
      source = new EventSource('/api/site-config/stream');
      source.addEventListener('ready', () => {
        if (!disposed) setConnectionStatus('connected');
      });
      source.addEventListener('config-updated', () => {
        if (!disposed) void refresh();
      });
      source.onerror = () => {
        if (!disposed) setConnectionStatus('reconnecting');
      };
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh();
    }, 15000);
    const onFocus = () => { void refresh(); };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      disposed = true;
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      source?.close();
    };
  }, []);

  // Edits remain drafts until the server confirms publication.
  const saveConfig = (nextOrUpdater: AdminSiteConfig | ((current: AdminSiteConfig) => AdminSiteConfig)) => {
    const base = draftRef.current;
    const nextConfig = typeof nextOrUpdater === 'function' ? nextOrUpdater(base) : nextOrUpdater;
    const sanitized = removePlaceholderImages({ ...nextConfig, products: sanitizeProducts(nextConfig.products) });
    draftRef.current = sanitized;
    dirtyRef.current = true;
    setConfig(sanitized);
    setHasChanges(true);
    setSaveSuccess(false);
    window.clearTimeout(successTimerRef.current);
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(sanitized)); } catch {}
  };

  const publishConfig = async () => {
    if (savingRef.current) return false;
    savingRef.current = true;
    publishVersion.current += 1;
    setIsSaving(true);
    setSaveError('');
    setSaveSuccess(false);
    window.clearTimeout(successTimerRef.current);
    const snapshot = draftRef.current;
    try {
      const response = await fetch('/api/site-config', {
        method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: publicationSnapshot(snapshot) }),
        signal: AbortSignal.timeout(30000),
      });
      if (response.ok) {
        const data = await response.json();
        const changedDuringSave = draftRef.current !== snapshot;
        applyPublishedUpdate(data.config, !changedDuringSave);
        try {
          channelRef.current?.postMessage({ type: 'published', config: data.config });
        } catch {}
        dirtyRef.current = changedDuringSave;
        setHasChanges(changedDuringSave);
        setSaveSuccess(true);
        successTimerRef.current = window.setTimeout(() => setSaveSuccess(false), 4000);
        return true;
      } else {
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) {
          setIsAdminLoggedIn(false);
          try { channelRef.current?.postMessage({ type: 'auth', authenticated: false }); } catch {}
        }
        throw new Error(data.error || 'Changes could not be published. Please retry.');
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to publish changes.');
      setHasChanges(true);
      return false;
    } finally { savingRef.current = false; setIsSaving(false); }
  };

  const discardDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(publishedConfig));
    } catch (e) {
      console.error('Failed to persist discarded draft config', e);
    }
    draftRef.current = publishedConfig;
    dirtyRef.current = false;
    setConfig(publishedConfig);
    setHasChanges(false);
    setSaveError('');
  };

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    const response = await fetch('/api/site-config', {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.authenticated) throw new Error(data.error || 'Unable to sign in to the server. Please retry.');
    setIsAdminLoggedIn(true);
    setSaveError('');
    try { channelRef.current?.postMessage({ type: 'auth', authenticated: true }); } catch {}
    return true;
  };

  const adminLogout = () => {
    void fetch('/api/site-config', { method: 'DELETE', credentials: 'same-origin' });
    setIsAdminLoggedIn(false);
    try { channelRef.current?.postMessage({ type: 'auth', authenticated: false }); } catch {}
    try { localStorage.removeItem(AUTH_KEY); } catch {}
  };

  const updateTheme = (tokens: Partial<ThemeTokens>) => {
    saveConfig((current) => ({
      ...current,
      theme: { ...current.theme, ...tokens },
    }));
  };

  const updateSectionOrder = (newOrder: SectionOrderItem[]) => {
    const enabled = (id: string, fallback: boolean) => newOrder.find((section) => section.id === id)?.enabled ?? fallback;
    saveConfig((current) => ({
      ...current,
      sectionOrder: newOrder,
      hero: { ...current.hero, enabled: enabled('hero', current.hero.enabled) },
      featureStrip: { ...current.featureStrip, enabled: enabled('featureStrip', current.featureStrip.enabled) },
      brandMarquee: { ...current.brandMarquee, enabled: enabled('brandMarquee', current.brandMarquee.enabled) },
      categorySection: { ...current.categorySection, enabled: enabled('categorySection', current.categorySection.enabled) },
      popularProducts: { ...current.popularProducts, enabled: enabled('popularProducts', current.popularProducts.enabled) },
      socialBlog: { ...current.socialBlog, enabled: enabled('socialBlog', current.socialBlog.enabled) },
      epicDeals: { ...current.epicDeals, enabled: enabled('epicDeals', current.epicDeals.enabled) },
      futureArrivals: { ...current.futureArrivals, enabled: enabled('futureArrivals', current.futureArrivals.enabled) },
      bottomFeatureStrip: { ...current.bottomFeatureStrip, enabled: enabled('bottomFeatureStrip', current.bottomFeatureStrip.enabled) },
      featuredOffer: { ...current.featuredOffer, enabled: enabled('featuredOffer', current.featuredOffer.enabled) },
    }));
  };

  const updatePageVisibility = (visibility: StorePageVisibility) => {
    saveConfig((current) => ({ ...current, pageVisibility: { ...current.pageVisibility, ...visibility } }));
  };

  const toggleSection = (id: string, enabled: boolean) => {
    const updatedOrder = draftRef.current.sectionOrder.map((section) => section.id === id ? { ...section, enabled } : section);
    updateSectionOrder(updatedOrder);
  };

  const updateTopOfferBar = (cfg: Partial<TopOfferBarConfig>) => {
    saveConfig((current) => ({ ...current, topOfferBar: { ...current.topOfferBar, ...cfg } }));
  };

  const updateHeader = (cfg: Partial<HeaderConfig>) => {
    saveConfig((current) => ({ ...current, header: { ...current.header, ...cfg } }));
  };

  const updateNavItems = (items: NavItemConfig[]) => {
    saveConfig((current) => ({ ...current, navItems: items }));
  };

  const updateReachOutPage = (reachOutPage: ReachOutPageConfig) => saveConfig((current) => ({ ...current, reachOutPage }));

  const updateQueriesPage = (queriesPage: QueriesPageConfig) => saveConfig((current) => ({ ...current, queriesPage }));

  const updateHero = (cfg: Partial<HeroConfig>) => {
    saveConfig((current) => ({
      ...current,
      hero: { ...current.hero, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'hero', 'Hero Banner', cfg.enabled),
    }));
  };

  const updateBrandMarquee = (cfg: Partial<BrandMarqueeConfig>) => {
    saveConfig((current) => ({
      ...current,
      brandMarquee: { ...current.brandMarquee, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'brandMarquee', 'Trusted Brands Marquee', cfg.enabled),
    }));
  };

  const updateFeatureStrip = (cfg: Partial<FeatureStripConfig>) => {
    saveConfig((current) => ({
      ...current,
      featureStrip: { ...current.featureStrip, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'featureStrip', 'Home Benefits Marquee', cfg.enabled),
    }));
  };

  const updateCategorySection = (cfg: Partial<CategorySectionConfig>) => {
    saveConfig((current) => ({
      ...current,
      categorySection: { ...current.categorySection, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'categorySection', 'Shop by Category', cfg.enabled),
    }));
  };

  const updateCategories = (cats: Category[]) => {
    saveConfig((current) => ({ ...current, categories: cats }));
  };

  const updatePopularProducts = (cfg: Partial<PopularProductsConfig>) => {
    saveConfig((current) => ({
      ...current,
      popularProducts: { ...current.popularProducts, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'popularProducts', 'Popular Today ⚡', cfg.enabled),
    }));
  };

  const updateSocialBlog = (cfg: Partial<SocialBlogConfig>) => {
    saveConfig((current) => {
      const next = { ...current.socialBlog, ...cfg };
      const enabled = cfg.enabled ?? next.enabled;
      return {
        ...current,
        socialBlog: next,
        sectionOrder: syncSectionToggle(current.sectionOrder, 'socialBlog', 'Instagram & Blog Videos', enabled),
      };
    });
  };

  const updateEpicDeals = (cfg: Partial<EpicDealsConfig>) => {
    saveConfig((current) => ({
      ...current,
      epicDeals: { ...current.epicDeals, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'epicDeals', 'Epic Deals All Day', cfg.enabled),
    }));
  };

  const updateFeaturedOffer = (cfg: Partial<FeaturedOfferConfig>) => {
    saveConfig((current) => {
      const enabled = cfg.enabled ?? current.featuredOffer.enabled;
      return {
        ...current,
        featuredOffer: { ...current.featuredOffer, ...cfg },
        sectionOrder: syncSectionToggle(current.sectionOrder, 'featuredOffer', 'Featured Rice Offer', enabled),
      };
    });
  };

  const updateFutureArrivals = (cfg: Partial<FutureArrivalsConfig>) => {
    saveConfig((current) => ({
      ...current,
      futureArrivals: { ...current.futureArrivals, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'futureArrivals', 'Future Arrivals', cfg.enabled),
    }));
  };

  const updateBottomFeatureStrip = (cfg: Partial<BottomFeatureStripConfig>) => {
    saveConfig((current) => ({
      ...current,
      bottomFeatureStrip: { ...current.bottomFeatureStrip, ...cfg },
      sectionOrder: syncSectionToggle(current.sectionOrder, 'bottomFeatureStrip', 'Bottom Benefits Strip', cfg.enabled),
    }));
  };

  const updateFooter = (cfg: Partial<FooterConfig>) => {
    saveConfig((current) => ({ ...current, footer: { ...current.footer, ...cfg } }));
  };

  const updateIntroVideo = (cfg: Partial<IntroVideoConfig>) => {
    saveConfig((current) => ({ ...current, introVideo: { ...current.introVideo, ...cfg } }));
  };

  const updateOffersPage = (cfg: Partial<OffersPageConfig>) => {
    saveConfig((current) => ({ ...current, offersPage: { ...current.offersPage, ...cfg } }));
  };

  const updateShopNowConfig = (cfg: Partial<ShopNowPageConfig>) => {
    saveConfig((current) => ({ ...current, shopNowConfig: { ...current.shopNowConfig, ...cfg } }));
  };

  const updateManufacturer = (cfg: Partial<ManufacturerConfig>) => {
    saveConfig((current) => ({ ...current, manufacturer: { ...(current.manufacturer || defaultManufacturerConfig), ...cfg } }));
  };

  const updateAboutPage = (cfg: Partial<AboutPageConfig>) => {
    saveConfig((current) => ({ ...current, aboutPage: { ...(current.aboutPage || defaultAboutPageConfig), ...cfg } }));
  };

  const updateCareersPage = (cfg: Partial<CareersPageConfig>) => {
    saveConfig((current) => ({ ...current, careersPage: { ...(current.careersPage || defaultCareersPageConfig), ...cfg } }));
  };

  const updateCartConfig = (cfg: Partial<CartConfig>) => {
    saveConfig((current) => ({ ...current, cart: { ...(current.cart || defaultCartConfig), ...cfg } }));
  };

  const updateCheckoutPayment = (cfg: Partial<CheckoutPaymentConfig>) => {
    saveConfig((current) => ({ ...current, checkoutPayment: { ...(current.checkoutPayment || defaultCheckoutPaymentConfig), ...cfg } }));
  };

  const updateProducts = (products: Product[]) => {
    saveConfig((current) => ({ ...current, products }));
  };

  const addProduct = (product: Product) => {
    saveConfig((current) => ({ ...current, products: [product, ...current.products] }));
  };

  const editProduct = (product: Product) => {
    saveConfig((current) => ({
      ...current,
      products: current.products.map((p) => (p.id === product.id ? product : p)),
    }));
  };

  const deleteProduct = (id: string) => {
    saveConfig((current) => ({
      ...current,
      products: current.products.filter((p) => p.id !== id),
    }));
  };

  const updateOrders = (orders: Order[]) => {
    saveConfig((current) => ({ ...current, orders }));
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    saveConfig((current) => ({
      ...current,
      orders: current.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    }));
  };

  const deleteOrder = (orderId: string) => {
    saveConfig((current) => ({
      ...current,
      orders: current.orders.filter((o) => o.id !== orderId),
    }));
  };

  const updateUsers = (users: User[]) => {
    saveConfig((current) => ({ ...current, users }));
  };

  const addMedia = (item: MediaItem) => {
    saveConfig((current) => ({ ...current, mediaLibrary: [item, ...current.mediaLibrary] }));
  };

  const deleteMedia = (id: string) => {
    saveConfig((current) => ({
      ...current,
      mediaLibrary: current.mediaLibrary.filter((m) => m.id !== id),
    }));
  };

  const resetToDefaults = () => {
    saveConfig(defaultSiteConfig);
  };

  return (
    <AdminConfigContext.Provider
      value={{
        config,
        publishedConfig,
        hasChanges,
        isSaving,
        saveError,
        saveSuccess,
        connectionStatus,
        isAdminLoggedIn,
        adminLogin,
        adminLogout,
        publishConfig,
        discardDraft,
        updateTheme,
        updateSectionOrder,
        updatePageVisibility,
        toggleSection,
        updateTopOfferBar,
        updateHeader,
        updateNavItems,
        updateHero,
        updateQueriesPage,
        updateReachOutPage,
        updateBrandMarquee,
        updateFeatureStrip,
        updateCategorySection,
        updateCategories,
        updatePopularProducts,
        updateSocialBlog,
        updateEpicDeals,
        updateFeaturedOffer,
        updateFutureArrivals,
        updateBottomFeatureStrip,
        updateFooter,
        updateIntroVideo,
        updateOffersPage,
        updateShopNowConfig,
        updateManufacturer,
        updateAboutPage,
        updateCareersPage,
        updateCartConfig,
        updateCheckoutPayment,
        updateProducts,
        addProduct,
        editProduct,
        deleteProduct,
        updateOrders,
        updateOrderStatus,
        deleteOrder,
        updateUsers,
        addMedia,
        deleteMedia,
        resetToDefaults,
      }}
    >
      {children}
    </AdminConfigContext.Provider>
  );
};

export const useAdminConfig = () => {
  const context = useContext(AdminConfigContext);
  if (!context) {
    throw new Error('useAdminConfig must be used within an AdminConfigProvider');
  }
  return context;
};
