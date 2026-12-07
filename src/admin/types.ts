import type { DeliveryAreaConfig } from '../../server/delivery-policy';
import type { Product, Category, DealCard, User, Order } from '../types';

export interface ThemeTokens {
  // Brand Colors
  colorPrimary: string;
  colorPrimaryHover: string;
  colorSecondary: string;
  colorSecondaryHover: string;
  colorAccent: string;
  colorBackground: string;
  colorSurface: string;
  colorTextPrimary: string;
  colorTextMuted: string;
  colorBorder: string;

  // Header & Navbar
  headerBackground: string;
  headerTextColor: string;
  headerSearchBorder: string;
  headerSearchFocus: string;
  navbarBackground: string;
  navbarBorderColor: string;
  navbarTextColor: string;
  navbarActiveColor: string;
  navbarCategoriesBtnBg: string;
  navbarCategoriesBtnText: string;

  // Hero Section
  heroBackground: string;
  heroBorderColor: string;

  // Buttons
  btnPrimaryBg: string;
  btnPrimaryText: string;
  btnPrimaryHoverBg: string;
  btnSecondaryBg: string;
  btnSecondaryText: string;
  btnAccentBg: string;
  btnAccentText: string;

  // Cards
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  cardPriceColor: string;

  // Deals Section
  dealsBannerBgStart: string;
  dealsBannerBgMiddle: string;
  dealsBannerBgEnd: string;
  dealsNeonBadgeBg: string;
  dealsNeonBadgeBorder: string;
  dealsNeonBadgeText: string;

  // Footer
  footerBg: string;
  footerTextColor: string;
  footerHeadingColor: string;
  footerLinkColor: string;
  footerLinkHover: string;
  footerBorderColor: string;

  // Status Colors
  statusSuccess: string;
  statusWarning: string;
  statusError: string;
  statusInfo: string;
}

export interface TopOfferBarConfig {
  enabled: boolean;
  leftTextPrefix: string;
  discountHighlight: string;
  leftTextSuffix: string;
  promoCode: string;
  downloadAppText: string;
  trackOrderText: string;
  helpText: string;
  appStoreAlertMessage: string;
}

export interface HeaderConfig {
  enabled: boolean;
  logoUrl: string;
  logoAlt: string;
  deliveryLabel: string;
  searchPlaceholders: string[];
  loginButtonText: string;
  cartButtonText: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  catId: string | null;
  badge?: string;
  enabled: boolean;
  order: number;
}

export interface HeroSlide {
  id: string;
  image: string;
  altText: string;
  linkUrl: string;
  buttonText: string;
  enabled: boolean;
  legacyHotspots?: boolean;
  eyebrow?: string;
  title?: string;
  description?: string;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
}

export interface HeroConfig {
  slides?: HeroSlide[];
  autoplay?: boolean;
  intervalSeconds?: number;
  enabled: boolean;
  bannerImage: string;
  altText: string;
  shopNowUrl: string;
  homeUrl: string;
}

export interface PartnerBrand {
  id: string;
  name: string;
  logo: string;
  enabled: boolean;
  order: number;
}

export interface BrandMarqueeConfig {
  enabled: boolean;
  badgeText: string;
  title: string;
  description: string;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  speedSeconds?: number;
  brands: PartnerBrand[];
}

export interface FeatureCard {
  id: number;
  iconName: 'Zap' | 'ShieldCheck' | 'IndianRupee' | 'Lock' | 'Headset';
  title: string;
  subtitle: string;
  bgColor: string;
  actionType?: 'support' | 'none';
  enabled: boolean;
  order: number;
}

export interface FeatureStripConfig {
  enabled: boolean;
  speedSeconds?: number;
  features: FeatureCard[];
}

export interface CategorySectionConfig {
  enabled: boolean;
  title: string;
  seeAllText: string;
  seeAllUrl: string;
}

export interface PopularProductsConfig {
  enabled: boolean;
  title: string;
  viewAllText: string;
  viewAllUrl: string;
  badgeIcon: string;
  featuredProductIds: string[];
}

export interface SocialBlogEntry {
  id: string;
  title: string;
  caption: string;
  mediaUrl: string;
  sourceUrl: string;
  enabled: boolean;
  order: number;
}

