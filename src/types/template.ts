export type StudioTab = 'preview' | 'audit' | 'export';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

export type PreviewPage = 'home' | 'post' | 'category' | 'error404';

export interface AdvancedFeaturesConfig {
  readingProgressBar: boolean;
  autoTableOfContents: boolean;
  smartRoyalLoader: boolean;
  whatsappTelegramBar: boolean;
  sarkariBreakingTicker: boolean;
  copyCodeShortcodes: boolean;
  clsSafeAdSlots: boolean;
  seoSchemaBooster: boolean;
}

export interface ThemeConfig {
  blogName: string;
  blogTagline: string;
  blogUrl: string;
  heroTitle: string;
  heroCaption: string;
  headerBgColor: string;
  accentColor: string;
  menuBgColor: string;
  footerBgColor: string;
  whatsappNumber: string;
  telegramHandle: string;
  adsensePubId: string;
  darkModeDefault: boolean;
  heroStyle?: 'aqua-crystal' | 'brand-gradient';
  mascotEnabled?: boolean;
  mascotFps?: number;
  customMascotGifUrl?: string;
  features: AdvancedFeaturesConfig;
}

export interface PreviewPost {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readMinutes: number;
  commentsCount: number;
  author: string;
  thumbnail: string;
  badge?: string;
  sections: {
    id: string;
    heading: string;
    paragraphs: string[];
    codeSnippet?: {
      label: string;
      code: string;
    };
    keyPoints?: string[];
  }[];
}

export type AuditSeverity = 'critical' | 'bug' | 'seo' | 'strength';

export interface AuditItem {
  id: string;
  severity: AuditSeverity;
  titleEn: string;
  titleHi: string;
  summaryHi: string;
  location: string;
  beforeCode?: string;
  afterCode?: string;
  status: 'fixed' | 'preserved';
}

export interface FutureSuggestion {
  id: string;
  title: string;
  titleHi: string;
  impact: 'High' | 'Medium';
  descriptionHi: string;
  implementationHint: string;
}
