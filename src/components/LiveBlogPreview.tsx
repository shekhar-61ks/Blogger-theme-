import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  List,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Printer,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Ticket,
  User,
  X,
} from 'lucide-react';
import {
  CATEGORY_STRIP_ITEMS,
  ECARD_PRINT_SPECS,
  HIGHLIGHTED_TINT_CARDS,
  MOD_APK_CATALOG,
  PREVIEW_POSTS,
  SARKARI_BOARD_COLUMNS,
  USER_ASSETS,
} from '../data/templateAudit';
import { PreviewPage, PreviewPost, PreviewViewport, ThemeConfig } from '../types/template';
import { MascotState } from '../utils/mascotFrameEngine';
import { MascotFrameRenderer } from './MascotFrameRenderer';

export type PreviewMascotDemoMode = 'auto' | 'idle' | 'powerup' | 'flight' | 'genie' | 'book' | 'scissor';

interface LiveBlogPreviewProps {
  config: ThemeConfig;
  viewport: PreviewViewport;
  previewPage: PreviewPage;
  onChangePreviewPage: (page: PreviewPage) => void;
  previewDark: boolean;
  onTogglePreviewDark: () => void;
  loaderNonce: number;
  mascotDemoCommand?: { id: number; mode: PreviewMascotDemoMode } | null;
}

interface ClickReactionState {
  type: MascotState;
  x: number;
  y: number;
  label: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
}