export interface SocialBlogConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  entries: SocialBlogEntry[];
}

export interface FeaturedOfferConfig {
  enabled: boolean;
  productId: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaText: string;
  image: string;
  backgroundStart: string;
  backgroundEnd: string;
  accentColor: string;
}

export interface EpicDealsConfig {
  enabled: boolean;
  topPillText: string;
  mainTitle: string;
  subTitle: string;
  deals: DealCard[];
}

export interface FutureItemConfig {
  id: number;
  name: string;
  image: string;
  badgeText: string;
  enabled: boolean;
  order: number;
}

export interface FutureArrivalsConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  items: FutureItemConfig[];
}

export interface BottomBoxConfig {
  id: number;
  iconName: 'Package' | 'RefreshCw' | 'Headset' | 'ShieldCheck';
  title: string;
  subtitle: string;
  bgColor: string;
  actionType?: 'support' | 'none';
  enabled: boolean;
  order: number;
}

export interface BottomFeatureStripConfig {
  enabled: boolean;
  boxes: BottomBoxConfig[];
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
  actionType?: 'support' | 'url' | 'track' | 'cart' | 'whatsapp';
  enabled?: boolean;
}

export interface IntroVideoConfig {
  enabled: boolean;
  desktopUrl: string;
  mobileUrl: string;
}

export interface FooterConfig {
  enabled: boolean;
  logoUrl: string;
  bioText: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    twitter: string;
    youtube: string;
  };
  whatsappPhone: string;
  whatsappMessage: string;
  companyLinks: FooterLink[];
  helpLinks: FooterLink[];
  downloadApp: {
    googlePlayUrl: string;
    appleAppStoreUrl: string;
  };
  legalLinks: FooterLink[];
  copyrightText: string;
}

export interface SectionOrderItem {
  id: string;
  name: string;
  enabled: boolean;
  order: number;
}

export type StorePageVisibility = Record<string, boolean>;

export interface OffersPageConfig {
  enabled: boolean;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  countdownHours: number;
  promoCode: string;
}

export interface ShopNowPageConfig {
  enabled: boolean;
  pageTitle: string;
  minPriceLimit: number;
  maxPriceLimit: number;
  itemsPerPage: number;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  category: 'banner' | 'category' | 'product' | 'brand' | 'other';
  uploadedAt: string;
  size: string;
}

export interface ManufacturerFacility {
  id: string;
  name: string;
  location: string;
  type: string;
  capacity: string;
  status: string;
  fssaiNumber: string;
  image?: string;
  enabled: boolean;
}

export interface ManufacturerProcessStep {
  id: string;
  step: string;
  title: string;
  desc: string;
  enabled: boolean;
}

export interface ManufacturerCertification {
  id: string;
  title: string;
  authority: string;
  number: string;
  status: string;
  enabled: boolean;
}

