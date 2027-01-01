import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Film,
  FolderArchive,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  X,
} from 'lucide-react';
import { AuditReportView } from './components/AuditReportView';
import { LiveBlogPreview, PreviewMascotDemoMode } from './components/LiveBlogPreview';
import { MascotFrameStripModal } from './components/MascotFrameStripModal';
import { XmlExportView } from './components/XmlExportView';
import {
  generateRenovatedBloggerXml,
  validateBloggerXml,
} from './data/renovatedBloggerXml';
import { DEFAULT_THEME_CONFIG, GLASS_THEME_PRESETS, USER_ASSETS } from './data/templateAudit';
import { exportMascotZipBundle } from './utils/mascotFrameEngine';
import {
  AdvancedFeaturesConfig,
  PreviewPage,
  PreviewViewport,
  StudioTab,
  ThemeConfig,
} from './types/template';

const FEATURE_LABELS: {
  key: keyof AdvancedFeaturesConfig;
  title: string;
  hint: string;
}[] = [
  {
    key: 'readingProgressBar',
    title: 'Reading Progress Bar',
    hint: 'Top scroll indicator on posts',
  },
  {
    key: 'autoTableOfContents',
    title: 'Auto Table of Contents',
    hint: 'Auto-builds H2/H3 jump list',
  },
  {
    key: 'smartRoyalLoader',
    title: 'Smart Royal Loader',
    hint: 'Once per session + Skip button',
  },
  {
    key: 'sarkariBreakingTicker',
    title: 'Sarkari Alerts Ticker',
    hint: 'Job, Admit Card & Result strip',
  },
  {
    key: 'whatsappTelegramBar',
    title: 'WhatsApp & Telegram Dock',
    hint: 'Floating quick-join buttons',
  },
  {
    key: 'copyCodeShortcodes',
    title: '1-Click Copy Code Box',
    hint: 'Modern clipboard for snippets',
  },
  {
    key: 'clsSafeAdSlots',
    title: 'CLS-Safe AdSense Slots',
    hint: 'Reserved height stops jump',
  },
  {
    key: 'seoSchemaBooster',
    title: 'SEO + BlogPosting Schema',
    hint: 'hi_IN locale & JSON-LD',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<StudioTab>('preview');
  const [config, setConfig] = useState<ThemeConfig>(DEFAULT_THEME_CONFIG);
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [previewPage, setPreviewPage] = useState<PreviewPage>('home');
  const [previewDark, setPreviewDark] = useState<boolean>(false);
  const [loaderNonce, setLoaderNonce] = useState<number>(0);
  const [mascotDemoCommand, setMascotDemoCommand] = useState<{
    id: number;
    mode: PreviewMascotDemoMode;
  } | null>(null);
  const [frameStripOpen, setFrameStripOpen] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [headerCopied, setHeaderCopied] = useState<boolean>(false);
  const [downloadingZip, setDownloadingZip] = useState<boolean>(false);

  const triggerMascotDemo = (mode: PreviewMascotDemoMode) => {
    setPreviewPage('home');
    setMascotDemoCommand({ id: Date.now(), mode });
  };

  const xmlCode = useMemo(() => generateRenovatedBloggerXml(config), [config]);
  const validation = useMemo(() => validateBloggerXml(xmlCode), [xmlCode]);

  const handleCopyXml = async () => {
    await navigator.clipboard.writeText(xmlCode);
    setHeaderCopied(true);
    setTimeout(() => setHeaderCopied(false), 2000);
  };

  const handleDownloadXml = () => {
    const blob = new Blob([xmlCode], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shekhar-hacker-renovated-v2.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadZipPack = async () => {
    setDownloadingZip(true);
    try {
      const { blob, filename } = await exportMascotZipBundle({
        photoUrl: config.customMascotGifUrl || USER_ASSETS.heroUrl,
        xmlCode,
        blogName: config.blogName,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  };

  const toggleFeature = (key: keyof AdvancedFeaturesConfig) => {
    setConfig((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [key]: !prev.features[key],
      },
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-14 bg-white border-b border-slate-200 px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Zone 1: Brand Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          {activeTab === 'preview' && (
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
              title="Toggle Customizer Panel"
              aria-label="Toggle Customizer Panel"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <div className="text-sm font-extrabold tracking-tight text-slate-900 truncate">
              {config.blogName} <span className="font-normal text-slate-400">/</span>{' '}
              <span className="font-semibold text-slate-600">Citron v2.0 Studio</span>
            </div>
          </div>
        </div>

        {/* Zone 2: Segmented Workspace Switcher */}
        <nav className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'preview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Live Preview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'audit'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Audit &amp; Fixes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'export'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Copy XML
          </button>
        </nav>

        {/* Zone 3: Max 2 Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadXml}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .xml
          </button>
          <button
            type="button"
            onClick={handleCopyXml}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {headerCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy XML
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      {activeTab === 'preview' && (
        <div className="flex-1 flex relative overflow-hidden">
          {/* Customizer & Feature Control Rail */}
          {sidebarOpen && (
            <aside className="w-72 bg-white border-r border-slate-200 p-4 overflow-y-auto shrink-0 space-y-5 z-20">
              <div className="flex items-center justify-between lg:hidden">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  Live Controls
                </span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Viewport & Mode */}
              <div>
                <div className="text-xs font-extrabold text-slate-900 mb-2">
                  Device Viewport
                </div>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
                  {[
                    { id: 'desktop', icon: Monitor, label: 'Desktop' },
                    { id: 'tablet', icon: Tablet, label: 'Tablet' },
                    { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                  ].map((vp) => {
                    const Icon = vp.icon;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setViewport(vp.id as PreviewViewport)}
                        className={`py-1.5 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
                          viewport === vp.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {vp.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Page View Switcher */}
              <div>
                <div className="text-xs font-extrabold text-slate-900 mb-2">
                  Preview Page View
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'home', label: 'Home' },
                    { id: 'post', label: 'Post + TOC' },
                    { id: 'error404', label: '404 Page' },
                  ].map((pg) => (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => setPreviewPage(pg.id as PreviewPage)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        previewPage === pg.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pg.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Appearance & Royal Loader Trigger */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDark((d) => !d)}
                  className="py-2 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {previewDark ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-slate-700" />
                      Dark Mode
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLoaderNonce((n) => n + 1)}
                  className="py-2 px-2.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Test Loader
                </button>
              </div>

              {/* Interactive Superhero Mascot & 30-Frame GIF Engine Controls */}
              <div className="pt-2 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900">
                    Superhero Mascot Engine
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.mascotEnabled ?? true}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, mascotEnabled: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-slate-900 focus:ring-0 cursor-pointer"
                    />
                    On
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerMascotDemo('genie')}
                    className="py-1.5 px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-[11px] font-bold text-slate-800 cursor-pointer truncate"
                  >
                    Search Genie
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerMascotDemo('book')}
                    className="py-1.5 px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-[11px] font-bold text-slate-800 cursor-pointer truncate"
                  >
                    Sarkari Book
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerMascotDemo('scissor')}
                    className="py-1.5 px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-[11px] font-bold text-slate-800 cursor-pointer truncate"
                  >
                    Card Scissors
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerMascotDemo('flight')}
                    className="py-1.5 px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-[11px] font-bold text-slate-800 cursor-pointer truncate"
                  >
                    Scroll Flight
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-600 tabular-nums">
                  <span>Loop: {config.mascotFps ?? 20} FPS</span>
                  <input
                    type="range"
                    min={15}
                    max={24}
                    value={config.mascotFps ?? 20}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, mascotFps: Number(e.target.value) }))
                    }
                    className="w-28 cursor-pointer"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFrameStripOpen(true)}
                  className="w-full py-2 px-3 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-xs font-bold text-sky-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5" />
                  View 30 Frames / Upload GIF
                </button>
                <button
                  type="button"
                  disabled={downloadingZip}
                  onClick={handleDownloadZipPack}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FolderArchive className="w-3.5 h-3.5" />
                  {downloadingZip ? 'Packing 30 PNGs + XML...' : 'Download All ZIP Pack'}
                </button>
              </div>

              {/* Theme Colors + 1-Click Glass Presets */}
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold text-slate-900">
                    1-Click Glass Presets
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfig(DEFAULT_THEME_CONFIG)}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mb-3">
                  {GLASS_THEME_PRESETS.map((preset) => {
                    const isActive =
                      (config.heroStyle ?? 'aqua-crystal') === preset.heroStyle &&
                      config.headerBgColor.toLowerCase() === preset.headerBgColor.toLowerCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            heroStyle: preset.heroStyle,
                            headerBgColor: preset.headerBgColor,
                            accentColor: preset.accentColor,
                            menuBgColor: preset.menuBgColor,
                            footerBgColor: preset.footerBgColor,
                          }))
                        }
                        className={`p-2 rounded-lg border text-left cursor-pointer transition-all ${
                          isActive
                            ? 'border-sky-500 bg-sky-500/5 shadow-xs'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <div className="flex items-center gap-1">
                            <span
                              className="w-3 h-3 rounded-sm border border-black/15"
                              style={{ backgroundColor: preset.headerBgColor }}
                            />
                            <span
                              className="w-3 h-3 rounded-sm border border-black/15"
                              style={{ backgroundColor: preset.accentColor }}
                            />
                          </div>
                          <span className="text-[9px] font-semibold text-slate-400">
                            {preset.badge}
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-slate-800 leading-tight truncate">
                          {preset.name}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="color"
                      value={config.headerBgColor}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          heroStyle: 'brand-gradient',
                          headerBgColor: e.target.value,
                        }))
                      }
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-slate-700">
                      Wave Hero
                    </span>
                  </label>
                  <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="color"
                      value={config.accentColor}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, accentColor: e.target.value }))
                      }
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-slate-700">
                      Accent
                    </span>
                  </label>
                  <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="color"
                      value={config.menuBgColor}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, menuBgColor: e.target.value }))
                      }
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-slate-700">
                      Navbar
                    </span>
                  </label>
                  <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer">
                    <input
                      type="color"
                      value={config.footerBgColor}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, footerBgColor: e.target.value }))
                      }
                      className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-slate-700">
                      Footer
                    </span>
                  </label>
                </div>
              </div>

              {/* Advanced Features Checkboxes */}
              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs font-extrabold text-slate-900 mb-2.5">
                  Advanced Upgrades Included
                </div>
                <div className="space-y-2">
                  {FEATURE_LABELS.map((item) => {
                    const checked = config.features[item.key];
                    return (
                      <label
                        key={item.key}
                        className="flex items-start gap-2.5 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFeature(item.key)}
                          className="mt-0.5 rounded border-slate-300 text-slate-900 focus:ring-0 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-800 leading-tight">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.hint}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </aside>
          )}

          {/* Live Preview Stage */}
          <main className="flex-1 p-3 sm:p-5 overflow-auto flex flex-col items-center">
            <LiveBlogPreview
              config={config}
              viewport={viewport}
              previewPage={previewPage}
              onChangePreviewPage={setPreviewPage}
              previewDark={previewDark}
              onTogglePreviewDark={() => setPreviewDark((d) => !d)}
              loaderNonce={loaderNonce}
              mascotDemoCommand={mascotDemoCommand}
            />
          </main>
        </div>
      )}

      {activeTab === 'audit' && (
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <AuditReportView
            renovatedSizeKb={validation.sizeKb}
            renovatedWidgetsCount={validation.widgetCount}
            onJumpToExport={() => setActiveTab('export')}
          />
        </main>
      )}

      {activeTab === 'export' && (
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <XmlExportView
            config={config}
            onChangeConfig={setConfig}
            xmlCode={xmlCode}
            validation={validation}
          />
        </main>
      )}

      <MascotFrameStripModal
        open={frameStripOpen}
        onClose={() => setFrameStripOpen(false)}
        photoUrl={USER_ASSETS.heroUrl}
        customGifUrl={config.customMascotGifUrl}
        onChangeCustomGifUrl={(url) =>
          setConfig((p) => ({ ...p, customMascotGifUrl: url }))
        }
        fps={config.mascotFps ?? 20}
        onChangeFps={(fps) => setConfig((p) => ({ ...p, mascotFps: fps }))}
        xmlCode={xmlCode}
        blogName={config.blogName}
      />
    </div>
  );
}