export const LiveBlogPreview: React.FC<LiveBlogPreviewProps> = ({
  config,
  viewport,
  previewPage,
  onChangePreviewPage,
  previewDark,
  onTogglePreviewDark,
  loaderNonce,
  mascotDemoCommand,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const heroSearchWrapRef = useRef<HTMLDivElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<SparkParticle[]>([]);
  const pendingActionTimerRef = useRef<number | null>(null);
  const hasPlayedInitialLoaderRef = useRef<boolean>(false);

  const [selectedPostId, setSelectedPostId] = useState<string>(PREVIEW_POSTS[0].id);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [tocOpen, setTocOpen] = useState(true);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollTopPx, setScrollTopPx] = useState(0);
  const [scrollNorm, setScrollNorm] = useState(0);
  const [showBackTop, setShowBackTop] = useState(false);
  const [heroSearchInput, setHeroSearchInput] = useState('');
  const [heroSearchFocused, setHeroSearchFocused] = useState(false);
  const [selectedSpecId, setSelectedSpecId] = useState<string>(ECARD_PRINT_SPECS[0].id);

  // Subscribe & Contact form states
  const [subEmail, setSubEmail] = useState('');
  const [subSubmitted, setSubSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSent, setContactSent] = useState(false);

  // Redesigned Animated Superhero Reloading Screen
  const [showLoader, setShowLoader] = useState(false);
  const [loaderPct, setLoaderPct] = useState(0);

  // Subtle 3D hero depth parallax & 30-frame FPS engine
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });
  const [frameTick, setFrameTick] = useState<number>(1);
  const [forcedDemoMode, setForcedDemoMode] = useState<PreviewMascotDemoMode>('auto');
  const [geniePoofNonce, setGeniePoofNonce] = useState<number>(0);
  const [clickReaction, setClickReaction] = useState<ClickReactionState | null>(null);

  const mascotEnabled = config.mascotEnabled ?? true;
  const mascotFps = Math.max(15, Math.min(24, config.mascotFps ?? 20));
  const isMascotHomepageActive = mascotEnabled && previewPage === 'home';

  // Run 15-24 FPS 30-Frame GIF Engine when Homepage is visible or Loader is playing
  useEffect(() => {
    if (!isMascotHomepageActive && !showLoader) return;
    const ms = Math.round(1000 / mascotFps);
    const id = window.setInterval(() => {
      setFrameTick((t) => (t >= 30 ? 1 : t + 1));
    }, ms);
    return () => window.clearInterval(id);
  }, [isMascotHomepageActive, showLoader, mascotFps]);

  // Launch Redesigned Superhero Preloader on initial load or when Test Loader is clicked
  useEffect(() => {
    const isInitialHome = !hasPlayedInitialLoaderRef.current && previewPage === 'home';
    if (loaderNonce === 0 && !isInitialHome) return;
    if (!config.features.smartRoyalLoader) {
      setShowLoader(false);
      return;
    }
    hasPlayedInitialLoaderRef.current = true;
    setShowLoader(true);
    setLoaderPct(0);
    const id = window.setInterval(() => {
      setLoaderPct((prev) => {
        const next = prev + 8;
        if (next >= 100) {
          window.clearInterval(id);
          window.setTimeout(() => setShowLoader(false), 340);
          return 100;
        }
        return next;
      });
    }, 52);
    return () => window.clearInterval(id);
  }, [loaderNonce, config.features.smartRoyalLoader, previewPage]);

  // Handle Studio Demo Triggers
  useEffect(() => {
    if (!mascotDemoCommand || mascotDemoCommand.id === 0) return;
    const { mode } = mascotDemoCommand;
    if (mode === 'auto' || mode === 'idle' || mode === 'powerup') {
      setForcedDemoMode(mode);
      setClickReaction(null);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (mode === 'flight') {
      setForcedDemoMode('auto');
      setClickReaction(null);
      scrollContainerRef.current?.scrollTo({ top: 420, behavior: 'smooth' });
      return;
    }
    if (mode === 'genie') {
      setForcedDemoMode('auto');
      setClickReaction(null);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      setHeroSearchFocused(true);
      setGeniePoofNonce((n) => n + 1);
      heroSearchWrapRef.current?.querySelector('input')?.focus();
      return;
    }
    if (mode === 'book' || mode === 'scissor') {
      setForcedDemoMode(mode);
      const c = scrollContainerRef.current;
      const cw = c?.clientWidth || 720;
      const ch = c?.clientHeight || 520;
      setClickReaction({
        type: mode,
        x: Math.round(cw * 0.5),
        y: Math.round((c?.scrollTop || 0) + ch * 0.48),
        label: mode === 'book' ? 'Reading Sarkari Guide...' : 'Cutting CR80 e-Card...',
      });
      window.setTimeout(() => {
        setClickReaction(null);
        setForcedDemoMode('auto');
      }, 1900);
    }
  }, [mascotDemoCommand]);

  // Mouse & Touch Magic Stardust Particle Canvas
  useEffect(() => {
    if (!isMascotHomepageActive) return;
    let rafId = 0;
    const renderParticles = () => {
      const canvas = particleCanvasRef.current;
      const container = scrollContainerRef.current;
      if (canvas && container) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, w, h);
          const list = particlesRef.current;
          for (let i = list.length - 1; i >= 0; i--) {
            const p = list[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life += 1;
            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            if (alpha <= 0) {
              list.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * (0.5 + alpha * 0.6), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      rafId = window.requestAnimationFrame(renderParticles);
    };
    rafId = window.requestAnimationFrame(renderParticles);
    return () => window.cancelAnimationFrame(rafId);
  }, [isMascotHomepageActive]);

  const spawnMagicSparks = (x: number, y: number, count = 4, burst = false) => {
    if (!isMascotHomepageActive) return;
    const palette = ['#38bdf8', '#fde047', '#2dd4bf', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = burst ? 1.4 + Math.random() * 2.6 : 0.4 + Math.random() * 1.1;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (burst ? 0.5 : 0.25),
        r: burst ? 2.8 + Math.random() * 2.4 : 1.8 + Math.random() * 1.8,
        life: 0,
        maxLife: burst ? 36 : 24,
        color: palette[i % palette.length],
      });
    }
    if (particlesRef.current.length > 90) {
      particlesRef.current.splice(0, particlesRef.current.length - 90);
    }
  };

  const activePost: PreviewPost = useMemo(
    () => PREVIEW_POSTS.find((p) => p.id === selectedPostId) || PREVIEW_POSTS[0],
    [selectedPostId]
  );

  const filteredPosts = useMemo(() => {
    return PREVIEW_POSTS.filter((p) => {
      const catMatch =
        activeCategory === 'All' ||
        p.category.toLowerCase() === activeCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [activeCategory, searchQuery]);

  const heroLiveMatches = useMemo(() => {
    const q = heroSearchInput.trim().toLowerCase();
    if (!q) return [];
    return PREVIEW_POSTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [heroSearchInput]);

  const handlePreviewScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const top = el.scrollTop;
    const max = el.scrollHeight - el.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
    setScrollTopPx(top);
    setScrollNorm(ratio);
    setShowBackTop(top > 240);
    setScrollProgress(Math.round(ratio * 100));
  };

  const openPost = (postId: string) => {
    setSelectedPostId(postId);
    onChangePreviewPage('post');
    setSearchOpen(false);
    setHeroSearchFocused(false);
    setMobileMenuOpen(false);
    setClickReaction(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectCategory = (cat: string) => {
    setActiveCategory(cat);
    onChangePreviewPage(cat === 'All' ? 'home' : 'category');
    setMobileMenuOpen(false);
    setClickReaction(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getMascotReactionForLabel = (label: string, titleHint = ''): { state: MascotState; hint: string } => {
    const low = `${label} ${titleHint}`.toLowerCase();
    if (low.includes('sarkari') || low.includes('job') || low.includes('result') || low.includes('admit')) {
      return { state: 'book', hint: 'Reading Sarkari Updates...' };
    }
    if (low.includes('card') || low.includes('crop') || low.includes('cafe') || low.includes('aadhar')) {
      return { state: 'scissor', hint: 'Trimming e-Card Edges...' };
    }
    if (low.includes('passbook') || low.includes('ippb')) {
      return { state: 'passbook', hint: 'Stamping Passbook...' };
    }
    if (low.includes('apk') || low.includes('mod')) {
      return { state: 'apk', hint: 'Verifying Utility APK...' };
    }
    if (low.includes('store') || low.includes('paid')) {
      return { state: 'store', hint: 'Packing Store Order...' };
    }
    if (low.includes('video') || low.includes('capcut')) {
      return { state: 'video', hint: 'Syncing Reel Cut...' };
    }
    return { state: 'book', hint: 'Opening Resource...' };
  };

  const triggerElementMascotReaction = (
    el: HTMLElement | null,
    label: string,
    titleHint: string,
    proceed: () => void
  ) => {
    if (!isMascotHomepageActive || !el || !scrollContainerRef.current) {
      proceed();
      return;
    }
    // Second click skips waiting immediately
    if (pendingActionTimerRef.current) {
      window.clearTimeout(pendingActionTimerRef.current);
      pendingActionTimerRef.current = null;
      setClickReaction(null);
      proceed();
      return;
    }

    const container = scrollContainerRef.current;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const relX = Math.max(48, Math.min(cRect.width - 48, eRect.left - cRect.left + eRect.width * 0.72));
    const relY = eRect.top - cRect.top + container.scrollTop + 14;
    const { state, hint } = getMascotReactionForLabel(label, titleHint);

    spawnMagicSparks(eRect.left - cRect.left + eRect.width * 0.5, eRect.top - cRect.top + eRect.height * 0.4, 14, true);
    setClickReaction({ type: state, x: relX, y: relY, label: hint });

    pendingActionTimerRef.current = window.setTimeout(() => {
      pendingActionTimerRef.current = null;
      setClickReaction(null);
      proceed();
    }, 740);
  };

  const handleCopySnippet = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 1800);
  };

  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';
  const isCompact = isMobile || isTablet;

  const frameWidthClass =
    viewport === 'mobile'
      ? 'w-[390px]'
      : viewport === 'tablet'
        ? 'w-[768px]'
        : 'w-full';

  const isAquaCrystal = (config.heroStyle ?? 'aqua-crystal') === 'aqua-crystal';
  const isAquaLight = isAquaCrystal && !previewDark;

  // Color tokens & frosted glass surfaces synced for Light (Icy White + Aqua) and Dark (Midnight Obsidian + Cyan)
  const surfaceBg = previewDark
    ? isAquaCrystal
      ? '#060a13'
      : '#080e1d'
    : isAquaCrystal
      ? '#edf6ff'
      : '#eef3f9';
  const cardBg = previewDark
    ? isAquaCrystal
      ? 'rgba(13, 21, 38, 0.78)'
      : 'rgba(20, 30, 50, 0.72)'
    : isAquaCrystal
      ? 'rgba(255, 255, 255, 0.86)'
      : 'rgba(255, 255, 255, 0.78)';
  const subtleBg = previewDark
    ? isAquaCrystal
      ? 'rgba(15, 23, 42, 0.85)'
      : 'rgba(15, 23, 42, 0.64)'
    : isAquaCrystal
      ? 'rgba(235, 247, 255, 0.78)'
      : 'rgba(248, 250, 252, 0.72)';
  const borderCol = previewDark
    ? isAquaCrystal
      ? 'rgba(56, 189, 248, 0.24)'
      : 'rgba(255, 255, 255, 0.14)'
    : isAquaCrystal
      ? 'rgba(56, 189, 248, 0.34)'
      : 'rgba(255, 255, 255, 0.85)';
  const glassRingCol = previewDark
    ? isAquaCrystal
      ? 'rgba(56, 189, 248, 0.22)'
      : 'rgba(148, 163, 184, 0.18)'
    : isAquaCrystal
      ? 'rgba(14, 165, 233, 0.15)'
      : 'rgba(15, 23, 42, 0.08)';
  const glassShadow = previewDark
    ? isAquaCrystal
      ? '0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(56, 189, 248, 0.16)'
      : '0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
    : isAquaCrystal
      ? '0 12px 32px rgba(14, 165, 233, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.96)'
      : '0 10px 28px rgba(15, 23, 42, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)';
  const headingText = previewDark ? '#f8fafc' : '#0f172a';
  const bodyText = previewDark ? '#cbd5e1' : '#334155';
  const mutedText = previewDark ? '#94a3b8' : '#64748b';

  // All-device sticky portrait pin travel & PeachWeb-style curved flight coordinates
  const pinTravelLimit = isMobile ? 55 : isTablet ? 70 : 85;
  const stickyPhotoY = Math.min(Math.max(scrollTopPx, 0), pinTravelLimit);
  const isFlightActive =
    isMascotHomepageActive &&
    !clickReaction &&
    !heroSearchFocused &&
    (scrollTopPx > 45 || forcedDemoMode === 'powerup' || forcedDemoMode === 'flight');

  const flightState: MascotState =
    forcedDemoMode === 'powerup'
      ? 'powerup'
      : forcedDemoMode === 'flight'
        ? 'flight'
        : scrollTopPx < 130
          ? 'powerup'
          : 'flight';

  const flightWaveX = Math.sin(scrollNorm * Math.PI * 3.4);
  const flightScale = 1 + Math.sin(scrollNorm * Math.PI * 3) * 0.14;
  const flightFlipLeft = Math.cos(scrollNorm * Math.PI * 3.4) < 0;
  // Dynamically alternates BEHIND/UNDER cards (z-14) and OVER gaps/edges (z-32)
  const flightWeaveBehind = Math.sin(scrollNorm * Math.PI * 4.2) < 0;
  const flightZIndex = flightWeaveBehind ? 14 : 32;
  const flightMascotSize = isMobile ? 64 : isTablet ? 82 : 98;
  const flightLeftPct = 50 + flightWaveX * (isMobile ? 28 : 34);
  const flightViewportTopPx =
    (isMobile ? 165 : isTablet ? 195 : 225) + Math.cos(scrollNorm * Math.PI * 2.6) * 42;

  const tickerItems = [
    { id: 'post-sarkari-job', text: 'UP Police & SSC MTS Online Form 2026 — Apply Now' },
    { id: 'post-ecard', text: 'e-Card Cutter All-In-One Photoshop Action (1-Click PVC)' },
    { id: 'post-ippb', text: 'IPPB Passbook Print Format Tool — Free Cyber Cafe Pack' },
    { id: 'post-capcut', text: 'Trending CapCut 4K Smooth Slow-Mo Reels Presets' },
  ];

  return (
    <div className="flex flex-col items-center w-full h-full">
      <div
        className={`${frameWidthClass} max-w-full relative rounded-2xl border border-slate-300/80 shadow-xl overflow-hidden transition-all duration-300 flex flex-col`}
        style={{
          height: 'calc(100vh - 134px)',
          minHeight: '580px',
          backgroundColor: surfaceBg,
          color: bodyText,
        }}
      >
        {/* Reading Progress Bar */}
        {config.features.readingProgressBar && previewPage === 'post' && (
          <div className="w-full h-1 bg-transparent z-40 shrink-0">
            <div
              className="h-full transition-all duration-150"
              style={{
                width: `${scrollProgress}%`,
                backgroundColor: config.accentColor,
              }}
            />
          </div>
        )}

        {/* Brand-New Animated Superhero Reloading Screen */}
        {showLoader && (
          <div
            className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 overflow-hidden backdrop-blur-2xl"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(127, 29, 29, 0.92) 0%, rgba(15, 23, 42, 0.96) 58%, rgba(4, 7, 15, 0.99) 100%)',
            }}
          >
            {/* Curtain Parting Glint Halves when hitting 100% */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 pointer-events-none transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, rgba(14,165,233,0.10), transparent)',
                transform: loaderPct >= 100 ? 'translateX(-100%)' : 'translateX(0)',
              }}
            />
            <div
              className="absolute inset-y-0 right-0 w-1/2 pointer-events-none transition-transform duration-300"
              style={{
                background: 'linear-gradient(270deg, rgba(14,165,233,0.10), transparent)',
                transform: loaderPct >= 100 ? 'translateX(100%)' : 'translateX(0)',
              }}
            />

            {/* Orbiting Golden Magic Rings & Rocket Power-Up Photo Stage */}
            <div className="relative w-52 h-52 flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full border-2 border-transparent animate-kashyap-spin"
                style={{
                  borderTopColor: '#fde047',
                  borderRightColor: 'rgba(56, 189, 248, 0.7)',
                  borderBottomColor: '#b45309',
                }}
              />
              <div
                className="absolute inset-4 rounded-full border border-dashed border-amber-300/45"
                style={{ animation: 'kashyap-spin 5s linear infinite reverse' }}
              />
              <div
                className="transition-all duration-300 flex items-center justify-center"
                style={{
                  transform:
                    loaderPct >= 92
                      ? 'translate3d(0, -140px, 0) scale(0.75)'
                      : 'translate3d(0, 0, 0) scale(1)',
                  opacity: loaderPct >= 98 ? 0 : 1,
                }}
              >
                <MascotFrameRenderer
                  photoUrl={USER_ASSETS.heroUrl}
                  customGifUrl={config.customMascotGifUrl}
                  state={
                    loaderPct < 28
                      ? 'idle'
                      : loaderPct < 62
                        ? 'powerup'
                        : 'flight'
                  }
                  frameIndex={
                    loaderPct < 28
                      ? ((frameTick - 1) % 6) + 1
                      : loaderPct < 62
                        ? ((frameTick - 1) % 6) + 7
                        : ((frameTick - 1) % 6) + 13
                  }
                  sizePx={116}
                  showFrameHalo={true}
                />
              </div>
            </div>

            <div className="font-display-serif text-xl sm:text-2xl font-bold tracking-[0.22em] text-amber-300 mt-4 text-center">
              {config.blogName.toUpperCase()}
            </div>
            <div className="text-[11px] font-semibold text-sky-300/90 mt-1">
              {loaderPct < 30
                ? 'Syncing Portrait Aura...'
                : loaderPct < 65
                  ? 'Activating Royal Crown & Cape...'
                  : 'Launching Digital Hub...'}
            </div>
            <div className="text-white text-xs font-extrabold mt-2 tabular-nums">
              {loaderPct}%
            </div>
            <div className="w-48 h-1.5 rounded-full bg-white/15 mt-2 overflow-hidden border border-white/10">
              <div
                className="h-full transition-all duration-75 rounded-full"
                style={{
                  width: `${loaderPct}%`,
                  background: 'linear-gradient(90deg, #38bdf8, #fde047)',
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowLoader(false)}
              className="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-amber-200 border border-amber-200/30 bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
            >
              Skip Intro
            </button>
          </div>
        )}

        {/* Search Overlay Modal */}
        {searchOpen && (
          <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-start justify-center pt-20 px-4">
            <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-5 shadow-2xl animate-fade-up">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Search Posts &amp; Cyber Tools
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (previewPage === 'post') onChangePreviewPage('home');
                  }}
                  placeholder="Search Sarkari Job, e-Card Cutter, Passbook..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800 text-white border border-slate-700 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div className="mt-3 max-h-56 overflow-y-auto divide-y divide-slate-800">
                {filteredPosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => openPost(post.id)}
                    className="w-full text-left py-2.5 px-2 hover:bg-slate-800/70 rounded flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <span className="text-sm text-slate-100 font-medium truncate">
                      {post.title}
                    </span>
                    <span className="text-xs text-amber-400 shrink-0">{post.category}</span>
                  </button>
                ))}
                {filteredPosts.length === 0 && (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    No matching posts found. Try &ldquo;Sarkari&rdquo; or &ldquo;Card&rdquo;.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Share Modal */}
        {shareModalOpen && (
          <div className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div
              className="w-full max-w-sm rounded-2xl border p-5 shadow-2xl animate-fade-up"
              style={{ backgroundColor: cardBg, borderColor: borderCol }}
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-base" style={{ color: headingText }}>
                  Share This Post
                </h4>
                <button
                  type="button"
                  onClick={() => setShareModalOpen(false)}
                  className="p-1 rounded hover:opacity-75 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5 mb-4">
                <a
                  href="#whatsapp"
                  onClick={(e) => {
                    e.preventDefault();
                    setShareModalOpen(false);
                  }}
                  className="py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold text-center transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href="#telegram"
                  onClick={(e) => {
                    e.preventDefault();
                    setShareModalOpen(false);
                  }}
                  className="py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold text-center transition-colors"
                >
                  Telegram
                </a>
                <a
                  href="#facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    setShareModalOpen(false);
                  }}
                  className="py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold text-center transition-colors"
                >
                  Facebook
                </a>
              </div>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={`${config.blogUrl}2026/03/${activePost.id}.html`}
                  className="flex-1 px-3 py-2 rounded-lg border text-xs font-code"
                  style={{
                    backgroundColor: subtleBg,
                    borderColor: borderCol,
                    color: bodyText,
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `${config.blogUrl}2026/03/${activePost.id}.html`
                    );
                    setCopiedShareLink(true);
                    setTimeout(() => setCopiedShareLink(false), 1600);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer shrink-0 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: config.headerBgColor }}
                >
                  {copiedShareLink ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="absolute inset-0 z-40 flex">
            <div
              className="w-64 h-full p-4 flex flex-col justify-between shadow-2xl"
              style={{ backgroundColor: config.menuBgColor, color: '#ffffff' }}
            >
              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                  <span className="font-bold text-sm">{config.blogName}</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 text-slate-300 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <nav className="flex flex-col gap-1 text-sm">
                  <button
                    type="button"
                    onClick={() => selectCategory('All')}
                    className="text-left px-3 py-2 rounded-lg hover:bg-white/10 font-semibold cursor-pointer"
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => selectCategory('Sarkari Job')}
                    className="text-left px-3 py-2 rounded-lg hover:bg-white/10 font-semibold cursor-pointer"
                  >
                    Naukari Notification
                  </button>
                  <button
                    type="button"
                    onClick={() => selectCategory('Cyber Cafe Tools')}
                    className="text-left px-3 py-2 rounded-lg hover:bg-white/10 font-semibold cursor-pointer"
                  >
                    Cyber Cafe Tools
                  </button>
                  <button
                    type="button"
                    onClick={() => selectCategory('Online Store')}
                    className="text-left px-3 py-2 rounded-lg hover:bg-white/10 font-semibold cursor-pointer"
                  >
                    Online Store
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onChangePreviewPage('error404');
                    }}
                    className="text-left px-3 py-2 rounded-lg hover:bg-white/10 font-semibold cursor-pointer"
                  >
                    404 Error Page
                  </button>
                </nav>
              </div>
              <div className="text-xs text-slate-400">
                WhatsApp: +{config.whatsappNumber}
              </div>
            </div>
            <div
              className="flex-1 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
          </div>
        )}

        {/* Mouse/Touch Magic Stardust Particle Canvas (Homepage Only) */}
        {isMascotHomepageActive && (
          <canvas
            ref={particleCanvasRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[35]"
          />
        )}

        {/* Scrollable Blog Viewport with Subtle Ambient Glass Mesh */}
        <div
          ref={scrollContainerRef}
          onScroll={handlePreviewScroll}
          onMouseMove={(e) => {
            if (!isMascotHomepageActive) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = e.clientX - rect.left;
            const relY = e.clientY - rect.top;
            setHeroParallax({
              x: relX / rect.width - 0.5,
              y: relY / rect.height - 0.5,
            });
            if (Math.random() > 0.45) {
              spawnMagicSparks(relX, relY, 1, false);
            }
          }}
          onTouchMove={(e) => {
            if (!isMascotHomepageActive || !e.touches[0]) return;
            const rect = e.currentTarget.getBoundingClientRect();
            spawnMagicSparks(
              e.touches[0].clientX - rect.left,
              e.touches[0].clientY - rect.top,
              2,
              false
            );
          }}
          onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
          className="flex-1 overflow-y-auto relative scroll-smooth"
          style={{
            background: previewDark
              ? isAquaCrystal
                ? `radial-gradient(circle at 14% 20%, rgba(56, 189, 248, 0.16) 0%, transparent 40%), radial-gradient(circle at 86% 60%, rgba(16, 185, 129, 0.10) 0%, transparent 42%), ${surfaceBg}`
                : `radial-gradient(circle at 12% 24%, ${config.headerBgColor}24 0%, transparent 42%), radial-gradient(circle at 88% 58%, ${config.accentColor}1c 0%, transparent 42%), ${surfaceBg}`
              : isAquaCrystal
                ? `radial-gradient(circle at 10% 18%, rgba(56, 189, 248, 0.16) 0%, transparent 44%), radial-gradient(circle at 90% 56%, rgba(16, 185, 129, 0.10) 0%, transparent 44%), ${surfaceBg}`
                : `radial-gradient(circle at 10% 22%, ${config.headerBgColor}14 0%, transparent 44%), radial-gradient(circle at 90% 54%, ${config.accentColor}16 0%, transparent 44%), ${surfaceBg}`,
          }}
        >
          {/* Floating PeachWeb-Style Scroll-Flight Mini Superhero (Weaves UNDER & OVER Cards via Dynamic z-index) */}
          {isFlightActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 transition-[z-index] duration-150"
              style={{
                zIndex: flightZIndex,
                left: `${flightLeftPct}%`,
                top: `${Math.round(scrollTopPx + flightViewportTopPx)}px`,
                transform: `translate(-50%, -50%) scale(${flightScale.toFixed(2)})`,
                opacity: flightWeaveBehind ? 0.92 : 1,
                willChange: 'transform, top, left',
              }}
            >
              <MascotFrameRenderer
                photoUrl={USER_ASSETS.heroUrl}
                customGifUrl={config.customMascotGifUrl}
                state={flightState}
                frameIndex={
                  flightState === 'powerup'
                    ? ((frameTick - 1) % 6) + 7
                    : ((frameTick - 1) % 6) + 13
                }
                sizePx={flightMascotSize}
                flipHorizontal={flightFlipLeft}
              />
            </div>
          )}

          {/* Click-Triggered Target Micro-Animation Mascot (Sarkari Book Read, e-Card Scissor Cut & Category Reactions) */}
          {isMascotHomepageActive && clickReaction && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-[38] flex flex-col items-center animate-fade-up"
              style={{
                left: `${clickReaction.x}px`,
                top: `${clickReaction.y}px`,
                transform: 'translate(-50%, -72%)',
              }}
            >
              <MascotFrameRenderer
                photoUrl={USER_ASSETS.heroUrl}
                customGifUrl={config.customMascotGifUrl}
                state={clickReaction.type}
                frameIndex={
                  clickReaction.type === 'book'
                    ? ((frameTick - 1) % 4) + 23
                    : clickReaction.type === 'scissor'
                      ? ((frameTick - 1) % 4) + 27
                      : ((frameTick - 1) % 6) + 13
                }
                sizePx={isMobile ? 76 : 94}
              />
              <span className="mt-1 px-2.5 py-0.5 rounded-md bg-slate-900/90 text-sky-200 border border-sky-400/50 text-[10px] font-bold shadow-lg whitespace-nowrap">
                {clickReaction.label}
              </span>
            </div>
          )}
          {/* Sticky Frosted Glass Header */}
          <header
            className="sticky top-0 z-30 shadow-md backdrop-blur-xl"
            style={{
              backgroundColor: `${config.menuBgColor}eb`,
              borderBottom: isAquaCrystal
                ? '1px solid rgba(56, 189, 248, 0.24)'
                : '1px solid rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
            }}
          >
            <div className="max-w-[1140px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {isCompact && (
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(true)}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                    aria-label="Open Mobile Menu"
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => selectCategory('All')}
                  className="flex items-center gap-2.5 text-left cursor-pointer min-w-0 group"
                >
                  <div className="h-9 w-9 rounded-lg bg-white/10 p-0.5 border border-white/15 shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={USER_ASSETS.logoUrl}
                      alt={config.blogName}
                      className="w-full h-full object-contain rounded transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="font-extrabold text-base tracking-tight text-white truncate">
                    {config.blogName}
                  </span>
                </button>

                {!isCompact && (
                  <nav className="flex items-center gap-1 ml-4 text-[13px] font-semibold">
                    <button
                      type="button"
                      onClick={() => selectCategory('All')}
                      className="px-3 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      Home
                    </button>

                    <div
                      className="relative"
                      onMouseEnter={() => setDropdownOpen(true)}
                      onMouseLeave={() => setDropdownOpen(false)}
                    >
                      <button
                        type="button"
                        onClick={() => selectCategory('Sarkari Job')}
                        className="px-3 py-1.5 rounded-lg hover:bg-white/10 flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        Naukari Notification
                        <ChevronDown
                          className={`w-3.5 h-3.5 opacity-75 transition-transform duration-200 ${
                            dropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {dropdownOpen && (
                        <div
                          className="absolute top-full left-0 w-48 rounded-xl border shadow-xl p-1.5 z-50 animate-fade-up"
                          style={{ backgroundColor: cardBg, borderColor: borderCol }}
                        >
                          {['Sarkari Job', 'Cyber Cafe Tools', 'Online Store'].map((lbl) => (
                            <button
                              key={lbl}
                              type="button"
                              onClick={() => {
                                setDropdownOpen(false);
                                selectCategory(lbl);
                              }}
                              className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:bg-slate-500/10 cursor-pointer transition-colors"
                              style={{ color: headingText }}
                            >
                              {lbl}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => selectCategory('Cyber Cafe Tools')}
                      className="px-3 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      Cyber Cafe Tools
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCategory('Online Store')}
                      className="px-3 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      Online Store
                    </button>
                    <button
                      type="button"
                      onClick={() => selectCategory('CapCut Template')}
                      className="px-3 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      Video Editor
                    </button>
                  </nav>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="w-9 h-9 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Search Blog"
                  title="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePreviewDark}
                  className="w-9 h-9 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                  aria-label="Toggle Dark Mode"
                  title="Dark / Light Mode"
                >
                  {previewDark ? (
                    <Sun className="w-4 h-4 text-amber-300" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Smooth Continuous Marquee Breaking Ticker */}
            {config.features.sarkariBreakingTicker && (
              <div className="border-t border-white/10 bg-black/25 py-1.5 px-4 overflow-hidden">
                <div className="max-w-[1140px] mx-auto flex items-center gap-3 overflow-hidden">
                  <span
                    className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-white shrink-0 inline-flex items-center gap-1.5"
                    style={{ backgroundColor: config.accentColor }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    Live Alerts
                  </span>
                  <div className="flex-1 overflow-hidden">
                    <div className="animate-ticker gap-8 text-xs text-slate-200">
                      {[...tickerItems, ...tickerItems].map((item, idx) => (
                        <button
                          key={`${item.id}-${idx}`}
                          type="button"
                          onClick={() => openPost(item.id)}
                          className="hover:text-amber-300 cursor-pointer whitespace-nowrap inline-flex items-center gap-2 transition-colors"
                        >
                          <span>{item.text}</span>
                          <span className="opacity-30">•</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </header>

          {/* 404 Page View */}
          {previewPage === 'error404' ? (
            <div className="max-w-[760px] mx-auto px-4 py-16 text-center animate-fade-up">
              <div
                className="rounded-2xl border p-10 shadow-sm"
                style={{ backgroundColor: cardBg, borderColor: borderCol }}
              >
                <div
                  className="text-7xl font-extrabold mb-3 tabular-nums"
                  style={{ color: config.headerBgColor }}
                >
                  404
                </div>
                <h2 className="text-xl font-bold mb-2" style={{ color: headingText }}>
                  पेज नहीं मिला — There is nothing here
                </h2>
                <p className="text-sm mb-6" style={{ color: mutedText }}>
                  आप जिस लिंक को खोज रहे हैं वह हटाया जा चुका है या URL बदल दिया गया है।
                </p>
                <button
                  type="button"
                  onClick={() => selectCategory('All')}
                  className="px-5 py-2.5 rounded-lg text-sm font-bold text-white cursor-pointer transition-transform hover:-translate-y-0.5"
                  style={{ backgroundColor: config.accentColor }}
                >
                  होमपेज पर वापस जाएं
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Hero Wave + Category Strip + 3 Cards (Homepage / Category) */}
              {(previewPage === 'home' || previewPage === 'category') && (
                <>
                  {previewPage === 'home' && (
                    <section
                      onMouseMove={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = (e.clientX - rect.left) / rect.width - 0.5;
                        const y = (e.clientY - rect.top) / rect.height - 0.5;
                        setHeroParallax({ x, y });
                      }}
                      onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
                      className={`relative pt-8 sm:pt-10 pb-24 sm:pb-28 overflow-hidden ${
                        isAquaLight ? 'text-slate-900' : 'text-white'
                      }`}
                      style={{
                        background: isAquaCrystal
                          ? previewDark
                            ? 'radial-gradient(circle at 75% 34%, rgba(56, 189, 248, 0.24) 0%, transparent 48%), radial-gradient(circle at 20% 70%, rgba(16, 185, 129, 0.12) 0%, transparent 44%), linear-gradient(135deg, #0b1326 0%, #070b14 100%)'
                            : 'radial-gradient(circle at 76% 36%, rgba(56, 189, 248, 0.28) 0%, transparent 48%), radial-gradient(circle at 18% 78%, rgba(16, 185, 129, 0.10) 0%, transparent 42%), linear-gradient(135deg, #ffffff 0%, #f0f9ff 50%, #d4eeff 100%)'
                          : `radial-gradient(circle at 74% 38%, rgba(255,255,255,0.16) 0%, transparent 48%), linear-gradient(135deg, ${config.headerBgColor} 0%, ${config.menuBgColor} 100%)`,
                      }}
                    >
                      {/* Glossy Frosted-Glass Watermark Cards + 3D Translucent Glass Bubbles (Behind Copy & Portrait Layer) */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none select-none z-[2] overflow-hidden"
                        style={{
                          transform: `translate3d(${heroParallax.x * -12}px, ${
                            heroParallax.y * -8 - Math.min(scrollTopPx * 0.22, 60)
                          }px, 0)`,
                          transition: scrollTopPx > 0 ? 'none' : 'transform 0.25s ease-out',
                        }}
                      >
                        {/* Floating 3D Water Bubbles for Aqua Crystal Depth */}
                        {isAquaCrystal && (
                          <>
                            <div
                              className="absolute left-[18%] top-[14%] w-10 h-10 rounded-full animate-float-chip"
                              style={{
                                background:
                                  'radial-gradient(circle at 32% 30%, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.45) 45%, rgba(56,189,248,0.18) 100%)',
                                border: '1px solid rgba(255,255,255,0.85)',
                                boxShadow: '0 8px 20px rgba(14,165,233,0.14)',
                              }}
                            />
                            <div
                              className="absolute left-[56%] top-[22%] w-6 h-6 rounded-full animate-float-chip"
                              style={{
                                animationDelay: '1.8s',
                                background:
                                  'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.95) 0%, rgba(125,211,252,0.5) 55%, rgba(14,165,233,0.15) 100%)',
                                border: '1px solid rgba(255,255,255,0.8)',
                              }}
                            />
                            <div
                              className="hidden sm:block absolute right-[10%] top-[16%] w-12 h-12 rounded-full animate-float-chip"
                              style={{
                                animationDelay: '0.9s',
                                background:
                                  'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.92) 0%, rgba(167,243,208,0.35) 50%, rgba(56,189,248,0.18) 100%)',
                                border: '1px solid rgba(255,255,255,0.85)',
                                boxShadow: '0 8px 24px rgba(14,165,233,0.15)',
                              }}
                            />
                            <div
                              className="absolute left-[31%] bottom-[22%] w-7 h-7 rounded-full animate-float-chip"
                              style={{
                                animationDelay: '2.5s',
                                background:
                                  'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.45) 55%, rgba(56,189,248,0.18) 100%)',
                                border: '1px solid rgba(255,255,255,0.8)',
                              }}
                            />
                          </>
                        )}

                        {/* Movie Ticket Glossy Card */}
                        <div
                          className={`absolute ${
                            isMobile ? 'left-[5%] bottom-[25%] scale-75' : 'left-[4%] bottom-[20%]'
                          } flex items-center gap-2 rounded-2xl px-3 py-2 border backdrop-blur-md animate-float-chip`}
                          style={
                            isAquaLight
                              ? {
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.86), rgba(224,242,254,0.62))',
                                  borderColor: 'rgba(56, 189, 248, 0.42)',
                                  boxShadow:
                                    '0 10px 26px rgba(14,165,233,0.12), inset 0 1px 0 rgba(255,255,255,0.95)',
                                }
                              : {
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))',
                                  borderColor: 'rgba(255,255,255,0.25)',
                                  boxShadow:
                                    '0 8px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.35)',
                                }
                          }
                        >
                          <Ticket
                            className={`w-4 h-4 shrink-0 ${
                              isAquaLight ? 'text-sky-600' : 'text-white/80'
                            }`}
                          />
                          <div className="leading-tight">
                            <div
                              className={`text-[9px] font-extrabold uppercase tracking-wider ${
                                isAquaLight ? 'text-slate-900' : 'text-white/90'
                              }`}
                            >
                              Movie Ticket
                            </div>
                            <div
                              className={`text-[8px] ${
                                isAquaLight ? 'text-sky-700' : 'text-white/65'
                              }`}
                            >
                              Cinema Pass • VIP
                            </div>
                          </div>
                        </div>

                        {/* Passbook Print Glossy Card */}
                        <div
                          className={`absolute ${
                            isMobile ? 'right-[4%] top-[12%] scale-75' : 'left-[41%] top-[10%]'
                          } flex items-center gap-2 rounded-2xl px-3 py-2 border backdrop-blur-md animate-float-chip`}
                          style={
                            isAquaLight
                              ? {
                                  animationDelay: '1.3s',
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.88), rgba(224,242,254,0.64))',
                                  borderColor: 'rgba(56, 189, 248, 0.42)',
                                  boxShadow:
                                    '0 10px 26px rgba(14,165,233,0.12), inset 0 1px 0 rgba(255,255,255,0.95)',
                                }
                              : {
                                  animationDelay: '1.3s',
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))',
                                  borderColor: 'rgba(255,255,255,0.25)',
                                  boxShadow:
                                    '0 8px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.35)',
                                }
                          }
                        >
                          <BookOpen
                            className={`w-4 h-4 shrink-0 ${
                              isAquaLight ? 'text-emerald-600' : 'text-white/80'
                            }`}
                          />
                          <div className="leading-tight">
                            <div
                              className={`text-[9px] font-extrabold uppercase tracking-wider ${
                                isAquaLight ? 'text-slate-900' : 'text-white/90'
                              }`}
                            >
                              Passbook Print
                            </div>
                            <div
                              className={`text-[8px] ${
                                isAquaLight ? 'text-emerald-700' : 'text-white/65'
                              }`}
                            >
                              IPPB • 180 GSM
                            </div>
                          </div>
                        </div>

                        {/* Aadhaar e-Card Glossy Card */}
                        <div
                          className="hidden sm:flex absolute left-[45%] bottom-[26%] items-center gap-2 rounded-2xl px-3 py-2 border backdrop-blur-md animate-float-chip"
                          style={
                            isAquaLight
                              ? {
                                  animationDelay: '2.4s',
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.88), rgba(224,242,254,0.64))',
                                  borderColor: 'rgba(56, 189, 248, 0.42)',
                                  boxShadow:
                                    '0 10px 26px rgba(14,165,233,0.12), inset 0 1px 0 rgba(255,255,255,0.95)',
                                }
                              : {
                                  animationDelay: '2.4s',
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))',
                                  borderColor: 'rgba(255,255,255,0.25)',
                                  boxShadow:
                                    '0 8px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.35)',
                                }
                          }
                        >
                          <CreditCard
                            className={`w-4 h-4 shrink-0 ${
                              isAquaLight ? 'text-sky-600' : 'text-white/80'
                            }`}
                          />
                          <div className="leading-tight">
                            <div
                              className={`text-[9px] font-extrabold uppercase tracking-wider ${
                                isAquaLight ? 'text-slate-900' : 'text-white/90'
                              }`}
                            >
                              Aadhaar e-Card
                            </div>
                            <div
                              className={`text-[8px] ${
                                isAquaLight ? 'text-sky-700' : 'text-white/65'
                              }`}
                            >
                              CR80 PVC • 300 DPI
                            </div>
                          </div>
                        </div>

                        {/* Sarkari Job Glossy Card */}
                        <div
                          className="hidden sm:flex absolute right-[5%] bottom-[29%] items-center gap-2 rounded-2xl px-3 py-2 border backdrop-blur-md animate-float-chip"
                          style={
                            isAquaLight
                              ? {
                                  animationDelay: '0.7s',
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.88), rgba(224,242,254,0.64))',
                                  borderColor: 'rgba(56, 189, 248, 0.42)',
                                  boxShadow:
                                    '0 10px 26px rgba(14,165,233,0.12), inset 0 1px 0 rgba(255,255,255,0.95)',
                                }
                              : {
                                  animationDelay: '0.7s',
                                  background:
                                    'linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))',
                                  borderColor: 'rgba(255,255,255,0.25)',
                                  boxShadow:
                                    '0 8px 24px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.35)',
                                }
                          }
                        >
                          <Briefcase
                            className={`w-4 h-4 shrink-0 ${
                              isAquaLight ? 'text-emerald-600' : 'text-white/80'
                            }`}
                          />
                          <div className="leading-tight">
                            <div
                              className={`text-[9px] font-extrabold uppercase tracking-wider ${
                                isAquaLight ? 'text-slate-900' : 'text-white/90'
                              }`}
                            >
                              Sarkari Job
                            </div>
                            <div
                              className={`text-[8px] ${
                                isAquaLight ? 'text-emerald-700' : 'text-white/65'
                              }`}
                            >
                              Form &amp; Admit Card
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Hero Stage: Copy + Cyan-Glow Frosted Search Bar sit BEHIND Photo Layer (z-8 < z-15) */}
                      <div
                        className={`max-w-[1140px] mx-auto px-4 grid ${
                          isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-12 gap-6 items-end'
                        } relative`}
                      >
                        {/* Copy + Sleek Cyan-Glow Frosted Search Bar (Scrolls Up Behind Portrait) */}
                        <div
                          className={`${
                            isMobile ? 'relative z-[8] pb-2' : 'col-span-7 relative z-[8] pb-10'
                          } animate-fade-up`}
                        >
                          <h1
                            className={`${
                              isMobile
                                ? 'text-[22px]'
                                : isTablet
                                  ? 'text-[28px]'
                                  : 'text-[38px]'
                            } font-extrabold leading-[1.16] mb-3 text-balance ${
                              isAquaLight ? 'text-slate-900' : 'text-white drop-shadow-xs'
                            }`}
                          >
                            {config.heroTitle}
                          </h1>
                          <p
                            className={`text-xs sm:text-[15px] leading-relaxed mb-5 max-w-xl ${
                              isAquaLight ? 'text-slate-600' : 'text-white/90'
                            }`}
                          >
                            {config.heroCaption}
                          </p>

                          {/* Clean Cyan-Glow Frosted Search Bar + Mini Baby-Genie Perch + Live Suggestions */}
                          <div ref={heroSearchWrapRef} className="relative max-w-md z-[19]">
                            {/* Mini Baby-Genie Perched Directly Above Search Bar Edge */}
                            {isMascotHomepageActive && heroSearchFocused && !clickReaction && (
                              <div
                                key={geniePoofNonce}
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-[76px] right-4 z-[26] flex flex-col items-center animate-fade-up"
                              >
                                <MascotFrameRenderer
                                  photoUrl={USER_ASSETS.heroUrl}
                                  customGifUrl={config.customMascotGifUrl}
                                  state="genie"
                                  frameIndex={((frameTick - 1) % 4) + 19}
                                  sizePx={isMobile ? 64 : 74}
                                />
                              </div>
                            )}

                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                setHeroSearchFocused(true);
                                setGeniePoofNonce((n) => n + 1);
                                const r = heroSearchWrapRef.current?.getBoundingClientRect();
                                const c = scrollContainerRef.current?.getBoundingClientRect();
                                if (r && c) {
                                  spawnMagicSparks(
                                    r.right - c.left - 44,
                                    r.top - c.top - 12,
                                    16,
                                    true
                                  );
                                }
                                window.setTimeout(() => {
                                  setSearchQuery(heroSearchInput);
                                  setActiveCategory('All');
                                  setHeroSearchFocused(false);
                                  onChangePreviewPage('category');
                                  scrollContainerRef.current?.scrollTo({
                                    top: 320,
                                    behavior: 'smooth',
                                  });
                                }, 420);
                              }}
                              className="flex items-center gap-2 rounded-2xl p-1.5 pl-4 backdrop-blur-xl transition-all"
                              style={
                                isAquaLight
                                  ? {
                                      background:
                                        'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(224,242,254,0.85) 100%)',
                                      border: '1.5px solid #38bdf8',
                                      boxShadow:
                                        '0 10px 28px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(255, 255, 255, 1)',
                                    }
                                  : isAquaCrystal
                                    ? {
                                        background:
                                          'linear-gradient(135deg, rgba(15,23,42,0.82) 0%, rgba(12,24,48,0.72) 100%)',
                                        border: '1.5px solid rgba(56, 189, 248, 0.65)',
                                        boxShadow:
                                          '0 10px 28px rgba(14, 165, 233, 0.25), inset 0 1px 0 rgba(56, 189, 248, 0.25)',
                                      }
                                    : {
                                        background:
                                          'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.10) 100%)',
                                        border: '1px solid rgba(255, 255, 255, 0.42)',
                                        boxShadow:
                                          '0 10px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
                                      }
                              }
                            >
                              <Search
                                className={`w-4 h-4 shrink-0 ${
                                  isAquaLight ? 'text-sky-600' : 'text-white/80'
                                }`}
                              />
                              <input
                                type="text"
                                value={heroSearchInput}
                                onFocus={() => {
                                  setHeroSearchFocused(true);
                                  setGeniePoofNonce((n) => n + 1);
                                  const r = heroSearchWrapRef.current?.getBoundingClientRect();
                                  const c = scrollContainerRef.current?.getBoundingClientRect();
                                  if (r && c) {
                                    spawnMagicSparks(
                                      r.right - c.left - 44,
                                      r.top - c.top - 12,
                                      12,
                                      true
                                    );
                                  }
                                }}
                                onBlur={() => {
                                  window.setTimeout(() => setHeroSearchFocused(false), 240);
                                }}
                                onChange={(e) => {
                                  setHeroSearchInput(e.target.value);
                                  setHeroSearchFocused(true);
                                }}
                                placeholder="Search Sarkari Job, e-Card, Passbook..."
                                className={`w-full bg-transparent text-xs sm:text-sm focus:outline-none py-1.5 ${
                                  isAquaLight
                                    ? 'text-slate-900 placeholder-slate-400'
                                    : 'text-white placeholder-white/80'
                                }`}
                              />
                              {heroSearchInput && (
                                <button
                                  type="button"
                                  onClick={() => setHeroSearchInput('')}
                                  aria-label="Clear Search"
                                  className={`p-1 cursor-pointer ${
                                    isAquaLight
                                      ? 'text-slate-400 hover:text-slate-700'
                                      : 'text-white/75 hover:text-white'
                                  }`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="submit"
                                aria-label="Search Hero"
                                className="px-3.5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer transition-all shrink-0 shadow-xs hover:brightness-110"
                                style={
                                  isAquaCrystal
                                    ? {
                                        background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                                      }
                                    : {
                                        background: 'rgba(255,255,255,0.22)',
                                        border: '1px solid rgba(255,255,255,0.28)',
                                      }
                                }
                              >
                                Search
                              </button>
                            </form>

                            {/* Live Suggestions Frosted Dropdown */}
                            {heroSearchFocused && heroLiveMatches.length > 0 && (
                              <div
                                className="absolute left-0 right-0 top-full mt-2 rounded-2xl p-2 shadow-2xl backdrop-blur-2xl z-30"
                                style={{
                                  backgroundColor: previewDark
                                    ? 'rgba(13, 21, 38, 0.94)'
                                    : 'rgba(255, 255, 255, 0.95)',
                                  border: `1px solid ${borderCol}`,
                                }}
                              >
                                {heroLiveMatches.map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onMouseDown={(e) => {
                                      e.preventDefault();
                                      openPost(m.id);
                                    }}
                                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left hover:bg-sky-500/10 cursor-pointer transition-colors"
                                  >
                                    <span
                                      className="text-xs font-bold truncate"
                                      style={{ color: headingText }}
                                    >
                                      {m.title}
                                    </span>
                                    <span
                                      className="text-[10px] font-bold uppercase shrink-0"
                                      style={{ color: config.accentColor }}
                                    >
                                      {m.category}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Foreground Pure Transparent PNG Cutout (Opening Idle Lock inside Glowing Halo Ring; Hands Off to Flying Mascot on Scroll/Genie) */}
                        <div
                          className={`${
                            isMobile
                              ? 'max-w-[215px] mx-auto w-full -mb-20'
                              : 'col-span-5 -mb-24'
                          } relative z-[15] flex items-end justify-center self-end pointer-events-none transition-opacity duration-200`}
                          style={{
                            transform: `translate3d(${heroParallax.x * 12}px, ${
                              heroParallax.y * 8 + stickyPhotoY
                            }px, 0) rotateY(${(heroParallax.x * 8).toFixed(1)}deg)`,
                            opacity:
                              isFlightActive || (isMascotHomepageActive && heroSearchFocused) || Boolean(clickReaction)
                                ? 0.08
                                : 1,
                            transition: scrollTopPx > 0 ? 'opacity 0.2s ease' : 'transform 0.25s ease-out, opacity 0.2s ease',
                            willChange: 'transform, opacity',
                          }}
                        >
                          <MascotFrameRenderer
                            photoUrl={USER_ASSETS.heroUrl}
                            customGifUrl={config.customMascotGifUrl}
                            state={
                              forcedDemoMode === 'powerup'
                                ? 'powerup'
                                : 'idle'
                            }
                            frameIndex={
                              forcedDemoMode === 'powerup'
                                ? ((frameTick - 1) % 6) + 7
                                : ((frameTick - 1) % 6) + 1
                            }
                            sizePx={isMobile ? 205 : isTablet ? 250 : 300}
                            showFrameHalo={isMascotHomepageActive}
                          />
                        </div>
                      </div>

                      {/* Clean Sweeping 2-Layer Frosted Aqua / Surface Wave IN FRONT OF Portrait Bottom (z-20) */}
                      <div className="absolute left-0 -bottom-px w-full h-24 sm:h-28 pointer-events-none z-[20]">
                        <svg
                          viewBox="0 0 1440 120"
                          preserveAspectRatio="none"
                          className="absolute left-0 bottom-0 w-[104%] h-full animate-wave-drift"
                          style={{
                            fill: isAquaCrystal ? '#38bdf8' : '#ffffff',
                            opacity: isAquaCrystal ? 0.2 : 0.24,
                          }}
                        >
                          <path d="M0,48 C280,108 580,10 920,58 C1180,94 1340,42 1440,30 L1440,120 L0,120 Z" />
                        </svg>

                        <svg
                          viewBox="0 0 1440 120"
                          preserveAspectRatio="none"
                          className="absolute left-0 bottom-0 w-full h-[84%]"
                          style={{
                            fill: surfaceBg,
                            filter: isAquaLight
                              ? 'drop-shadow(0 -10px 24px rgba(14, 165, 233, 0.14))'
                              : 'drop-shadow(0 -10px 22px rgba(0, 0, 0, 0.18))',
                          }}
                        >
                          <path d="M0,58 C260,6 540,4 860,66 C1120,114 1300,74 1440,44 L1440,120 L0,120 Z" />
                        </svg>
                      </div>
                    </section>
                  )}

                  {/* 6 Frosted-Glass Horizontal Category Cards (Layered Depth: Alternating Cards sit at z-25 to Allow Under/Over Mascot Weaving) */}
                  <div
                    className={`max-w-[1040px] mx-auto px-4 relative z-[25] ${
                      previewPage === 'home' ? '-mt-6 sm:-mt-8' : 'mt-5'
                    }`}
                  >
                    <div
                      className={`grid gap-3 ${
                        isMobile
                          ? 'grid-cols-2'
                          : isTablet
                            ? 'grid-cols-3'
                            : 'grid-cols-6'
                      }`}
                    >
                      {CATEGORY_STRIP_ITEMS.map((item, idx) => {
                        const isSelected = activeCategory === item.label;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={(e) =>
                              triggerElementMascotReaction(
                                e.currentTarget,
                                item.label,
                                item.title,
                                () => selectCategory(item.label)
                              )
                            }
                            style={{
                              backgroundColor: cardBg,
                              borderColor: isSelected ? config.accentColor : borderCol,
                              boxShadow: glassShadow,
                              backdropFilter: 'blur(16px)',
                              animationDelay: `${idx * 45}ms`,
                            }}
                            className="group animate-fade-up rounded-2xl border px-3 py-2.5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer flex items-center gap-2.5"
                          >
                            <div
                              className="w-9 h-9 rounded-full p-1 shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 border"
                              style={{ backgroundColor: subtleBg, borderColor: glassRingCol }}
                            >
                              <img
                                src={item.image}
                                alt={item.title}
                                className="w-full h-full object-contain rounded-full"
                              />
                            </div>
                            <span
                              className="text-[11px] font-bold leading-tight line-clamp-2"
                              style={{ color: headingText }}
                            >
                              {item.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Highlighted Intro & 3 Frosted Spotlight Cards */}
                  {previewPage === 'home' && (
                    <div className="max-w-[1140px] mx-auto px-4 mt-6">
                      <div
                        className="rounded-2xl border p-5 mb-5 backdrop-blur-lg animate-fade-up"
                        style={{
                          backgroundColor: cardBg,
                          borderColor: borderCol,
                          boxShadow: glassShadow,
                        }}
                      >
                        <h2 className="text-lg font-bold mb-1.5" style={{ color: headingText }}>
                          Featured Highlighted Categories
                        </h2>
                        <p className="text-xs sm:text-sm leading-relaxed" style={{ color: mutedText }}>
                          {config.heroCaption}
                        </p>
                      </div>

                      <div
                        className={`grid gap-4 ${
                          isMobile ? 'grid-cols-1' : 'grid-cols-3'
                        }`}
                      >
                        {HIGHLIGHTED_TINT_CARDS.map((card, idx) => (
                          <button
                            key={card.id}
                            type="button"
                            onClick={(e) =>
                              triggerElementMascotReaction(
                                e.currentTarget,
                                card.label,
                                card.title,
                                () => selectCategory(card.label)
                              )
                            }
                            style={{
                              backgroundColor: cardBg,
                              borderColor: borderCol,
                              boxShadow: glassShadow,
                              backdropFilter: 'blur(16px)',
                              animationDelay: `${idx * 80}ms`,
                            }}
                            className={`relative ${
                              idx % 2 === 0 ? 'z-[24]' : 'z-[10]'
                            } group animate-fade-up rounded-2xl border overflow-hidden text-left transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl cursor-pointer`}
                          >
                            {/* Full Uncropped Media Stage with Soft Ambient Blur */}
                            <div
                              className="relative h-44 w-full overflow-hidden flex items-center justify-center p-2"
                              style={{ backgroundColor: subtleBg }}
                            >
                              <img
                                src={card.image}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-30 scale-110 pointer-events-none"
                              />
                              <img
                                src={card.image}
                                alt={card.title}
                                className="relative z-10 w-full h-full object-contain rounded-lg transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="p-4">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span
                                  className="text-[11px] font-bold uppercase tracking-wide"
                                  style={{ color: config.accentColor }}
                                >
                                  {card.tag}
                                </span>
                                <ArrowRight
                                  className="w-3.5 h-3.5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"
                                  style={{ color: config.accentColor }}
                                />
                              </div>
                              <h3
                                className="text-sm font-bold mb-1"
                                style={{ color: headingText }}
                              >
                                {card.title}
                              </h3>
                              <p className="text-xs leading-relaxed" style={{ color: mutedText }}>
                                {card.subtitle}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Main Content + Sidebar Grid */}
              <div
                className={`max-w-[1140px] mx-auto px-4 py-7 grid gap-7 ${
                  isCompact ? 'grid-cols-1' : 'grid-cols-12'
                }`}
              >
                {/* Main Column */}
                <main className={isCompact ? '' : 'col-span-8'}>
                  {previewPage === 'post' ? (
                    <article
                      className="rounded-2xl border p-5 sm:p-7 shadow-sm animate-fade-up"
                      style={{ backgroundColor: cardBg, borderColor: borderCol }}
                    >
                      {/* Breadcrumbs */}
                      <div
                        className="text-xs mb-3 flex items-center gap-1.5 flex-wrap"
                        style={{ color: mutedText }}
                      >
                        <button
                          type="button"
                          onClick={() => selectCategory('All')}
                          className="hover:underline cursor-pointer"
                        >
                          Home
                        </button>
                        <span>/</span>
                        <button
                          type="button"
                          onClick={() => selectCategory(activePost.category)}
                          className="hover:underline cursor-pointer"
                        >
                          {activePost.category}
                        </button>
                        <span>/</span>
                        <span className="truncate max-w-[260px]">{activePost.title}</span>
                      </div>

                      <h1
                        className="text-xl sm:text-2xl font-extrabold leading-snug mb-4"
                        style={{ color: headingText }}
                      >
                        {activePost.title}
                      </h1>

                      <div
                        className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b text-xs"
                        style={{ borderColor: borderCol, color: mutedText }}
                      >
                        <div className="flex items-center gap-4 flex-wrap">
                          <span
                            className="inline-flex items-center gap-1.5 font-semibold"
                            style={{ color: headingText }}
                          >
                            <User className="w-3.5 h-3.5" />
                            {activePost.author}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {activePost.date}
                          </span>
                          <span
                            className="inline-flex items-center gap-1.5 font-semibold"
                            style={{ color: config.accentColor }}
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            {activePost.readMinutes} minute read
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShareModalOpen(true)}
                          className="px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity"
                          style={{ borderColor: borderCol, color: headingText }}
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          Share
                        </button>
                      </div>

                      {/* Full Uncropped Featured Post Image */}
                      <div
                        className="relative w-full rounded-2xl overflow-hidden border mb-6 flex items-center justify-center p-3"
                        style={{ backgroundColor: subtleBg, borderColor: borderCol }}
                      >
                        <img
                          src={activePost.thumbnail}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 scale-110 pointer-events-none"
                        />
                        <img
                          src={activePost.thumbnail}
                          alt={activePost.title}
                          className="relative z-10 w-full max-h-[340px] object-contain rounded-xl"
                        />
                      </div>

                      {/* Auto Table of Contents */}
                      {config.features.autoTableOfContents && activePost.sections.length > 0 && (
                        <div
                          className="rounded-xl border p-4 mb-6"
                          style={{ backgroundColor: subtleBg, borderColor: borderCol }}
                        >
                          <button
                            type="button"
                            onClick={() => setTocOpen(!tocOpen)}
                            className="w-full flex items-center justify-between text-sm font-bold cursor-pointer"
                            style={{ color: headingText }}
                          >
                            <span className="inline-flex items-center gap-2">
                              <List className="w-4 h-4" style={{ color: config.accentColor }} />
                              Table of Contents (Auto-Generated)
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                tocOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {tocOpen && (
                            <ol className="mt-3 pl-5 space-y-1.5 text-xs list-decimal">
                              {activePost.sections.map((sec) => (
                                <li key={sec.id}>
                                  <a
                                    href={`#sec-${sec.id}`}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      document
                                        .getElementById(`sec-${sec.id}`)
                                        ?.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                    className="font-semibold hover:underline"
                                    style={{ color: config.headerBgColor }}
                                  >
                                    {sec.heading}
                                  </a>
                                </li>
                              ))}
                            </ol>
                          )}
                        </div>
                      )}

                      {/* Post Sections */}
                      <div className="space-y-6 text-sm leading-relaxed">
                        {activePost.sections.map((sec) => (
                          <section key={sec.id} id={`sec-${sec.id}`}>
                            <h2
                              className="text-base sm:text-lg font-bold mb-2"
                              style={{ color: headingText }}
                            >
                              {sec.heading}
                            </h2>
                            {sec.paragraphs.map((p, idx) => (
                              <p key={idx} className="mb-3">
                                {p}
                              </p>
                            ))}
                            {sec.keyPoints && (
                              <ul className="space-y-1.5 pl-4 list-disc mb-3">
                                {sec.keyPoints.map((kp, idx) => (
                                  <li key={idx}>{kp}</li>
                                ))}
                              </ul>
                            )}
                            {sec.codeSnippet && (
                              <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 my-3">
                                <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-300">
                                  <span className="font-code">{sec.codeSnippet.label}</span>
                                  {config.features.copyCodeShortcodes && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCopySnippet(sec.id, sec.codeSnippet!.code)
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-white cursor-pointer"
                                      style={{ backgroundColor: config.headerBgColor }}
                                    >
                                      {copiedCodeId === sec.id ? (
                                        <>
                                          <Check className="w-3 h-3" />
                                          Copied
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="w-3 h-3" />
                                          Copy
                                        </>
                                      )}
                                    </button>
                                  )}
                                </div>
                                <pre className="p-3.5 text-xs font-code text-emerald-300 overflow-x-auto">
                                  {sec.codeSnippet.code}
                                </pre>
                              </div>
                            )}
                          </section>
                        ))}
                      </div>

                      {/* Related Posts */}
                      <div className="mt-8 pt-6 border-t" style={{ borderColor: borderCol }}>
                        <h3 className="text-base font-bold mb-3" style={{ color: headingText }}>
                          You May Like (Related Posts)
                        </h3>
                        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                          {PREVIEW_POSTS.filter((p) => p.id !== activePost.id)
                            .slice(0, 3)
                            .map((rel) => (
                              <button
                                key={rel.id}
                                type="button"
                                onClick={() => openPost(rel.id)}
                                className="group rounded-xl border overflow-hidden text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md cursor-pointer"
                                style={{ backgroundColor: subtleBg, borderColor: borderCol }}
                              >
                                <div className="h-28 w-full p-2 flex items-center justify-center overflow-hidden">
                                  <img
                                    src={rel.thumbnail}
                                    alt={rel.title}
                                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                                  />
                                </div>
                                <div className="p-2.5">
                                  <div
                                    className="text-xs font-bold line-clamp-2"
                                    style={{ color: headingText }}
                                  >
                                    {rel.title}
                                  </div>
                                </div>
                              </button>
                            ))}
                        </div>
                      </div>
                    </article>
                  ) : (
                    <>
                      {/* Dedicated Section Pages when clicking Category Cards / Nav */}
                      {previewPage === 'category' && activeCategory === 'Sarkari Job' && (
                        <section className="mb-7 animate-fade-up">
                          <div
                            className="rounded-2xl border p-4 sm:p-5 mb-4 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3"
                            style={{
                              backgroundColor: cardBg,
                              borderColor: borderCol,
                              boxShadow: glassShadow,
                            }}
                          >
                            <div>
                              <span
                                className="text-[10px] font-extrabold uppercase tracking-wider"
                                style={{ color: config.accentColor }}
                              >
                                Dedicated Sarkari Portal
                              </span>
                              <h2 className="text-lg font-extrabold" style={{ color: headingText }}>
                                Sarkari Job, Admit Card &amp; Result Board
                              </h2>
                            </div>
                            <span
                              className="px-3 py-1 rounded-lg text-[11px] font-bold border"
                              style={{ borderColor: glassRingCol, color: bodyText, backgroundColor: subtleBg }}
                            >
                              Daily Verified Links
                            </span>
                          </div>

                          <div
                            className={`grid gap-4 ${
                              isMobile ? 'grid-cols-1' : 'grid-cols-3'
                            }`}
                          >
                            {SARKARI_BOARD_COLUMNS.map((col) => (
                              <div
                                key={col.id}
                                className="rounded-2xl border overflow-hidden backdrop-blur-lg"
                                style={{
                                  backgroundColor: cardBg,
                                  borderColor: borderCol,
                                  boxShadow: glassShadow,
                                }}
                              >
                                <div
                                  className="px-4 py-2.5 text-xs font-extrabold text-white flex items-center justify-between"
                                  style={{ backgroundColor: col.accent }}
                                >
                                  <span>{col.title}</span>
                                  <Briefcase className="w-3.5 h-3.5 opacity-85" />
                                </div>
                                <div className="divide-y" style={{ borderColor: glassRingCol }}>
                                  {col.items.map((item) => (
                                    <button
                                      key={item.title}
                                      type="button"
                                      onClick={() => openPost(item.postId)}
                                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-500/10 cursor-pointer transition-colors block"
                                    >
                                      <div
                                        className="text-xs font-bold leading-snug mb-1"
                                        style={{ color: headingText }}
                                      >
                                        {item.title}
                                      </div>
                                      <div
                                        className="text-[10px] font-semibold"
                                        style={{ color: col.accent }}
                                      >
                                        {item.meta} →
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {previewPage === 'category' && activeCategory === 'Cyber Cafe Tools' && (
                        <section
                          className="mb-7 rounded-2xl border p-5 backdrop-blur-xl animate-fade-up"
                          style={{
                            backgroundColor: cardBg,
                            borderColor: borderCol,
                            boxShadow: glassShadow,
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                            <div>
                              <span
                                className="text-[10px] font-extrabold uppercase tracking-wider"
                                style={{ color: config.accentColor }}
                              >
                                e-Card Cutter &amp; Passbook Print Studio
                              </span>
                              <h2 className="text-lg font-extrabold" style={{ color: headingText }}>
                                CR80 PVC &amp; 180 GSM Passbook Print Specs
                              </h2>
                            </div>
                            <Printer className="w-5 h-5" style={{ color: config.accentColor }} />
                          </div>

                          {/* Card Type Switcher Tabs */}
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {ECARD_PRINT_SPECS.map((spec) => {
                              const active = selectedSpecId === spec.id;
                              return (
                                <button
                                  key={spec.id}
                                  type="button"
                                  onClick={() => setSelectedSpecId(spec.id)}
                                  className="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all"
                                  style={{
                                    backgroundColor: active ? config.headerBgColor : subtleBg,
                                    color: active ? '#ffffff' : headingText,
                                    borderColor: active ? config.headerBgColor : glassRingCol,
                                  }}
                                >
                                  {spec.name}
                                </button>
                              );
                            })}
                          </div>

                          {(() => {
                            const spec =
                              ECARD_PRINT_SPECS.find((s) => s.id === selectedSpecId) ||
                              ECARD_PRINT_SPECS[0];
                            return (
                              <div
                                className="rounded-xl border p-4 grid sm:grid-cols-4 gap-3 items-center"
                                style={{ backgroundColor: subtleBg, borderColor: glassRingCol }}
                              >
                                <div>
                                  <div className="text-[10px] font-bold uppercase" style={{ color: mutedText }}>
                                    Exact Card Size
                                  </div>
                                  <div className="text-sm font-extrabold" style={{ color: headingText }}>
                                    {spec.size}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-bold uppercase" style={{ color: mutedText }}>
                                    Resolution &amp; Mode
                                  </div>
                                  <div className="text-sm font-extrabold" style={{ color: config.accentColor }}>
                                    {spec.dpi}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-bold uppercase" style={{ color: mutedText }}>
                                    Sheet / Action Key
                                  </div>
                                  <div className="text-xs font-bold" style={{ color: headingText }}>
                                    {spec.paper} • {spec.shortcut}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopySnippet(
                                        'ecard-spec',
                                        `/* ${spec.name} Preset */\nwidth: ${spec.size}; dpi: ${spec.dpi}; sheet: ${spec.paper};`
                                      )
                                    }
                                    className="px-3 py-2 rounded-xl text-xs font-bold text-white cursor-pointer inline-flex items-center gap-1.5"
                                    style={{ backgroundColor: config.headerBgColor }}
                                  >
                                    {copiedCodeId === 'ecard-spec' ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        Copied Preset
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        Copy Print Preset
                                      </>
                                    )}
                                  </button>
                                </div>
                                <p className="sm:col-span-4 text-xs pt-2 border-t" style={{ borderColor: glassRingCol, color: bodyText }}>
                                  {spec.note}
                                </p>
                              </div>
                            );
                          })()}
                        </section>
                      )}

                      {previewPage === 'category' && activeCategory === 'Utility APK' && (
                        <section className="mb-7 animate-fade-up">
                          <div
                            className="rounded-2xl border p-4 sm:p-5 mb-4 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3"
                            style={{
                              backgroundColor: cardBg,
                              borderColor: borderCol,
                              boxShadow: glassShadow,
                            }}
                          >
                            <div>
                              <span
                                className="text-[10px] font-extrabold uppercase tracking-wider"
                                style={{ color: config.accentColor }}
                              >
                                Cyber App Store
                              </span>
                              <h2 className="text-lg font-extrabold" style={{ color: headingText }}>
                                Verified Mod &amp; Utility APK Hub
                              </h2>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                              <ShieldCheck className="w-4 h-4" />
                              Malware-Free Direct APK
                            </span>
                          </div>

                          <div className={`grid gap-3.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                            {MOD_APK_CATALOG.map((apk) => (
                              <div
                                key={apk.id}
                                className="rounded-2xl border p-4 backdrop-blur-lg flex items-center justify-between gap-3"
                                style={{
                                  backgroundColor: cardBg,
                                  borderColor: borderCol,
                                  boxShadow: glassShadow,
                                }}
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-extrabold truncate" style={{ color: headingText }}>
                                    {apk.name}
                                  </div>
                                  <div className="text-[11px] mt-1 flex items-center gap-2 flex-wrap" style={{ color: mutedText }}>
                                    <span>{apk.version}</span>
                                    <span>•</span>
                                    <span>{apk.size}</span>
                                    <span>•</span>
                                    <span style={{ color: config.accentColor }}>{apk.badge}</span>
                                  </div>
                                  <div className="text-[10px] mt-0.5" style={{ color: mutedText }}>
                                    {apk.android}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openPost(apk.postId)}
                                  className="px-3 py-2 rounded-xl text-xs font-bold text-white shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
                                  style={{ backgroundColor: config.headerBgColor }}
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Get APK
                                </button>
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {previewPage === 'category' && activeCategory === 'Online Store' && (
                        <section
                          className="mb-7 rounded-2xl border p-5 backdrop-blur-xl animate-fade-up"
                          style={{
                            backgroundColor: cardBg,
                            borderColor: borderCol,
                            boxShadow: glassShadow,
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div>
                              <span
                                className="text-[10px] font-extrabold uppercase tracking-wider"
                                style={{ color: config.accentColor }}
                              >
                                Cyber Hardware Deals
                              </span>
                              <h2 className="text-lg font-extrabold" style={{ color: headingText }}>
                                Shekhar Digital Store — CSC &amp; Biometric Gear
                              </h2>
                            </div>
                            <span
                              className="px-3 py-1 rounded-lg text-[11px] font-bold border"
                              style={{ borderColor: glassRingCol, color: bodyText, backgroundColor: subtleBg }}
                            >
                              L1 Certified Hardware
                            </span>
                          </div>
                          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                            {[
                              { name: 'Mantra MFS110 L1 RD', tag: 'AEPS + UIDAI Ready', postId: 'post-store' },
                              { name: 'CR80 PVC Card Inkjet Tray', tag: 'Epson L805 / L8050', postId: 'post-store' },
                              { name: '180 GSM Glossy Photo Pack', tag: 'Passbook & ID Sheets', postId: 'post-store' },
                            ].map((item) => (
                              <button
                                key={item.name}
                                type="button"
                                onClick={() => openPost(item.postId)}
                                className="rounded-xl border p-3 text-left cursor-pointer hover:-translate-y-0.5 transition-transform"
                                style={{ backgroundColor: subtleBg, borderColor: glassRingCol }}
                              >
                                <div className="text-xs font-extrabold mb-1" style={{ color: headingText }}>
                                  {item.name}
                                </div>
                                <div className="text-[11px] font-semibold" style={{ color: config.accentColor }}>
                                  {item.tag} →
                                </div>
                              </button>
                            ))}
                          </div>
                        </section>
                      )}

                      {previewPage === 'category' && activeCategory === 'CapCut Template' && (
                        <section
                          className="mb-7 rounded-2xl border p-5 backdrop-blur-xl animate-fade-up"
                          style={{
                            backgroundColor: cardBg,
                            borderColor: borderCol,
                            boxShadow: glassShadow,
                          }}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div>
                              <span
                                className="text-[10px] font-extrabold uppercase tracking-wider"
                                style={{ color: config.accentColor }}
                              >
                                Creator Studio
                              </span>
                              <h2 className="text-lg font-extrabold" style={{ color: headingText }}>
                                4K Reels, Velocity Beat Sync &amp; LUT Presets
                              </h2>
                            </div>
                            <span
                              className="px-3 py-1 rounded-lg text-[11px] font-bold border"
                              style={{ borderColor: glassRingCol, color: bodyText, backgroundColor: subtleBg }}
                            >
                              60 FPS Ready
                            </span>
                          </div>
                          <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
                            {[
                              { name: 'Velocity Beat Sync Pack', tag: '1-Click Reel Import', postId: 'post-capcut' },
                              { name: 'iPhone HDR 4K Color LUT', tag: 'Zero Compression', postId: 'post-capcut' },
                              { name: 'Smooth Optical Slow-Mo', tag: '60 FPS Optical Flow', postId: 'post-capcut' },
                            ].map((item) => (
                              <button
                                key={item.name}
                                type="button"
                                onClick={() => openPost(item.postId)}
                                className="rounded-xl border p-3 text-left cursor-pointer hover:-translate-y-0.5 transition-transform"
                                style={{ backgroundColor: subtleBg, borderColor: glassRingCol }}
                              >
                                <div className="text-xs font-extrabold mb-1" style={{ color: headingText }}>
                                  {item.name}
                                </div>
                                <div className="text-[11px] font-semibold" style={{ color: config.accentColor }}>
                                  {item.tag} →
                                </div>
                              </button>
                            ))}
                          </div>
                        </section>
                      )}

                      {/* Filter Heading Bar */}
                      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-extrabold" style={{ color: headingText }}>
                            {activeCategory === 'All'
                              ? 'Latest Posts'
                              : `${activeCategory} Updates`}
                          </h2>
                          <span
                            className="text-xs font-semibold tabular-nums"
                            style={{ color: mutedText }}
                          >
                            ({filteredPosts.length})
                          </span>
                        </div>
                        {activeCategory !== 'All' && (
                          <button
                            type="button"
                            onClick={() => selectCategory('All')}
                            className="text-xs font-semibold hover:underline cursor-pointer"
                            style={{ color: config.accentColor }}
                          >
                            Show All Posts
                          </button>
                        )}
                      </div>

                      {filteredPosts.length === 0 ? (
                        <div
                          className="rounded-2xl border p-8 text-center backdrop-blur-lg"
                          style={{ backgroundColor: cardBg, borderColor: borderCol, boxShadow: glassShadow }}
                        >
                          <p className="text-sm font-semibold mb-3" style={{ color: headingText }}>
                            No posts matched &ldquo;{searchQuery}&rdquo;.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              selectCategory('All');
                            }}
                            className="px-4 py-2 rounded-lg text-xs font-bold text-white cursor-pointer"
                            style={{ backgroundColor: config.headerBgColor }}
                          >
                            Reset Filter
                          </button>
                        </div>
                      ) : (
                        <>
                          <div
                            className={`grid gap-5 ${
                              isMobile ? 'grid-cols-1' : 'grid-cols-2'
                            }`}
                          >
                            {filteredPosts.slice(0, visibleCount).map((post, idx) => (
                              <article
                                key={post.id}
                                style={{
                                  backgroundColor: cardBg,
                                  borderColor: borderCol,
                                  boxShadow: glassShadow,
                                  backdropFilter: 'blur(16px)',
                                  animationDelay: `${idx * 70}ms`,
                                }}
                                className={`relative ${
                                  idx % 2 === 0 ? 'z-[24]' : 'z-[10]'
                                } group animate-fade-up rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl`}
                              >
                                <button
                                  type="button"
                                  onClick={(e) =>
                                    triggerElementMascotReaction(
                                      e.currentTarget.closest('article'),
                                      post.category,
                                      post.title,
                                      () => openPost(post.id)
                                    )
                                  }
                                  className="relative block w-full h-48 overflow-hidden cursor-pointer p-2.5 flex items-center justify-center"
                                  style={{ backgroundColor: subtleBg }}
                                >
                                  <img
                                    src={post.thumbnail}
                                    alt=""
                                    aria-hidden="true"
                                    className="absolute inset-0 w-full h-full object-cover blur-xl opacity-25 scale-110 pointer-events-none"
                                  />
                                  <img
                                    src={post.thumbnail}
                                    alt={post.title}
                                    className="relative z-10 w-full h-full object-contain rounded-lg transition-transform duration-500 group-hover:scale-105"
                                  />
                                </button>
                                <div className="p-4 flex flex-col flex-1">
                                  <span
                                    className="text-[11px] font-bold uppercase tracking-wide mb-1"
                                    style={{ color: config.accentColor }}
                                  >
                                    {post.category}
                                  </span>
                                  <h3
                                    className="text-sm sm:text-base font-bold leading-snug mb-2"
                                    style={{ color: headingText }}
                                  >
                                    <button
                                      type="button"
                                      onClick={(e) =>
                                        triggerElementMascotReaction(
                                          e.currentTarget.closest('article'),
                                          post.category,
                                          post.title,
                                          () => openPost(post.id)
                                        )
                                      }
                                      className="text-left hover:underline cursor-pointer"
                                    >
                                      {post.title}
                                    </button>
                                  </h3>
                                  <p
                                    className="text-xs leading-relaxed mb-3 flex-1"
                                    style={{ color: mutedText }}
                                  >
                                    {post.excerpt}
                                  </p>
                                  <div
                                    className="pt-2.5 border-t flex items-center justify-between text-[11px]"
                                    style={{ borderColor: glassRingCol, color: mutedText }}
                                  >
                                    <span>{post.date}</span>
                                    <span className="inline-flex items-center gap-1 font-semibold">
                                      {post.readMinutes} min read
                                      <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                                    </span>
                                  </div>
                                </div>
                              </article>
                            ))}
                          </div>

                          {visibleCount < filteredPosts.length && (
                            <div className="mt-5 text-center">
                              <button
                                type="button"
                                onClick={() => setVisibleCount(filteredPosts.length)}
                                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer transition-transform hover:-translate-y-0.5 shadow-md"
                                style={{ backgroundColor: config.headerBgColor }}
                              >
                                Load More Posts
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  )}
                </main>

                {/* Frosted Glass Sidebar */}
                <aside className={`${isCompact ? '' : 'col-span-4'} space-y-5`}>
                  {/* Popular Posts */}
                  <div
                    className="rounded-2xl border p-4 backdrop-blur-lg"
                    style={{ backgroundColor: cardBg, borderColor: borderCol, boxShadow: glassShadow }}
                  >
                    <h3
                      className="text-sm font-bold pb-2.5 mb-3 border-b"
                      style={{ color: headingText, borderColor: glassRingCol }}
                    >
                      Popular Posts
                    </h3>
                    <div className="space-y-3">
                      {PREVIEW_POSTS.slice(0, 3).map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => openPost(post.id)}
                          className="w-full flex items-center gap-3 text-left group cursor-pointer"
                        >
                          <div
                            className="w-16 h-16 rounded-xl p-1 shrink-0 border flex items-center justify-center overflow-hidden"
                            style={{ backgroundColor: subtleBg, borderColor: glassRingCol }}
                          >
                            <img
                              src={post.thumbnail}
                              alt={post.title}
                              className="w-full h-full object-contain rounded transition-transform duration-300 group-hover:scale-110"
                            />
                          </div>
                          <div className="min-w-0">
                            <div
                              className="text-xs font-bold line-clamp-2 group-hover:underline"
                              style={{ color: headingText }}
                            >
                              {post.title}
                            </div>
                            <div className="text-[11px] mt-0.5" style={{ color: mutedText }}>
                              {post.date}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Fixed Subscribe Form (HTML23 Repaired) */}
                  <div
                    className="rounded-2xl border p-4 backdrop-blur-lg"
                    style={{ backgroundColor: cardBg, borderColor: borderCol, boxShadow: glassShadow }}
                  >
                    <h3
                      className="text-sm font-bold pb-2.5 mb-3 border-b flex items-center gap-2"
                      style={{ color: headingText, borderColor: glassRingCol }}
                    >
                      <Mail className="w-4 h-4" style={{ color: config.accentColor }} />
                      Job &amp; Tool Email Alerts
                    </h3>
                    {subSubmitted ? (
                      <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                        Subscribed! New Sarkari Jobs &amp; Tools will arrive at {subEmail}.
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!subEmail.trim()) return;
                          setSubSubmitted(true);
                        }}
                        className="space-y-2.5"
                      >
                        <p className="text-xs" style={{ color: mutedText }}>
                          सीधे ईमेल पर Sarkari Result और फ्री टूल्स पाएं (Fixed HTML23 Form).
                        </p>
                        <input
                          type="email"
                          required
                          value={subEmail}
                          onChange={(e) => setSubEmail(e.target.value)}
                          placeholder="Enter your email address..."
                          className="w-full px-3 py-2 rounded-lg border text-xs"
                          style={{
                            backgroundColor: subtleBg,
                            borderColor: borderCol,
                            color: headingText,
                          }}
                        />
                        <button
                          type="submit"
                          className="w-full py-2 rounded-lg text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
                          style={{ backgroundColor: config.headerBgColor }}
                        >
                          <Send className="w-3.5 h-3.5" />
                          Subscribe Free
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Contact Form Widget */}
                  <div
                    className="rounded-2xl border p-4 backdrop-blur-lg"
                    style={{ backgroundColor: cardBg, borderColor: borderCol, boxShadow: glassShadow }}
                  >
                    <h3
                      className="text-sm font-bold pb-2.5 mb-3 border-b"
                      style={{ color: headingText, borderColor: glassRingCol }}
                    >
                      Contact Shekhar Hacker
                    </h3>
                    {contactSent ? (
                      <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                        Message received! We will respond shortly.
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!contactEmail.trim() || !contactMsg.trim()) return;
                          setContactSent(true);
                        }}
                        className="space-y-2"
                      >
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full px-3 py-2 rounded-lg border text-xs"
                          style={{
                            backgroundColor: subtleBg,
                            borderColor: borderCol,
                            color: headingText,
                          }}
                        />
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="Email *"
                          className="w-full px-3 py-2 rounded-lg border text-xs"
                          style={{
                            backgroundColor: subtleBg,
                            borderColor: borderCol,
                            color: headingText,
                          }}
                        />
                        <textarea
                          rows={2}
                          required
                          value={contactMsg}
                          onChange={(e) => setContactMsg(e.target.value)}
                          placeholder="Message *"
                          className="w-full px-3 py-2 rounded-lg border text-xs resize-none"
                          style={{
                            backgroundColor: subtleBg,
                            borderColor: borderCol,
                            color: headingText,
                          }}
                        />
                        <button
                          type="submit"
                          className="w-full py-2 rounded-lg text-xs font-bold text-white cursor-pointer transition-opacity hover:opacity-90"
                          style={{ backgroundColor: config.accentColor }}
                        >
                          Send Message
                        </button>
                      </form>
                    )}
                  </div>
                </aside>
              </div>
            </>
          )}

          {/* Clean Footer (Zero Hidden Redirect Lock) */}
          <footer
            className="text-slate-300 py-8 px-4 mt-4"
            style={{ backgroundColor: config.footerBgColor }}
          >
            <div className="max-w-[1140px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="font-bold text-white text-sm mb-1">{config.blogName}</div>
                <div className="text-xs text-slate-400">
                  © 2026 {config.blogName} — All Rights Reserved.
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => selectCategory('All')}
                  className="hover:text-white cursor-pointer"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => selectCategory('Sarkari Job')}
                  className="hover:text-white cursor-pointer"
                >
                  Teaching Jobs
                </button>
                <button
                  type="button"
                  onClick={() => onChangePreviewPage('error404')}
                  className="hover:text-white cursor-pointer"
                >
                  404 Test
                </button>
                <a
                  href={`https://wa.me/${config.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                >
                  WhatsApp <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </footer>
        </div>

        {/* Floating WhatsApp & Telegram Dock */}
        {config.features.whatsappTelegramBar && (
          <div className="absolute right-4 bottom-16 z-30 flex flex-col gap-2">
            <a
              href={`https://wa.me/${config.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Join WhatsApp Alerts"
              className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
            <a
              href={`https://t.me/${config.telegramHandle.replace(/^@/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Join Telegram"
              className="w-10 h-10 rounded-full bg-sky-600 hover:bg-sky-500 text-white shadow-lg flex items-center justify-center transition-transform hover:scale-110"
            >
              <Sparkles className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* Back to Top Button */}
        {showBackTop && (
          <button
            type="button"
            onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            className="absolute right-4 bottom-4 z-30 w-10 h-10 rounded-full text-white shadow-lg flex items-center justify-center cursor-pointer transition-transform hover:scale-110 animate-fade-up"
            style={{ backgroundColor: config.accentColor }}
            title="Back to Top"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
