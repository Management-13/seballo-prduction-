export type ThemeMode = 'neon' | 'oro' | 'caribe' | 'claro';

export interface WeatherItem {
  city: string;
  condition: string;
  temp: string;
  icon: string;
  lat: number;
  lng: number;
}

export interface CarouselSlide {
  id: string;
  type: 'video' | 'image' | 'reel';
  src?: string;
  previewUrl?: string;
  directUrl?: string;
  badge: string;
  badgeBg: string;
  title: string;
  description: string;
  thumbIcon: string;
}

export interface Artist {
  id: string;
  name: string;
  countryCode: string;
  genreId: 'urbano' | 'bachata' | 'salsa';
  genreName: string;
  link: string;
}

export interface GenreCategory {
  id: 'urbano' | 'bachata' | 'salsa';
  title: string;
  icon: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  price: string;
  untilPrice?: string;
  icon: string;
  whatsappMessage: string;
}

export interface ProgramFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
  imageUrl: string;
  badge?: string;
}

export interface NewsPortalItem {
  id: string;
  title: string;
  category: string;
  description: string;
  url: string;
  imageUrl: string;
  ctaText: string;
}

export interface TVChannel {
  id: string;
  name: string;
  channel: string;
  description: string;
  url: string;
  imageUrl: string;
}

export interface FaithReflection {
  id: string;
  verse: string;
  quote: string;
  theme: string;
  imageUrl: string;
}

export interface TechArticle {
  id: string;
  tag: string;
  title: string;
  desc: string;
  link: string;
  imageUrl: string;
}

export interface StoryFeature {
  id: string;
  badge: string;
  title: string;
  description: string;
  highlightQuote: string;
  bullets: string[];
  ctaText: string;
  ctaUrl: string;
  imageUrl: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: 'eventos' | 'vivo' | 'artistas' | 'publicidad';
  categoryLabel: string;
  description: string;
  gradient: string;
  icon: string;
  imgUrl?: string;
}

export interface AllyItem {
  id: string;
  title: string;
  desc: string;
  icon: string;
  tag: string;
}

export interface CommentItem {
  id: string;
  name: string;
  role: string;
  text: string;
  stars: number;
  date: string;
  approved: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  linkText?: string;
  linkUrl?: string;
}

export interface GlobeLocation {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  desc: string;
  isHub?: boolean;
}

export interface ManagementConfig {
  label: string;
  company: string;
  roleLabel: string;
  phoneRaw: string;
  phoneDisplay: string;
  whatsappUrl: string;
  telUrl: string;
  description: string;
}

export interface StationContactConfig {
  brandTitle: string;
  brandAccent: string;
  brandSubtitle: string;
  stationName: string;
  radioPhone: string;
  radioPhoneDisplay: string;
  radioWhatsAppUrl: string;
  email: string;
  address: string;
  streamUrl: string;
  stationNotice: string;
  coordinates: {
    lat: number;
    lng: number;
    label: string;
  };
  social: {
    youtube: string;
    facebook: string;
    instagram: string;
    portalNews: string;
  };
}

export interface HeroConfig {
  badge: string;
  titleLine1: string;
  titleAccent: string;
  description: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  highlights: string[];
}

export interface GSRadioConfig {
  badge: string;
  title: string;
  titleAccent: string;
  description: string;
  studioImageUrl: string;
  studioImageCaption: string;
  studioImageSub: string;
  youtubeChannelUrl: string;
  features: ProgramFeature[];
}

export interface SiteContentData {
  defaultTheme: ThemeMode;
  management: ManagementConfig;
  contact: StationContactConfig;
  hero: HeroConfig;
  tickerItems: string[];
  weatherDefaults: WeatherItem[];
  carouselSlides: CarouselSlide[];
  artists: Artist[];
  genreCategories: GenreCategory[];
  gsRadio: GSRadioConfig;
  services: ServiceItem[];
  newsPortals: NewsPortalItem[];
  stories: StoryFeature[];
  tvChannels: TVChannel[];
  techArticles: TechArticle[];
  faithReflections: FaithReflection[];
  globeLocations: GlobeLocation[];
  portfolioWorks: PortfolioItem[];
  allies: AllyItem[];
  faqs: FaqItem[];
}