export interface ManufacturerContact {
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface ManufacturerConfig {
  manufacturedBy: ManufacturerContact;
  marketedBy: ManufacturerContact;
  enabled: boolean;
  comingSoonMode: boolean;
  comingSoonBadge: string;
  comingSoonTitle: string;
  comingSoonText: string;
  companyName: string;
  pageTitle: string;
  tagline: string;
  aboutCorporate: string;
  cinOrRegNumber: string;
  fssaiNumber: string;
  registeredOffice: string;
  facilityHeadline: string;
  facilitySubheadline: string;
  facilities: ManufacturerFacility[];
  processTitle: string;
  processSubtitle: string;
  processSteps: ManufacturerProcessStep[];
  certificationsTitle: string;
  certificationsSubtitle: string;
  certifications: ManufacturerCertification[];
  b2bTitle: string;
  b2bSubtitle: string;
  contactPhone: string;
  contactEmail: string;
  supportHours: string;
}

export interface AboutPageConfig {
  heroImage?: string;
  headline: string;
  subheadline: string;
  tags: string[];
  founderTitle: string;
  founderSubtitle: string;
  founderLetter: string;
  founderQuote: string;
  founderSignoff: string;
  companyAddress: string;
  processTitle: string;
  processSubtitle: string;
  processSteps: { step: string; title: string; desc: string }[];
  philosophyTitle: string;
  philosophySubtitle: string;
  philosophyPillars: { tag: string; title: string; desc: string; guarantee: string }[];
  calloutTitle: string;
  calloutDesc: string;
  contactPhone: string;
  contactEmail: string;
  contactLocation: string;
}

export interface CartCoupon {
  productIds?: string[];
  minimumSpend?: number;
  expiresAt?: string;
  code: string;
  discountPercentage: number;
  description: string;
  enabled: boolean;
}

export interface CartConfig {
  couponsEnabled?: boolean;
  deliveryBannerText: string;
  deliveryTimeText: string;
  handlingFee: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  coupons: CartCoupon[];
  emptyCartTitle: string;
  emptyCartSubtitle: string;
  emptyCartButtonText: string;
}

export interface PaymentMethodItem {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  enabled: boolean;
  instruction?: string;
}

export interface CheckoutPaymentConfig {
  deliveryArea?: DeliveryAreaConfig;
  expressSlotLabel: string;
  expressSlotSublabel: string;
  scheduledSlotLabel: string;
  scheduledSlotSublabel: string;
  paymentMethods: PaymentMethodItem[];
  upiAutoVerifyText: string;
  deliveryInstructions: { id: string; label: string; icon: string; enabled: boolean }[];
  safePaymentsBadgeText: string;
  razorpayKeyId?: string;
  razorpayKeySecret?: string;
  razorpayEnabled?: boolean;
  razorpayMerchantName?: string;
  razorpayThemeColor?: string;
}

export interface CareersPageConfig {
  enabled: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  valuesTitle: string;
  valuesDescription: string;
  formTitle: string;
  formDescription: string;
  fullNameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  addressLabel: string;
  experienceLabel: string;
  roleLabel: string;
  descriptionLabel: string;
  submitButtonText: string;
  successTitle: string;
  successMessage: string;
  privacyNote: string;
  jobRoles: string[];
}

export interface ReachOutLocation {
  id: string;
  label: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  enabled: boolean;
}

export interface ReachOutPageConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  badge: string;
  locations: ReachOutLocation[];
}

export interface QueriesPageConfig {
  enabled: boolean;
  title: string;
  subtitle: string;
  badge: string;
  formHeading: string;
  submitLabel: string;
  successMessage: string;
  privacyNote: string;
  complianceTitle: string;
  complianceBody: string;
  image: string;
}

export interface CustomerEnquiry {
  source?: 'support' | 'enquiry';
  customerId?: string;
  orderId?: string;
  publicReply?: string;
  repliedAt?: string;
  id: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  kind: 'query' | 'complaint' | 'compliance';
  status: 'new' | 'in-progress' | 'resolved';
  adminNotes: string;
  createdAt: string;
  deletedAt?: string;
}

export interface AdminSiteConfig {
  productCatalogVersion?: number;
  homepageSectionsVersion?: number;
  featuredOffer: FeaturedOfferConfig;
  inventoryRevision?: number;
  theme: ThemeTokens;
  sectionOrder: SectionOrderItem[];
  pageVisibility: StorePageVisibility;
  topOfferBar: TopOfferBarConfig;
  header: HeaderConfig;
  navItems: NavItemConfig[];
  hero: HeroConfig;
  queriesPage?: QueriesPageConfig;
  reachOutPage?: ReachOutPageConfig;
  brandMarquee: BrandMarqueeConfig;
  featureStrip: FeatureStripConfig;
  categorySection: CategorySectionConfig;
  categories: Category[];
  popularProducts: PopularProductsConfig;
  socialBlog: SocialBlogConfig;
  epicDeals: EpicDealsConfig;
  futureArrivals: FutureArrivalsConfig;
  bottomFeatureStrip: BottomFeatureStripConfig;
  footer: FooterConfig;
  introVideo: IntroVideoConfig;
  offersPage: OffersPageConfig;
  shopNowConfig: ShopNowPageConfig;
  manufacturer?: ManufacturerConfig;
  aboutPage?: AboutPageConfig;
  careersPage?: CareersPageConfig;
  cart?: CartConfig;
  checkoutPayment?: CheckoutPaymentConfig;
  products: Product[];
  orders: Order[];
  users: User[];
  mediaLibrary: MediaItem[];
}
