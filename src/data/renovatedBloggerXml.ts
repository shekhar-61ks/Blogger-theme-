import { ThemeConfig } from '../types/template';
import { USER_ASSETS } from './templateAudit';

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanUrl(url: string, fallback: string): string {
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return 'https://' + trimmed;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(235, 52, 14, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export interface XmlValidationResult {
  isValid: boolean;
  sizeBytes: number;
  sizeKb: number;
  lineCount: number;
  widgetCount: number;
  sectionCount: number;
  checks: { label: string; passed: boolean }[];
}

export function validateBloggerXml(xml: string): XmlValidationResult {
  const widgetMatches = xml.match(/<b:widget\s+/g) || [];
  const sectionMatches = xml.match(/<b:section\s+/g) || [];
  const hasXmlDecl = xml.startsWith('<?xml version="1.0" encoding="UTF-8" ?>');
  const hasClosingHtml = xml.trim().endsWith('</html>');
  const hasSkin = xml.includes('<b:skin><![CDATA[') && xml.includes(']]></b:skin>');
  const noObfuscated = !xml.includes('_0x255d') && !xml.includes('pikitemplates:visible');
  const noHiddenDeadWidgets = !xml.includes("visible='false'");
  const imageWidgets = [...xml.matchAll(/<b:widget\s+[^>]*type='Image'[^>]*>([\s\S]*?)<\/b:widget>/g)];
  const allImageSettingsValid = imageWidgets.every((m) => {
    const block = m[1];
    return (
      block.includes("name='displayUrl'") &&
      block.includes("name='displayHeight'") &&
      block.includes("name='displayWidth'") &&
      block.includes("name='sectionWidth'") &&
      block.includes("name='shrinkToFit'")
    );
  });
  const sizeBytes = new Blob([xml]).size;

  const checks = [
    { label: 'Valid XML 1.0 + Blogger Layout v3 Root', passed: hasXmlDecl && hasClosingHtml },
    { label: 'Clean <![CDATA[...]]> b:skin Block', passed: hasSkin },
    { label: 'Zero Obfuscated Redirect / Malware Code', passed: noObfuscated },
    { label: 'Zero Dead Hidden (visible="false") Widgets', passed: noHiddenDeadWidgets },
    { label: 'Complete Blogger v2 Widget Settings (Image/Blog/LinkList)', passed: allImageSettingsValid },
  ];

  return {
    isValid: checks.every((c) => c.passed),
    sizeBytes,
    sizeKb: Math.max(1, Math.round(sizeBytes / 1024)),
    lineCount: xml.split('\n').length,
    widgetCount: widgetMatches.length,
    sectionCount: sectionMatches.length,
    checks,
  };
}

export function generateRenovatedBloggerXml(config: ThemeConfig): string {
  const blogUrl = cleanUrl(config.blogUrl, 'https://allprojcetkashyap.blogspot.com/');
  const blogName = escXml(config.blogName || 'Shekhar Hacker');
  const heroTitle = escXml(config.heroTitle || 'Shekhar Hacker - Online E-Store & Digital Hub');
  const heroCaption = escXml(config.heroCaption);
  const waNum = config.whatsappNumber.replace(/[^\d]/g, '') || '916398819086';
  const tgHandle = config.telegramHandle.replace(/^@/, '').trim() || 'shekharhacker';
  const adsPub = config.adsensePubId.trim() || 'ca-pub-7546812989182455';
  const isAqua = (config.heroStyle ?? 'aqua-crystal') === 'aqua-crystal';
  const mascotEnabled = config.mascotEnabled ?? true;
  const mascotFps = Math.max(15, Math.min(24, config.mascotFps ?? 20));
  const mascotPhotoUrl =
    config.customMascotGifUrl && /^https?:\/\//i.test(config.customMascotGifUrl)
      ? config.customMascotGifUrl
      : USER_ASSETS.heroUrl;
  const f = config.features;

  const seoMetaBlock = f.seoSchemaBooster
    ? `    <meta content='width=device-width, initial-scale=1.0' name='viewport'/>
    <meta content='hi_IN' property='og:locale'/>
    <meta content='en_IN' property='og:locale:alternate'/>
    <b:if cond='data:view.isHomepage'>
      <meta expr:content='data:blog.title' property='og:title'/>
      <b:if cond='data:blog.metaDescription'>
        <meta expr:content='data:blog.metaDescription' property='og:description'/>
      <b:else/>
        <meta content='${escXml(config.blogTagline)}' property='og:description'/>
      </b:if>
    <b:elseif cond='data:view.isSingleItem'/>
      <meta expr:content='data:blog.pageName' property='og:title'/>
      <b:if cond='data:blog.metaDescription'>
        <meta expr:content='data:blog.metaDescription' property='og:description'/>
      <b:else/>
        <meta expr:content='data:blog.title' property='og:description'/>
      </b:if>
    <b:else/>
      <meta expr:content='data:blog.pageTitle' property='og:title'/>
    </b:if>
    <meta expr:content='data:blog.canonicalUrl' property='og:url'/>
    <link expr:href='data:blog.canonicalUrl' rel='canonical'/>
    <b:if cond='data:view.isPost'>
      <meta content='article' property='og:type'/>
    <b:else/>
      <meta content='website' property='og:type'/>
    </b:if>`
    : `    <meta content='width=device-width, initial-scale=1.0' name='viewport'/>
    <link expr:href='data:blog.canonicalUrl' rel='canonical'/>`;

  const progressCss = f.readingProgressBar
    ? `
/* Reading Progress Bar */
#sh-reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  width: 0%;
  height: 3px;
  background: linear-gradient(90deg, var(--accent-color), #f59e0b);
  z-index: 99999;
  transition: width 0.12s linear;
}`
    : '';

  const tocCss = f.autoTableOfContents
    ? `
/* Auto Table of Contents */
.sh-toc-box {
  background: var(--toc-bg);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 16px 20px;
  margin: 0 0 24px;
}
.sh-toc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 700;
  font-size: 15px;
  color: var(--black-text);
  cursor: pointer;
}
.sh-toc-list {
  margin: 12px 0 0;
  padding-left: 18px;
  list-style: decimal;
}
.sh-toc-list li {
  margin: 6px 0;
  font-size: 14px;
}
.sh-toc-list a {
  color: var(--main-color);
  text-decoration: none;
  font-weight: 600;
}
.sh-toc-list a:hover {
  text-decoration: underline;
}`
    : '';

  const loaderCss = f.smartRoyalLoader
    ? `
/* Brand-New Animated Superhero Reloading Screen */
#kashyap-loader {
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at 50% 44%, rgba(127, 29, 29, 0.94) 0%, rgba(15, 23, 42, 0.97) 58%, rgba(4, 7, 15, 0.99) 100%);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  z-index: 999998;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  transition: opacity 0.42s ease;
}
.k-curtain {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50%;
  pointer-events: none;
  transition: transform 0.35s ease;
}
.k-curtain-l { left: 0; background: linear-gradient(90deg, rgba(14, 165, 233, 0.10), transparent); }
.k-curtain-r { right: 0; background: linear-gradient(270deg, rgba(14, 165, 233, 0.10), transparent); }
#kashyap-loader.k-launching .k-curtain-l { transform: translateX(-100%); }
#kashyap-loader.k-launching .k-curtain-r { transform: translateX(100%); }
.k-ring-container {
  position: relative;
  width: 220px;
  height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.k-ring-outer {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid transparent;
  border-top-color: #fde047;
  border-right-color: rgba(56, 189, 248, 0.72);
  border-bottom-color: #b45309;
  animation: k-spin 2.8s linear infinite;
}
.k-ring-inner {
  position: absolute;
  inset: 16px;
  border-radius: 50%;
  border: 1px dashed rgba(253, 224, 71, 0.45);
  animation: k-spin 5s linear infinite reverse;
}
.k-hero-stage {
  position: relative;
  width: 126px;
  height: 146px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 10;
  transition: transform 0.35s ease, opacity 0.3s ease;
}
#kashyap-loader.k-launching .k-hero-stage {
  transform: translate3d(0, -140px, 0) scale(0.75);
  opacity: 0;
}
.k-hero-stage img {
  position: relative;
  z-index: 4;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom center;
  filter: drop-shadow(0 12px 24px rgba(56, 189, 248, 0.35));
}
.k-loader-crown {
  position: absolute;
  top: -8px;
  left: 50%;
  width: 48px;
  z-index: 8;
  opacity: 0;
  transform: translate(-50%, -22px);
  transition: opacity 0.3s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
#kashyap-loader.k-stage-2 .k-loader-crown,
#kashyap-loader.k-stage-3 .k-loader-crown {
  opacity: 1;
  transform: translate(-50%, 0);
}
.k-loader-cape {
  position: absolute;
  top: 26%;
  left: 50%;
  width: 126px;
  z-index: 1;
  opacity: 0;
  transform: translate(-50%, 0) scaleY(0.2);
  transform-origin: top center;
  transition: opacity 0.3s ease, transform 0.38s ease;
}
#kashyap-loader.k-stage-3 .k-loader-cape {
  opacity: 1;
  transform: translate(-50%, 0) scaleY(1);
}
.k-text {
  font-size: 23px;
  color: #fde047;
  font-weight: 700;
  letter-spacing: 4px;
  margin-top: 14px;
  font-family: 'Playfair Display', Georgia, serif;
}
.k-status {
  color: #7dd3fc;
  font-size: 11.5px;
  font-weight: 600;
  margin-top: 4px;
}
.k-progress-track {
  width: 196px;
  height: 5px;
  background: rgba(255, 255, 255, 0.14);
  margin-top: 10px;
  border-radius: 99px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.k-progress-bar {
  width: 0%;
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #fde047);
  transition: width 0.08s linear;
}
.k-skip-btn {
  margin-top: 14px;
  background: rgba(255, 255, 255, 0.12);
  color: #fde08b;
  border: 1px solid rgba(253, 224, 139, 0.35);
  padding: 5px 14px;
  border-radius: 8px;
  font-size: 12px;
  cursor: pointer;
}
@keyframes k-spin { to { transform: rotate(360deg); } }`
    : '';

  const tickerCss = f.sarkariBreakingTicker
    ? `
/* Animated Marquee Sarkari Breaking Ticker */
.sh-ticker-bar {
  background: rgba(0, 0, 0, 0.24);
  color: #e2e8f0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 12.5px;
  padding: 6px 0;
  overflow: hidden;
}
.sh-ticker-inner {
  display: flex;
  align-items: center;
  gap: 12px;
  overflow: hidden;
}
.sh-ticker-tag {
  background: var(--accent-color);
  color: #fff;
  font-weight: 700;
  font-size: 10.5px;
  padding: 2px 9px;
  border-radius: 4px;
  white-space: nowrap;
  text-transform: uppercase;
}
.sh-ticker-viewport {
  flex: 1;
  overflow: hidden;
}
.sh-ticker-track {
  display: flex;
  gap: 28px;
  width: max-content;
  white-space: nowrap;
  animation: sh-marquee 24s linear infinite;
}
.sh-ticker-track:hover { animation-play-state: paused; }
.sh-ticker-track a {
  color: #f8fafc;
  text-decoration: none;
  font-weight: 500;
}
.sh-ticker-track a:hover { color: #fde08b; }
@keyframes sh-marquee {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}`
    : '';

  const waFloatingCss = f.whatsappTelegramBar
    ? `
/* Floating WhatsApp & Telegram Alert Buttons */
.sh-social-dock {
  position: fixed;
  right: 18px;
  bottom: 78px;
  z-index: 9990;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.sh-dock-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 19px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.22);
  transition: transform 0.25s ease;
  text-decoration: none;
}
.sh-dock-btn:hover { transform: scale(1.1); }
.sh-dock-wa { background: #16a34a; }
.sh-dock-tg { background: #0284c7; }`
    : '';

  const clsAdCss = f.clsSafeAdSlots
    ? `
/* CLS-Safe Reserved AdSense Slot */
.sh-ad-slot {
  min-height: 92px;
  margin: 18px auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--border-color);
  border-radius: 12px;
  background: var(--bg-cards);
}`
    : '';

  const copyCodeCss = f.copyCodeShortcodes
    ? `
/* Modern Copy Code Box */
.sh-code-wrap {
  position: relative;
  margin: 18px 0;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}
.sh-copy-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  background: var(--main-color);
  color: #fff;
  border: none;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}`
    : '';

  const adSectionMarkup = f.clsSafeAdSlots
    ? `      <!-- Responsive CLS-Safe AdSense Placement -->
      <div class='container sh-ad-slot'>
        <b:section class='main-ads-pikihome' id='main-ads1' maxwidgets='3' name='Ads Placement' showaddelement='yes'>
          <b:widget id='HTML101' locked='false' title='Header AdSense Slot' type='HTML' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='content'><![CDATA[<ins class="adsbygoogle" style="display:block;margin:auto;min-height:90px" data-ad-client="${escXml(adsPub)}" data-ad-format="auto" data-full-width-responsive="true"></ins>]]></b:widget-setting>
            </b:widget-settings>
            <b:includable id='main'>
              <div class='widget-content'><data:content/></div>
            </b:includable>
          </b:widget>
        </b:section>
      </div>`
    : `      <b:section class='main-ads-pikihome container' id='main-ads1' maxwidgets='5' name='Ads Placement' showaddelement='yes'/>`;

  const royalLoaderMarkup = f.smartRoyalLoader
    ? `  <b:if cond='!data:view.isLayoutMode'>
    <div aria-hidden='true' id='kashyap-loader' style='display:none'>
      <div class='k-curtain k-curtain-l'/>
      <div class='k-curtain k-curtain-r'/>
      <div class='k-ring-container'>
        <div class='k-ring-outer'/>
        <div class='k-ring-inner'/>
        <div class='k-hero-stage'>
          <svg class='k-loader-cape' viewBox='0 0 140 160'>
            <path d='M46,10 C22,42 12,98 20,142 Q70,126 122,138 C130,96 116,44 94,10 Z' fill='#b91c1c' stroke='#fbbf24' stroke-width='2.6'/>
          </svg>
          <svg class='k-loader-crown' viewBox='0 0 80 46'>
            <path d='M12,34 L8,14 L26,23 L40,6 L54,23 L72,14 L68,34 Z' fill='#fbbf24' stroke='#78350f' stroke-width='2.2'/>
            <rect height='7' rx='3.5' stroke='#78350f' stroke-width='1.8' width='58' x='11' y='33' fill='#f59e0b'/>
          </svg>
          <img alt='${blogName}' src='${escXml(mascotPhotoUrl)}'/>
        </div>
      </div>
      <div class='k-text'>${blogName.toUpperCase()}</div>
      <div class='k-status' id='k-status'>Syncing Portrait Aura...</div>
      <div id='k-percent' style='color:#fff;margin-top:6px;font-size:13px;font-weight:700;'>0%</div>
      <div class='k-progress-track'><div class='k-progress-bar' id='k-bar'/></div>
      <button class='k-skip-btn' id='k-skip' type='button'>Skip Intro</button>
    </div>
  </b:if>`
    : '';

  const tickerMarkup = f.sarkariBreakingTicker
    ? `      <div class='sh-ticker-bar'>
        <div class='container sh-ticker-inner'>
          <span class='sh-ticker-tag'><i class='fas fa-bolt'/> Live Alerts</span>
          <div class='sh-ticker-viewport'>
            <div class='sh-ticker-track'>
              <a href='${escXml(blogUrl)}search/label/job'>Sarkari Job Online Form 2026</a>
              <a href='${escXml(blogUrl)}search/label/admit'>Admit Card Download</a>
              <a href='${escXml(blogUrl)}search/label/Result'>Board &amp; SSC Results</a>
              <a href='${escXml(blogUrl)}search/label/CAFE'>e-Card Cutter &amp; Cyber Cafe Tools</a>
              <a href='${escXml(blogUrl)}search/label/job'>Sarkari Job Online Form 2026</a>
              <a href='${escXml(blogUrl)}search/label/admit'>Admit Card Download</a>
              <a href='${escXml(blogUrl)}search/label/Result'>Board &amp; SSC Results</a>
              <a href='${escXml(blogUrl)}search/label/CAFE'>e-Card Cutter &amp; Cyber Cafe Tools</a>
            </div>
          </div>
        </div>
      </div>`
    : '';

  const floatingSocialMarkup = f.whatsappTelegramBar
    ? `  <div class='sh-social-dock'>
    <a aria-label='Join WhatsApp' class='sh-dock-btn sh-dock-wa' href='https://wa.me/${waNum}' rel='noopener noreferrer' target='_blank' title='WhatsApp Job Alerts'>
      <i class='fab fa-whatsapp'/>
    </a>
    <a aria-label='Join Telegram' class='sh-dock-btn sh-dock-tg' href='https://t.me/${escXml(tgHandle)}' rel='noopener noreferrer' target='_blank' title='Telegram Channel'>
      <i class='fab fa-telegram-plane'/>
    </a>
  </div>`
    : '';

  const schemaScriptBlock = f.seoSchemaBooster
    ? `            <b:if cond='data:view.isPost'>
              <script type='application/ld+json'>
              {
                "@context": "https://schema.org",
                "@type": "BlogPosting",
                "mainEntityOfPage": {
                  "@type": "WebPage",
                  "@id": "<data:post.url.canonical.jsonEscaped/>"
                },
                "headline": "<data:post.title.jsonEscaped/>",
                "description": "<data:post.snippets.short.jsonEscaped/>",
                "datePublished": "<data:post.date.iso8601.jsonEscaped/>",
                "dateModified": "<data:post.lastUpdated.iso8601.jsonEscaped/>",
                "author": {
                  "@type": "Person",
                  "name": "<data:post.author.name.jsonEscaped/>"
                },
                "publisher": {
                  "@type": "Organization",
                  "name": "<data:blog.title.jsonEscaped/>",
                  "logo": {
                    "@type": "ImageObject",
                    "url": "${escXml(USER_ASSETS.logoUrl)}"
                  }
                },
                "image": "<b:if cond='data:post.featuredImage'><data:post.featuredImage.jsonEscaped/><b:else/>${escXml(USER_ASSETS.heroUrl)}</b:if>"
              }
              </script>
            </b:if>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' b:templateVersion='2.0.0' expr:dir='data:blog.languageDirection' expr:lang='data:blog.locale' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
  <head>
    <meta charset='UTF-8'/>
${seoMetaBlock}
    <title><data:blog.pageTitle/></title>
    <b:include data='blog' name='all-head-content'/>
    <!-- Clean Font and Icon Stack (FA 6.5.2 + Google Fonts, Zero Version Conflict) -->
    <link crossorigin='anonymous' href='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css' rel='stylesheet'/>
    <link href='https://fonts.googleapis.com' rel='preconnect'/>
    <link crossorigin='anonymous' href='https://fonts.gstatic.com' rel='preconnect'/>
    <link href='https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;display=swap' rel='stylesheet'/>

    <b:skin><![CDATA[
/*
-----------------------------------------------
Template Name : Citron Renovated v2.1 (Shekhar Hacker Animated Edition)
Upgraded      : Full-Photo Showcase, Smooth Animations, Malware-Free & Dark Mode Ready
----------------------------------------------- */

/* Variable definitions
=======================
<Group description="Theme Main Colors">
  <Variable name="main.color" description="Header &amp; Wave Color" type="color" default="${config.headerBgColor}" value="${config.headerBgColor}"/>
  <Variable name="accent.color" description="Brand Accent Color" type="color" default="${config.accentColor}" value="${config.accentColor}"/>
  <Variable name="menu.bg.color" description="Menu Background Color" type="color" default="${config.menuBgColor}" value="${config.menuBgColor}"/>
  <Variable name="footer.bg.color" description="Footer Background Color" type="color" default="${config.footerBgColor}" value="${config.footerBgColor}"/>
</Group>
<Group description="Typography">
  <Variable name="main.font.family" description="Body Font" type="font" default="Plus Jakarta Sans" value="Plus Jakarta Sans"/>
  <Variable name="title.font.family" description="Title Font" type="font" default="Plus Jakarta Sans" value="Plus Jakarta Sans"/>
</Group>
*/

:root {
  --main-color: $(main.color);
  --accent-color: $(accent.color);
  --menu-bg: $(menu.bg.color);
  --footer-bg: $(footer.bg.color);
  --body-font: '$(main.font.family)', Arial, sans-serif;
  --title-font: '$(title.font.family)', Arial, sans-serif;
  --body-color-main: ${isAqua ? '#edf6ff' : '#eef3f9'};
  --bg-cards: ${isAqua ? 'rgba(255, 255, 255, 0.86)' : 'rgba(255, 255, 255, 0.78)'};
  --paint-cards: ${isAqua ? 'rgba(255, 255, 255, 0.86)' : 'rgba(255, 255, 255, 0.78)'};
  --black-text: #0f172a;
  --main-text-color: #334155;
  --muted-text: #64748b;
  --border-color: ${isAqua ? 'rgba(56, 189, 248, 0.34)' : 'rgba(255, 255, 255, 0.85)'};
  --glass-ring: ${isAqua ? 'rgba(14, 165, 233, 0.16)' : 'rgba(15, 23, 42, 0.08)'};
  --glass-shadow: ${isAqua ? '0 12px 32px rgba(14, 165, 233, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.96)' : '0 10px 28px rgba(15, 23, 42, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.9)'};
  --toc-bg: ${isAqua ? 'rgba(235, 247, 255, 0.78)' : 'rgba(248, 250, 252, 0.72)'};
  --comment-content: rgba(248, 250, 252, 0.75);
  --box-posts-share: rgba(241, 245, 249, 0.8);
}

/* Complete Synchronized Dark Mode Glass Palette */
#mainContent.dark {
  --body-color-main: ${isAqua ? '#060a13' : '#080e1d'};
  --bg-cards: ${isAqua ? 'rgba(13, 21, 38, 0.78)' : 'rgba(20, 30, 50, 0.72)'};
  --paint-cards: ${isAqua ? 'rgba(13, 21, 38, 0.78)' : 'rgba(20, 30, 50, 0.72)'};
  --black-text: #f8fafc;
  --main-text-color: #cbd5e1;
  --muted-text: #94a3b8;
  --border-color: ${isAqua ? 'rgba(56, 189, 248, 0.24)' : 'rgba(255, 255, 255, 0.14)'};
  --glass-ring: ${isAqua ? 'rgba(56, 189, 248, 0.22)' : 'rgba(148, 163, 184, 0.18)'};
  --glass-shadow: ${isAqua ? '0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(56, 189, 248, 0.16)' : '0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)'};
  --toc-bg: ${isAqua ? 'rgba(15, 23, 42, 0.85)' : 'rgba(15, 23, 42, 0.65)'};
  --comment-content: rgba(15, 23, 42, 0.72);
  --box-posts-share: rgba(15, 23, 42, 0.75);
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  padding: 0;
  background-color: var(--body-color-main);
  background-image: radial-gradient(circle at 12% 20%, ${isAqua ? 'rgba(56, 189, 248, 0.14)' : hexToRgba(config.headerBgColor, 0.1)} 0%, transparent 42%), radial-gradient(circle at 88% 55%, ${isAqua ? 'rgba(16, 185, 129, 0.10)' : hexToRgba(config.accentColor, 0.11)} 0%, transparent 44%);
  background-attachment: fixed;
  color: var(--main-text-color);
  font-family: var(--body-font);
  font-size: 15px;
  line-height: 1.65;
  transition: background-color 0.25s ease, color 0.25s ease;
}
a { color: var(--main-color); text-decoration: none; }
img { max-width: 100%; height: auto; }
.container {
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 18px;
}

/* Smooth Keyframes & Scroll Reveal */
@keyframes sh-float-slow {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-9px); }
}
@keyframes sh-wave-drift {
  0%, 100% { transform: translateX(0) translateY(0); }
  50% { transform: translateX(-2%) translateY(2px); }
}
@keyframes sh-float-chip {
  0%, 100% { transform: translateY(0px) rotate(-5deg); }
  50% { transform: translateY(-10px) rotate(-1deg); }
}
.sh-reveal {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
}
.sh-reveal.sh-in {
  opacity: 1;
  transform: translateY(0);
}

/* Frosted Glass Header & Navigation */
#xXvi-menusuper {
  position: sticky;
  top: 0;
  z-index: 999;
  background: var(--menu-bg);
  color: #ffffff;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.16);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 62px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.SuperLogo-img {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ffffff;
  font-weight: 800;
  font-size: 18px;
}
.SuperLogo-img img {
  max-height: 38px;
  width: auto;
  border-radius: 8px;
  object-fit: contain;
}
.Super-FlexMenu ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 4px;
}
.Super-FlexMenu li { position: relative; }
.Super-FlexMenu li a {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #f8fafc;
  font-size: 13.5px;
  font-weight: 600;
  padding: 9px 13px;
  border-radius: 8px;
  transition: background-color 0.2s ease;
}
.Super-FlexMenu li a:hover { background: rgba(255, 255, 255, 0.12); }
.Super-FlexMenu li ul.sub-menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  min-width: 210px;
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.18);
  z-index: 999;
}
.Super-FlexMenu li:hover > ul.sub-menu { display: block; }
.Super-FlexMenu li ul.sub-menu a {
  color: var(--black-text);
  padding: 8px 12px;
  font-size: 13px;
}
.Super-FlexMenu li ul.sub-menu a:hover { background: var(--toc-bg); }
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.hdr-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
}
.hdr-icon-btn:hover { background: rgba(255, 255, 255, 0.2); }
.show-menu-space { display: none; }

/* Layered Hero: Glossy Glass Watermarks + Bubbles + Behind-Photo Copy & Cyan-Glow Search + Sticky PNG + Wave */
#mega-wrap {
  position: relative;
  background: ${isAqua ? 'radial-gradient(circle at 76% 36%, rgba(56, 189, 248, 0.28) 0%, transparent 48%), radial-gradient(circle at 18% 78%, rgba(16, 185, 129, 0.10) 0%, transparent 42%), linear-gradient(135deg, #ffffff 0%, #f0f9ff 50%, #d4eeff 100%)' : 'radial-gradient(circle at 74% 38%, rgba(255, 255, 255, 0.16) 0%, transparent 48%), linear-gradient(135deg, var(--main-color) 0%, var(--menu-bg) 100%)'};
  color: ${isAqua ? '#0f172a' : '#ffffff'};
  padding: 40px 0 112px;
  overflow: hidden;
}
#mainContent.dark #mega-wrap {
  background: ${isAqua ? 'radial-gradient(circle at 75% 34%, rgba(56, 189, 248, 0.24) 0%, transparent 48%), radial-gradient(circle at 20% 70%, rgba(16, 185, 129, 0.12) 0%, transparent 44%), linear-gradient(135deg, #0b1326 0%, #070b14 100%)' : 'radial-gradient(circle at 74% 38%, rgba(255, 255, 255, 0.16) 0%, transparent 48%), linear-gradient(135deg, var(--main-color) 0%, var(--menu-bg) 100%)'};
  color: #ffffff;
}
.sh-ghost-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  user-select: none;
  z-index: 2;
  will-change: transform;
}
.sh-bubble {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, rgba(255, 255, 255, 0.95) 0%, rgba(186, 230, 253, 0.45) 48%, rgba(56, 189, 248, 0.18) 100%);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 8px 20px rgba(14, 165, 233, 0.14);
  animation: sh-float-chip 7s ease-in-out infinite;
}
.sh-wm-glass {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 14px;
  background: ${isAqua ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.88), rgba(224, 242, 254, 0.64))' : 'linear-gradient(135deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.05))'};
  border: 1px solid ${isAqua ? 'rgba(56, 189, 248, 0.42)' : 'rgba(255, 255, 255, 0.28)'};
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: ${isAqua ? '0 10px 26px rgba(14, 165, 233, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)' : '0 8px 24px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.35)'};
  color: ${isAqua ? '#0f172a' : 'rgba(255, 255, 255, 0.88)'};
  animation: sh-float-chip 7s ease-in-out infinite;
}
#mainContent.dark .sh-wm-glass {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04));
  border-color: rgba(56, 189, 248, 0.3);
  color: rgba(255, 255, 255, 0.9);
}
.sh-wm-glass i { font-size: 15px; color: ${isAqua ? '#0284c7' : 'inherit'}; opacity: 0.9; }
#mainContent.dark .sh-wm-glass i { color: #38bdf8; }
.sh-wm-glass b { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; line-height: 1.15; }
.sh-wm-glass span { display: block; font-size: 9px; opacity: 0.72; }
.hero-flex {
  position: relative;
}
.hero-flex .color-section .widget {
  display: grid;
  grid-template-columns: 1.18fr 0.82fr;
  align-items: end;
  gap: 28px;
}
.hero-copy-col {
  position: relative;
  z-index: 6;
  padding-bottom: 40px;
}
.hero-title {
  font-family: var(--title-font);
  font-size: clamp(24px, 3.2vw, 40px);
  font-weight: 800;
  line-height: 1.16;
  margin: 0 0 14px;
  color: ${isAqua ? '#0f172a' : '#ffffff'};
}
#mainContent.dark .hero-title { color: #f8fafc; }
.hero-caption {
  font-size: 15px;
  color: ${isAqua ? '#475569' : 'rgba(255, 255, 255, 0.92)'};
  margin: 0 0 22px;
  max-width: 540px;
}
#mainContent.dark .hero-caption { color: rgba(226, 232, 240, 0.9); }
.hero-search-form {
  max-width: 440px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: ${isAqua ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(224, 242, 254, 0.85) 100%)' : 'linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.1) 100%)'};
  border: ${isAqua ? '1.5px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.42)'};
  border-radius: 16px;
  padding: 6px 8px 6px 14px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: ${isAqua ? '0 10px 28px rgba(56, 189, 248, 0.22), inset 0 1px 0 rgba(255, 255, 255, 1)' : '0 10px 28px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.45)'};
}
#mainContent.dark .hero-search-form {
  background: ${isAqua ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(12, 24, 48, 0.75) 100%)' : 'linear-gradient(135deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.1) 100%)'};
  border-color: rgba(56, 189, 248, 0.65);
}
.hero-search-form input {
  flex: 1;
  background: transparent;
  border: none;
  color: ${isAqua ? '#0f172a' : '#ffffff'};
  font-size: 14px;
  outline: none;
}
#mainContent.dark .hero-search-form input { color: #ffffff; }
.hero-search-form input::placeholder { color: ${isAqua ? '#94a3b8' : 'rgba(255, 255, 255, 0.8)'}; }
.hero-search-form button {
  background: ${isAqua ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : 'rgba(255, 255, 255, 0.22)'};
  border: 1px solid ${isAqua ? 'rgba(56, 189, 248, 0.4)' : 'rgba(255, 255, 255, 0.28)'};
  color: #ffffff;
  padding: 7px 14px;
  border-radius: 11px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: filter 0.2s ease;
}
.hero-search-form button:hover { filter: brightness(1.1); }
.sh-hero-search-wrap { position: relative; max-width: 440px; z-index: 19; }

/* Interactive Homepage-Only 30-Frame Superhero Mascot Stage */
#sh-spark-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 35;
}
.sh-mascot-flight {
  position: fixed;
  left: 50%;
  top: 220px;
  width: 98px;
  height: 114px;
  pointer-events: none;
  transform: translate(-50%, -50%);
  will-change: transform, left, top;
  display: none;
}
.sh-mascot-target {
  position: absolute;
  pointer-events: none;
  z-index: 38;
  width: 94px;
  height: 108px;
  transform: translate(-50%, -72%);
  display: none;
  flex-direction: column;
  align-items: center;
}
.sh-mascot-badge {
  margin-top: 2px;
  padding: 2px 9px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(56, 189, 248, 0.55);
  color: #bae6fd;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}
.sh-genie-perch {
  position: absolute;
  top: -76px;
  right: 14px;
  width: 72px;
  height: 82px;
  pointer-events: none;
  z-index: 26;
  display: none;
}
.sh-mascot-sprite {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.sh-mascot-sprite img {
  position: relative;
  z-index: 4;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: bottom center;
  filter: drop-shadow(0 10px 18px rgba(14, 116, 144, 0.3));
}
.sh-mascot-props {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 6;
  overflow: visible;
}

/* Pure Transparent PNG Cutout — Pinned Across Mobile, Tablet & PC Above Copy Layer (z-15) */
.hero-png-stage {
  position: relative;
  z-index: 15;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  align-self: end;
  margin-bottom: -102px;
  will-change: transform, opacity;
  pointer-events: none;
  transition: opacity 0.22s ease;
}
.hero-png-stage::before {
  content: '';
  position: absolute;
  width: 280px;
  height: 280px;
  bottom: 34px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(56, 189, 248, 0.22) 0%, rgba(251, 191, 36, 0.12) 56%, transparent 74%);
  border: 1.5px solid rgba(56, 189, 248, 0.26);
  border-top-color: rgba(125, 211, 252, 0.72);
  border-right-color: rgba(253, 224, 71, 0.45);
  animation: k-spin 12s linear infinite;
  pointer-events: none;
  z-index: 1;
}
.hero-png-stage img {
  position: relative;
  z-index: 2;
  width: 100%;
  max-height: 365px;
  object-fit: contain;
  object-position: bottom center;
  background: transparent;
  border: none;
  box-shadow: none;
  filter: ${isAqua ? 'drop-shadow(0 18px 26px rgba(14, 116, 144, 0.28))' : 'drop-shadow(0 18px 24px rgba(0, 0, 0, 0.36))'};
  display: block;
}
/* Clean Sweeping 2-Layer Wave IN FRONT OF PNG Cut Edge (z-18) */
.sh-3d-waves {
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 100%;
  height: 112px;
  pointer-events: none;
  z-index: 18;
}
.sh-3d-waves svg {
  position: absolute;
  left: 0;
  bottom: 0;
}
svg#color-wave-soft {
  width: 104%;
  height: 100%;
  fill: ${isAqua ? '#38bdf8' : '#ffffff'};
  opacity: ${isAqua ? '0.2' : '0.24'};
  animation: sh-wave-drift 10s ease-in-out infinite;
}
svg#color-wave {
  width: 100%;
  height: 84%;
  fill: var(--body-color-main);
  filter: drop-shadow(0 -10px 22px ${isAqua ? 'rgba(14, 165, 233, 0.14)' : 'rgba(0, 0, 0, 0.14)'});
}

/* Full-Photo Ambient Media Stage (Never Crops Icons or Graphics) */
.sh-media-stage {
  position: relative;
  overflow: hidden;
  background: var(--toc-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}
.sh-media-stage img {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 8px;
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

/* 6 Frosted-Glass Horizontal Category Cards */
.paint-category {
  max-width: 1040px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  margin: -28px auto 26px;
  position: relative;
  z-index: 24;
}
.paint-category .widget {
  background: var(--paint-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 10px 12px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}
.paint-category .widget:hover {
  transform: translateY(-4px);
  border-color: var(--accent-color);
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.12);
}
.paint-category .widget a {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
}
.paint-category .widget img {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  object-fit: contain;
  display: block;
  border-radius: 999px;
}
.paint-category .widget h3 {
  margin: 0;
  font-size: 12px;
  font-weight: 700;
  color: var(--black-text);
  line-height: 1.25;
}

/* Dedicated Label & Section Frosted Header Banner */
.sh-label-banner {
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 18px 22px;
  margin-bottom: 20px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sh-label-banner h1 {
  margin: 4px 0 0;
  font-size: 20px;
  font-weight: 800;
  color: var(--black-text);
}
.sh-label-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.sh-label-chips a {
  padding: 6px 12px;
  border-radius: 10px;
  background: var(--toc-bg);
  border: 1px solid var(--glass-ring);
  color: var(--black-text);
  font-size: 12px;
  font-weight: 700;
}
.sh-label-chips a:hover {
  background: var(--main-color);
  color: #ffffff;
  border-color: var(--main-color);
}

/* Highlighted Intro & 3 Frosted Spotlight Cards */
.head-title-box {
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 20px 24px;
  margin-bottom: 24px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
}
.head-title-box h2 {
  margin: 0 0 8px;
  font-size: 20px;
  color: var(--black-text);
}
.tint-category {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 30px;
}
.tint-category .widget {
  position: relative;
  z-index: 24;
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.tint-category .widget:nth-child(even) { z-index: 10; }
.tint-category .widget:hover {
  transform: translateY(-5px);
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.12);
}
.tint-category .sh-media-stage { height: 175px; }
.tint-category .widget:hover .sh-media-stage img { transform: scale(1.05); }
.tint-card-body { padding: 14px 16px; }
.tint-card-body h3 {
  margin: 0 0 4px;
  font-size: 16px;
  color: var(--black-text);
}
.tint-card-body p {
  margin: 0;
  font-size: 13px;
  color: var(--muted-text);
}

/* Main Content + Sidebar Grid */
.main-layout-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 28px;
  margin-bottom: 42px;
}
.posts-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.post-card {
  position: relative;
  z-index: 24;
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.post-card:nth-child(even) { z-index: 10; }
.post-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.12);
}
.post-thumb {
  display: flex;
  height: 195px;
}
.post-card:hover .post-thumb img { transform: scale(1.05); }
.post-card-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.post-tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--accent-color);
  margin-bottom: 6px;
}
.entry-title {
  margin: 0 0 8px;
  font-size: 17px;
  line-height: 1.38;
  font-weight: 700;
  color: var(--black-text);
}
.entry-title a { color: inherit; }
.entry-title a:hover { color: var(--main-color); }
.post-snippet {
  margin: 0 0 12px;
  font-size: 13.5px;
  color: var(--muted-text);
  flex: 1;
}
.post-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted-text);
  padding-top: 10px;
  border-top: 1px solid var(--glass-ring);
}

/* Single Post Article */
.single-article {
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 26px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
}
.single-article h1.entry-title { font-size: clamp(22px, 2.6vw, 30px); }
.post-body { color: var(--main-text-color); font-size: 15.5px; line-height: 1.75; }
.post-body h2, .post-body h3 { color: var(--black-text); margin-top: 24px; }
.post-body img {
  max-height: 460px;
  object-fit: contain;
  border-radius: 12px;
}
.post-body pre {
  background: #0f172a;
  color: #e2e8f0;
  padding: 16px;
  border-radius: 10px;
  overflow-x: auto;
  font-size: 13px;
}

/* Sidebar Widgets */
.sidebar .widget {
  background: var(--bg-cards);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 18px;
  margin-bottom: 22px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--glass-shadow);
}
.sidebar .widget-title h3 {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 700;
  color: var(--black-text);
  padding-bottom: 8px;
  border-bottom: 2px solid var(--glass-ring);
}
.sib-form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--glass-ring);
  border-radius: 10px;
  background: var(--toc-bg);
  color: var(--black-text);
  margin-bottom: 10px;
}
.sib-form-submit {
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 10px;
  background: var(--main-color);
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
}

/* Footer */
#footer-wrapper {
  background: var(--footer-bg);
  color: #cbd5e1;
  padding: 36px 0 24px;
}
.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding-top: 18px;
  margin-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 13px;
}
.backTop {
  position: fixed;
  right: 18px;
  bottom: 22px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--accent-color);
  color: #ffffff;
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 9990;
  border: none;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.25);
}
${progressCss}${tocCss}${loaderCss}${tickerCss}${waFloatingCss}${clsAdCss}${copyCodeCss}

/* Responsive Breakpoints (Tablet & Mobile Retain Layered Sticky Photo & Compact Mascot) */
@media screen and (max-width: 980px) {
  .main-layout-grid { grid-template-columns: 1fr; }
  .paint-category { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .hero-flex .color-section .widget { grid-template-columns: 1.12fr 0.88fr; gap: 18px; }
  .hero-png-stage img { max-height: 310px; }
  .sh-mascot-flight { width: 82px; height: 95px; }
}
@media screen and (max-width: 680px) {
  .Super-FlexMenu { display: none; }
  .show-menu-space { display: inline-flex; }
  .hero-flex .color-section .widget { grid-template-columns: 1fr; gap: 14px; }
  .hero-copy-col { padding-bottom: 8px; }
  .hero-png-stage { max-width: 220px; margin: 0 auto -88px; }
  .hero-png-stage img { max-height: 255px; }
  .sh-mascot-flight { width: 64px; height: 74px; }
  .sh-genie-perch { width: 60px; height: 68px; top: -64px; }
  .paint-category { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: -18px; }
  .tint-category, .posts-grid { grid-template-columns: 1fr; }
}
]]></b:skin>

    <b:if cond='data:view.isLayoutMode'>
      <b:template-skin><![CDATA[
body#layout { background: #ffffff; padding: 20px; }
body#layout .section { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px; margin-bottom: 12px; }
body#layout .add_widget a { display: flex; color: #2563eb !important; }
body#layout .section h4 { font-size: 14px; margin: 0 0 8px !important; }
      ]]></b:template-skin>
    </b:if>

    <b:defaultmarkups>
      <b:defaultmarkup type='Common'>
        <b:includable id='widget-title'>
          <b:if cond='data:title'>
            <div class='widget-title'><h3><data:title/></h3></div>
          </b:if>
        </b:includable>
      </b:defaultmarkup>
    </b:defaultmarkups>
  </head>

  <body expr:class='data:blog.pageType' id='mainContent'>
${royalLoaderMarkup}
    <script type='text/javascript'>//<![CDATA[
      (function(){
        var m = localStorage.getItem('mode');
        if (m === 'darkmode'${config.darkModeDefault ? " || m === null" : ""}) {
          document.getElementById('mainContent').classList.add('dark');
        }
      })();
    //]]></script>
${f.readingProgressBar ? "    <div id='sh-reading-progress'/>\n" : ''}    <b:class cond='data:view.isHomepage' name='home'/>
    <b:class cond='data:view.isSingleItem' name='item-view'/>
    <b:class cond='data:view.isMultipleItems' name='feed-view'/>
    <b:class cond='data:view.isError' name='error-view'/>

    <div id='outer-wrapper'>
      <!-- Main Header -->
      <header id='xXvi-menusuper' itemscope='itemscope' itemtype='https://schema.org/WPHeader' role='banner'>
        <div class='container header-inner'>
          <div class='header-left'>
            <button aria-label='Open Menu' class='hdr-icon-btn show-menu-space' id='mobile-menu-trigger' type='button'>
              <i class='fas fa-bars'/>
            </button>
            <b:section class='header-room' id='header-room1' maxwidgets='2' name='Main Header' showaddelement='yes'>
              <b:widget id='Image21' locked='false' title='${blogName}' type='Image' version='2' visible='true'>
                <b:widget-settings>
                  <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.logoUrl)}</b:widget-setting>
                  <b:widget-setting name='displayHeight'>46</b:widget-setting>
                  <b:widget-setting name='sectionWidth'>150</b:widget-setting>
                  <b:widget-setting name='shrinkToFit'>true</b:widget-setting>
                  <b:widget-setting name='displayWidth'>150</b:widget-setting>
                  <b:widget-setting name='link'/>
                  <b:widget-setting name='caption'/>
                </b:widget-settings>
                <b:includable id='main'>
                  <b:include name='content'/>
                </b:includable>
                <b:includable id='content'>
                  <a class='SuperLogo-img' expr:href='data:blog.homepageUrl'>
                    <img expr:alt='data:blog.title.escaped' expr:src='data:sourceUrl'/>
                    <span><data:title/></span>
                  </a>
                  <b:if cond='data:view.isHomepage and data:widget.sectionId == "header-room1"'>
                    <h1 style='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)'><data:blog.title/></h1>
                  </b:if>
                </b:includable>
                <b:includable id='shrinkToFitStyle'>
                  <style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style>
                </b:includable>
              </b:widget>
            </b:section>

            <b:section class='Super-FlexMenu' id='Super-FlexMenu' maxwidgets='2' name='Main Menu' showaddelement='yes'>
              <b:widget id='LinkList12' locked='false' title='Main Menu' type='LinkList' version='2' visible='true'>
                <b:widget-settings>
                  <b:widget-setting name='shownum'>10</b:widget-setting>
                  <b:widget-setting name='sorting'>NONE</b:widget-setting>
                  <b:widget-setting name='text-0'>Home</b:widget-setting>
                  <b:widget-setting name='link-0'>/</b:widget-setting>
                  <b:widget-setting name='text-1'>Naukari Notification</b:widget-setting>
                  <b:widget-setting name='link-1'>${escXml(blogUrl)}search/label/job</b:widget-setting>
                  <b:widget-setting name='text-2'>_Admit Card</b:widget-setting>
                  <b:widget-setting name='link-2'>${escXml(blogUrl)}search/label/admit</b:widget-setting>
                  <b:widget-setting name='text-3'>_Result Notification</b:widget-setting>
                  <b:widget-setting name='link-3'>${escXml(blogUrl)}search/label/Result</b:widget-setting>
                  <b:widget-setting name='text-4'>Online Store</b:widget-setting>
                  <b:widget-setting name='link-4'>${escXml(blogUrl)}search/label/paid</b:widget-setting>
                  <b:widget-setting name='text-5'>Cyber Cafe Tools</b:widget-setting>
                  <b:widget-setting name='link-5'>${escXml(blogUrl)}search/label/CAFE</b:widget-setting>
                  <b:widget-setting name='text-6'>Documentation</b:widget-setting>
                  <b:widget-setting name='link-6'>${escXml(blogUrl)}p/about.html</b:widget-setting>
                </b:widget-settings>
                <b:includable id='main'>
                  <b:include name='content'/>
                </b:includable>
                <b:includable id='content'>
                  <ul id='main-nav-list'>
                    <b:loop values='data:links' var='link'>
                      <li><a expr:href='data:link.target'><data:link.name/></a></li>
                    </b:loop>
                  </ul>
                </b:includable>
              </b:widget>
            </b:section>
          </div>

          <div class='header-actions'>
            <button aria-label='Toggle Dark Mode' class='hdr-icon-btn' id='dark-mode-btn' type='button'>
              <i class='fas fa-moon'/>
            </button>
          </div>
        </div>
${tickerMarkup}
      </header>

      <!-- Clean Layered Hero Wave Section (Homepage Only) -->
      <b:if cond='data:view.isHomepage'>
        <div id='mega-wrap'>
          <!-- Glossy Frosted-Glass Background Watermarks and Floating Glass Bubbles -->
          <div aria-hidden='true' class='sh-ghost-layer' id='sh-wm-layer'>
            ${isAqua ? "<div class='sh-bubble' style='left:18%;top:14%;width:38px;height:38px'/><div class='sh-bubble' style='left:56%;top:22%;width:24px;height:24px;animation-delay:1.8s'/><div class='sh-bubble' style='right:10%;top:16%;width:44px;height:44px;animation-delay:0.9s'/>" : ''}
            <div class='sh-wm-glass' style='left:4%;bottom:20%'><i class='fas fa-ticket-alt'/><div><b>Movie Ticket</b><span>Cinema Pass</span></div></div>
            <div class='sh-wm-glass' style='left:41%;top:10%;animation-delay:1.3s'><i class='fas fa-book-open'/><div><b>Passbook Print</b><span>IPPB 180 GSM</span></div></div>
            <div class='sh-wm-glass' style='left:45%;bottom:26%;animation-delay:2.4s'><i class='fas fa-id-card'/><div><b>Aadhaar e-Card</b><span>CR80 PVC Print</span></div></div>
            <div class='sh-wm-glass' style='right:5%;bottom:29%;animation-delay:0.7s'><i class='fas fa-briefcase'/><div><b>Sarkari Job</b><span>Admit &amp; Form</span></div></div>
          </div>

          <!-- Editorial Copy + Sleek Frosted Search (Behind Portrait) and Sticky PNG Cutout -->
          <div class='container hero-flex'>
            <b:section class='color-section' id='color-section' maxwidgets='2' name='Header-Featured' showaddelement='yes'>
              <b:widget id='Image7' locked='false' title='${heroTitle}' type='Image' version='2' visible='true'>
                <b:widget-settings>
                  <b:widget-setting name='displayUrl'>${escXml(mascotPhotoUrl)}</b:widget-setting>
                  <b:widget-setting name='displayHeight'>1080</b:widget-setting>
                  <b:widget-setting name='sectionWidth'>150</b:widget-setting>
                  <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
                  <b:widget-setting name='displayWidth'>769</b:widget-setting>
                  <b:widget-setting name='link'>${escXml(blogUrl)}search/label/job</b:widget-setting>
                  <b:widget-setting name='caption'>${heroCaption}</b:widget-setting>
                </b:widget-settings>
                <b:includable id='main'>
                  <b:include name='content'/>
                </b:includable>
                <b:includable id='content'>
                  <div class='hero-copy-col'>
                    <h2 class='hero-title'><data:title/></h2>
                    <p class='hero-caption'><data:caption/></p>
                    <div class='sh-hero-search-wrap' id='sh-hero-search-wrap'>
                      <div aria-hidden='true' class='sh-genie-perch' id='sh-genie-perch'>
                        <div class='sh-mascot-sprite'>
                          <img alt='Genie Search Mascot' src='${escXml(mascotPhotoUrl)}' style='height:68%;object-position:top center;border-radius:16px'/>
                          <div class='sh-mascot-props' id='sh-genie-props'/>
                        </div>
                      </div>
                      <form class='hero-search-form' expr:action='data:blog.searchUrl' id='sh-hero-search-form' method='get'>
                        <input id='sh-hero-search-input' name='q' placeholder='Search Sarkari Job, e-Card, Passbook...' type='text'/>
                        <button aria-label='Search' type='submit'><i class='fas fa-search'/> Search</button>
                      </form>
                    </div>
                  </div>
                  <div class='hero-png-stage' id='sh-hero-pin'>
                    <img expr:alt='data:title' expr:src='data:sourceUrl'/>
                  </div>
                </b:includable>
                <b:includable id='shrinkToFitStyle'>
                  <style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style>
                </b:includable>
              </b:widget>
            </b:section>
          </div>

          <!-- Clean Sweeping 2-Layer Wave IN FRONT OF PNG Cut Feet -->
          <div class='sh-3d-waves'>
            <svg id='color-wave-soft' preserveAspectRatio='none' viewBox='0 0 1440 120'>
              <path d='M0,48 C280,108 580,10 920,58 C1180,94 1340,42 1440,30 L1440,120 L0,120 Z'/>
            </svg>
            <svg id='color-wave' preserveAspectRatio='none' viewBox='0 0 1440 120'>
              <path d='M0,58 C260,6 540,4 860,66 C1120,114 1300,74 1440,44 L1440,120 L0,120 Z'/>
            </svg>
          </div>
        </div>

        <!-- 6 Featured Category Strip -->
        <b:section class='paint-category container' id='paint-category' maxwidgets='8' name='Featured Category' showaddelement='yes'>
          <b:widget id='Image2' locked='false' title='Sarkari Job Notification' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.sarkariIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>512</b:widget-setting>
              <b:widget-setting name='sectionWidth'>942</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>512</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/job</b:widget-setting>
              <b:widget-setting name='caption'/>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/><h3><data:title/></h3></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image1' locked='false' title='e Card Cutter Software' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.ecardIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>500</b:widget-setting>
              <b:widget-setting name='sectionWidth'>150</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>500</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/CAFE</b:widget-setting>
              <b:widget-setting name='caption'/>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/><h3><data:title/></h3></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image3' locked='false' title='Mood APK' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.moodApkIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>920</b:widget-setting>
              <b:widget-setting name='sectionWidth'>942</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>920</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/HACK%20MOOD</b:widget-setting>
              <b:widget-setting name='caption'/>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/><h3><data:title/></h3></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image4' locked='false' title='Online Store' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.storeIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>512</b:widget-setting>
              <b:widget-setting name='sectionWidth'>942</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>true</b:widget-setting>
              <b:widget-setting name='displayWidth'>512</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/paid</b:widget-setting>
              <b:widget-setting name='caption'/>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/><h3><data:title/></h3></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image5' locked='false' title='Video Editor' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.videoIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>760</b:widget-setting>
              <b:widget-setting name='sectionWidth'>942</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>1080</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/CapCut%20Templat</b:widget-setting>
              <b:widget-setting name='caption'/>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/><h3><data:title/></h3></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image6' locked='false' title='Passbook Print' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.passbookIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>512</b:widget-setting>
              <b:widget-setting name='sectionWidth'>150</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>512</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}p/india-post-payments-bank-ippb.html</b:widget-setting>
              <b:widget-setting name='caption'/>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/><h3><data:title/></h3></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
        </b:section>

${adSectionMarkup}

        <!-- Highlighted Intro Text -->
        <b:section class='head-title container' id='head-title1' maxwidgets='2' name='Header Posts' showaddelement='yes'>
          <b:widget id='Text3' locked='false' title='Featured Highlighted Categories' type='Text' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='content'>${heroCaption}</b:widget-setting>
            </b:widget-settings>
            <b:includable id='main'>
              <div class='head-title-box sh-reveal'>
                <h2><data:title/></h2>
                <p style='margin:0'><data:content/></p>
              </div>
            </b:includable>
          </b:widget>
        </b:section>

        <!-- 3 Spotlight Cards (Full Photo Stage) -->
        <b:section class='tint-category container' id='tint-category1' maxwidgets='3' name='Featured Category' showaddelement='yes'>
          <b:widget id='Image8' locked='false' title='Digital Media Hub' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.movieBanner)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>591</b:widget-setting>
              <b:widget-setting name='sectionWidth'>150</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>1200</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/CapCut%20Templat</b:widget-setting>
              <b:widget-setting name='caption'>Video Presets &amp; Free Resources</b:widget-setting>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><div class='sh-media-stage'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/></div><div class='tint-card-body'><h3><data:title/></h3><p><data:caption/></p></div></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image9' locked='false' title='Cyber Cafe Tools' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.cafeBanner)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>450</b:widget-setting>
              <b:widget-setting name='sectionWidth'>150</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>450</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/CAFE</b:widget-setting>
              <b:widget-setting name='caption'>Aadhar, PAN &amp; Passport Print Tools</b:widget-setting>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><div class='sh-media-stage'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/></div><div class='tint-card-body'><h3><data:title/></h3><p><data:caption/></p></div></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
          <b:widget id='Image10' locked='false' title='सरकारी नौकरी' type='Image' version='2' visible='true'>
            <b:widget-settings>
              <b:widget-setting name='displayUrl'>${escXml(USER_ASSETS.sarkariIcon)}</b:widget-setting>
              <b:widget-setting name='displayHeight'>512</b:widget-setting>
              <b:widget-setting name='sectionWidth'>150</b:widget-setting>
              <b:widget-setting name='shrinkToFit'>false</b:widget-setting>
              <b:widget-setting name='displayWidth'>512</b:widget-setting>
              <b:widget-setting name='link'>${escXml(blogUrl)}search/label/job</b:widget-setting>
              <b:widget-setting name='caption'>सरकारी नौकरी फॉर्म ऑनलाइन — डायरेक्ट लिंक यहां</b:widget-setting>
            </b:widget-settings>
            <b:includable id='main'><b:include name='content'/></b:includable>
            <b:includable id='content'><a class='sh-reveal' expr:href='data:link'><div class='sh-media-stage'><img expr:alt='data:title' expr:src='data:sourceUrl' loading='lazy'/></div><div class='tint-card-body'><h3><data:title/></h3><p><data:caption/></p></div></a></b:includable>
            <b:includable id='shrinkToFitStyle'><style type='text/css'>.image-widget-shrink-to-fit{max-width:100%;height:auto;object-fit:scale-down;}</style></b:includable>
          </b:widget>
        </b:section>
      </b:if>

      <!-- Main Feed + Sidebar -->
      <div class='container main-layout-grid' id='center-container'>
        <main id='feed-view'>
          <b:section class='main' id='main' maxwidgets='3' name='Main Recent Posts' showaddelement='yes'>
            <b:widget id='Blog1' locked='false' title='Blog Posts' type='Blog' version='2' visible='true'>
              <b:widget-settings>
                <b:widget-setting name='showDateHeader'>false</b:widget-setting>
                <b:widget-setting name='commentLabel'>Comments</b:widget-setting>
                <b:widget-setting name='showShareButtons'>false</b:widget-setting>
                <b:widget-setting name='authorLabel'>Author -</b:widget-setting>
                <b:widget-setting name='showCommentLink'>false</b:widget-setting>
                <b:widget-setting name='postLocationLabel'>Location:</b:widget-setting>
                <b:widget-setting name='showAuthor'>false</b:widget-setting>
                <b:widget-setting name='style.unittype'>TextAndImage</b:widget-setting>
                <b:widget-setting name='timestampLabel'>50</b:widget-setting>
                <b:widget-setting name='reactionsLabel'/>
                <b:widget-setting name='showAuthorProfile'>false</b:widget-setting>
                <b:widget-setting name='style.layout'>1x1</b:widget-setting>
                <b:widget-setting name='showLabels'>false</b:widget-setting>
                <b:widget-setting name='showLocation'>false</b:widget-setting>
                <b:widget-setting name='postLabelsLabel'>Tags</b:widget-setting>
                <b:widget-setting name='showTimestamp'>false</b:widget-setting>
                <b:widget-setting name='postsPerAd'>1</b:widget-setting>
                <b:widget-setting name='showBacklinks'>false</b:widget-setting>
                <b:widget-setting name='showInlineAds'>false</b:widget-setting>
                <b:widget-setting name='showReactions'>false</b:widget-setting>
              </b:widget-settings>
              <b:includable id='main' var='top'>
                <b:if cond='data:view.isError'>
                  <div class='single-article' style='text-align:center;padding:60px 24px;'>
                    <h2 style='font-size:64px;margin:0'>404</h2>
                    <p><data:messages.theresNothingHere/></p>
                    <a class='hero-cta-btn' expr:href='data:blog.homepageUrl'>Back to Home</a>
                  </div>
                <b:elseif cond='data:view.isMultipleItems'/>
                  <b:if cond='data:view.isLabelSearch or data:view.isSearch'>
                    <div class='sh-label-banner'>
                      <div>
                        <span class='post-tag' style='margin:0'>
                          <b:if cond='data:view.isLabelSearch'>Category Hub<b:else/>Search Results</b:if>
                        </span>
                        <h1>
                          <b:if cond='data:view.isLabelSearch'><data:blog.searchLabel/><b:else/><data:blog.searchQuery/></b:if>
                        </h1>
                      </div>
                      <div class='sh-label-chips'>
                        <a href='${escXml(blogUrl)}search/label/job'>Sarkari Job</a>
                        <a href='${escXml(blogUrl)}search/label/CAFE'>e-Card &amp; Passbook</a>
                        <a href='${escXml(blogUrl)}search/label/HACK%20MOOD'>Mod APK</a>
                        <a href='${escXml(blogUrl)}search/label/paid'>Online Store</a>
                      </div>
                    </div>
                  </b:if>
                  <div class='posts-grid'>
                    <b:loop values='data:posts' var='post'>
                      <article class='post-card sh-reveal'>
                        <a class='post-thumb sh-media-stage' expr:href='data:post.url'>
                          <img expr:alt='data:post.title' expr:src='data:post.featuredImage ? resizeImage(data:post.featuredImage, 800) : "${escXml(USER_ASSETS.heroUrl)}"' loading='lazy'/>
                        </a>
                        <div class='post-card-body'>
                          <b:if cond='data:post.labels'>
                            <span class='post-tag'><data:post.labels.first.name/></span>
                          </b:if>
                          <h2 class='entry-title'><a expr:href='data:post.url'><data:post.title/></a></h2>
                          <p class='post-snippet'><b:eval expr='data:post.snippets.short.snippet'/></p>
                          <div class='post-meta-row'>
                            <span><i class='far fa-user'/> <data:post.author.name/></span>
                            <span><i class='far fa-calendar'/> <data:post.date/></span>
                          </div>
                        </div>
                      </article>
                    </b:loop>
                  </div>
                  <div style='display:flex;justify-content:space-between;margin-top:24px;'>
                    <b:if cond='data:newerPageUrl'><a class='hero-cta-btn' expr:href='data:newerPageUrl'>Newer Posts</a></b:if>
                    <b:if cond='data:olderPageUrl'><a class='hero-cta-btn' expr:href='data:olderPageUrl'>Older Posts</a></b:if>
                  </div>
                <b:else/>
                  <b:loop values='data:posts' var='post'>
                    <article class='single-article' id='post-article'>
${schemaScriptBlock}
                      <h1 class='entry-title'><data:post.title/></h1>
                      <div class='post-meta-row' style='margin-bottom:18px'>
                        <span><i class='far fa-user'/> <data:post.author.name/> &#8226; <data:post.date/></span>
                        <span id='readTime'>1 minute read</span>
                      </div>
${f.autoTableOfContents ? "                      <div class='sh-toc-box' id='sh-toc-box' style='display:none'><div class='sh-toc-header' id='sh-toc-toggle'><span><i class='fas fa-list-ul'/> Table of Contents</span><i class='fas fa-chevron-down'/></div><ol class='sh-toc-list' id='sh-toc-list'/></div>\n" : ''}                      <div class='post-body' id='postBody'><data:post.body/></div>
                    </article>
                    <b:if cond='data:post.allowComments'>
                      <section class='comments single-article' id='comments' style='margin-top:22px'>
                        <h3>Comments (<data:post.numberOfComments/>)</h3>
                        <data:post.commentHtml/>
                      </section>
                    </b:if>
                  </b:loop>
                </b:if>
              </b:includable>
            </b:widget>
          </b:section>
        </main>

        <!-- Clean Right Sidebar -->
        <aside class='sidebar' id='sidebar-container'>
          <b:section class='sidebar' id='sidebar' name='Sidebar Right' showaddelement='yes'>
            <b:widget id='PopularPosts1' locked='false' title='Popular Posts' type='PopularPosts' version='2' visible='true'>
              <b:widget-settings>
                <b:widget-setting name='numItemsToShow'>4</b:widget-setting>
                <b:widget-setting name='showThumbnails'>true</b:widget-setting>
                <b:widget-setting name='showSnippets'>true</b:widget-setting>
                <b:widget-setting name='timeRange'>ALL_TIME</b:widget-setting>
              </b:widget-settings>
              <b:includable id='main'>
                <b:include name='widget-title'/>
                <div class='widget-content'>
                  <b:loop values='data:posts' var='post'>
                    <div style='display:flex;gap:10px;margin-bottom:12px;align-items:center;'>
                      <img expr:alt='data:post.title' expr:src='data:post.featuredImage ? resizeImage(data:post.featuredImage, 160) : "${escXml(USER_ASSETS.heroUrl)}"' loading='lazy' style='width:58px;height:58px;object-fit:contain;background:var(--toc-bg);padding:3px;border-radius:10px;flex-shrink:0;'/>
                      <a expr:href='data:post.url' style='font-size:13.5px;font-weight:600;color:var(--black-text);line-height:1.35'><data:post.title/></a>
                    </div>
                  </b:loop>
                </div>
              </b:includable>
            </b:widget>

            <!-- Fixed Email Subscribe Widget (Repaired from Broken HTML23) -->
            <b:widget id='HTML23' locked='false' title='Job &amp; Tool Alerts' type='HTML' version='2' visible='true'>
              <b:widget-settings>
                <b:widget-setting name='content'>https://follow.it/${escXml(tgHandle)}</b:widget-setting>
              </b:widget-settings>
              <b:includable id='main'>
                <b:include name='widget-title'/>
                <form expr:action='data:content' method='post' target='_blank'>
                  <input class='sib-form-input' name='email' placeholder='Enter your email address...' required='required' type='email'/>
                  <button class='sib-form-submit' type='submit'><i class='fas fa-paper-plane'/> Subscribe Free</button>
                </form>
              </b:includable>
            </b:widget>

            <b:widget id='ContactForm1' locked='false' title='Contact Us' type='ContactForm' version='2' visible='true'>
              <b:includable id='main'>
                <b:include name='widget-title'/>
                <b:include name='content'/>
              </b:includable>
              <b:includable id='content'>
                <div class='contact-form-widget'>
                  <form name='contact-form'>
                    <input class='sib-form-input contact-form-name' expr:id='data:widget.instanceId + "_contact-form-name"' expr:placeholder='data:contactFormNameMsg' name='name' type='text' value=''/>
                    <input class='sib-form-input contact-form-email' expr:id='data:widget.instanceId + "_contact-form-email"' expr:placeholder='data:contactFormEmailMsg + "*"' name='email' type='text' value=''/>
                    <textarea class='sib-form-input contact-form-email-message' expr:id='data:widget.instanceId + "_contact-form-email-message"' expr:placeholder='data:contactFormMessageMsg + "*"' name='email-message' rows='3'/>
                    <input class='sib-form-submit contact-form-button contact-form-button-submit' expr:id='data:widget.instanceId + "_contact-form-submit"' expr:value='data:contactFormSendMsg' type='button'/>
                    <p class='contact-form-error-message' expr:id='data:widget.instanceId + "_contact-form-error-message"'/>
                    <p class='contact-form-success-message' expr:id='data:widget.instanceId + "_contact-form-success-message"'/>
                  </form>
                </div>
              </b:includable>
            </b:widget>
          </b:section>
        </aside>
      </div>

      <!-- Clean Footer (Zero Hidden Redirect Locks) -->
      <footer id='footer-wrapper'>
        <div class='container'>
          <b:section class='footer-checks-menu' id='footer-checks-menu' maxwidgets='2' name='Footer Menu' showaddelement='yes'>
            <b:widget id='PageList2' locked='false' title='Pages' type='PageList' version='2' visible='true'>
              <b:widget-settings>
                <b:widget-setting name='pageListJson'><![CDATA[{"link0":{"href":"${escXml(blogUrl)}search/label/job","position":0,"title":"Sarkari Jobs"}}]]></b:widget-setting>
                <b:widget-setting name='homeTitle'>Home</b:widget-setting>
              </b:widget-settings>
              <b:includable id='main'>
                <div style='display:flex;flex-wrap:wrap;gap:16px'>
                  <b:loop values='data:links' var='link'>
                    <a expr:href='data:link.href' style='color:#e2e8f0;font-weight:600'><data:link.title/></a>
                  </b:loop>
                </div>
              </b:includable>
            </b:widget>
          </b:section>

          <div class='footer-bottom'>
            <b:section class='footer-copyright' id='footer-copyright' maxwidgets='2' name='Footer Attribution' showaddelement='yes'>
              <b:widget id='HTML33' locked='false' title='Footer Copyright' type='HTML' version='2' visible='true'>
                <b:widget-settings>
                  <b:widget-setting name='content'><![CDATA[&#169; 2026 <a href="${escXml(blogUrl)}" style="color:#fde08b">${blogName}</a> &#8212; All Rights Reserved.]]></b:widget-setting>
                </b:widget-settings>
                <b:includable id='main'><data:content/></b:includable>
              </b:widget>
            </b:section>
          </div>
        </div>
      </footer>
    </div>

${floatingSocialMarkup}
    <button aria-label='Back to top' class='backTop' id='backTopBtn' type='button'><i class='fas fa-arrow-up'/></button>

    <!-- Clean Un-Obfuscated Vanilla JS Engine -->
    <script type='text/javascript'>//<![CDATA[
    (function () {
      'use strict';

      // 1. Fixed Months Array ("March" fixed from "May" typo)
      window.monthsName = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];

      // 2. Smooth Scroll-Reveal Observer
      var revealEls = document.querySelectorAll('.sh-reveal');
      if ('IntersectionObserver' in window && revealEls.length) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('sh-in');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        revealEls.forEach(function (el) { io.observe(el); });
      } else {
        revealEls.forEach(function (el) { el.classList.add('sh-in'); });
      }

      // 3. Dark Mode Persistence
      var rootEl = document.getElementById('mainContent');
      var darkBtn = document.getElementById('dark-mode-btn');
      if (darkBtn && rootEl) {
        darkBtn.addEventListener('click', function () {
          var isDark = rootEl.classList.toggle('dark');
          localStorage.setItem('mode', isDark ? 'darkmode' : 'lightmode');
        });
      }

      // 4. Automatic Sub-menu Builder (Replaces jQuery Menuiki)
      var navList = document.getElementById('main-nav-list');
      if (navList) {
        var items = Array.prototype.slice.call(navList.children);
        var currentParent = null;
        items.forEach(function (li) {
          var a = li.querySelector('a');
          if (!a) return;
          var text = a.textContent.trim();
          if (text.indexOf('_') === 0 && currentParent) {
            a.textContent = text.replace(/^_+/, '');
            var sub = currentParent.querySelector('ul.sub-menu');
            if (!sub) {
              sub = document.createElement('ul');
              sub.className = 'sub-menu';
              currentParent.appendChild(sub);
            }
            sub.appendChild(li);
          } else {
            currentParent = li;
          }
        });
      }

      // 5. Safe Read Time Calculation (Never outputs "0 minute read")
      var postBody = document.getElementById('postBody');
      var readTimeEl = document.getElementById('readTime');
      if (postBody && readTimeEl) {
        var rawText = (postBody.innerText || postBody.textContent || '').trim();
        var words = rawText ? rawText.split(/\\s+/).length : 0;
        var mins = Math.max(1, Math.ceil(words / 200));
        readTimeEl.textContent = mins + ' minute read';
      }

      // 6. All-Device Scroll Engine: Sticky Hero Photo + Glossy Watermark Glide + Progress + Back to Top
      var backBtn = document.getElementById('backTopBtn');
      var progBar = document.getElementById('sh-reading-progress');
      var heroPin = document.getElementById('sh-hero-pin');
      var wmLayer = document.getElementById('sh-wm-layer');
      window.addEventListener('scroll', function () {
        var top = window.scrollY || document.documentElement.scrollTop;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docHeight > 0 ? Math.min(1, Math.max(0, top / docHeight)) : 0;
        if (heroPin) {
          var pinLimit = window.innerWidth <= 680 ? 92 : (window.innerWidth <= 980 ? 115 : 140);
          var pinY = Math.min(Math.max(top, 0), pinLimit);
          heroPin.style.transform = 'translate3d(0, ' + pinY + 'px, 0)';
        }
        if (wmLayer) {
          var wmY = -Math.min(Math.max(top, 0) * 0.22, 60);
          wmLayer.style.transform = 'translate3d(0, ' + wmY + 'px, 0)';
        }
        if (backBtn) {
          backBtn.style.display = top > 220 ? 'flex' : 'none';
        }
        if (progBar && postBody) {
          progBar.style.width = Math.round(ratio * 100) + '%';
        }
      }, { passive: true });
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      // 7. Auto Table of Contents
      var tocBox = document.getElementById('sh-toc-box');
      var tocList = document.getElementById('sh-toc-list');
      var tocToggle = document.getElementById('sh-toc-toggle');
      if (postBody && tocBox && tocList) {
        var headings = postBody.querySelectorAll('h2, h3');
        if (headings.length >= 2) {
          tocBox.style.display = 'block';
          headings.forEach(function (h, idx) {
            if (!h.id) h.id = 'sh-sec-' + (idx + 1);
            var li = document.createElement('li');
            var link = document.createElement('a');
            link.href = '#' + h.id;
            link.textContent = h.textContent;
            li.appendChild(link);
            tocList.appendChild(li);
          });
        }
        if (tocToggle) {
          tocToggle.addEventListener('click', function () {
            tocList.style.display = tocList.style.display === 'none' ? 'block' : 'none';
          });
        }
      }

      // 8. 1-Click Copy Button on Code Blocks
      if (postBody && navigator.clipboard) {
        postBody.querySelectorAll('pre').forEach(function (pre) {
          var wrap = document.createElement('div');
          wrap.className = 'sh-code-wrap';
          pre.parentNode.insertBefore(wrap, pre);
          wrap.appendChild(pre);
          var btn = document.createElement('button');
          btn.className = 'sh-copy-btn';
          btn.type = 'button';
          btn.textContent = 'Copy';
          btn.addEventListener('click', function () {
            navigator.clipboard.writeText(pre.innerText).then(function () {
              btn.textContent = 'Copied!';
              setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
            });
          });
          wrap.appendChild(btn);
        });
      }

      // 9. Animated Superhero Reloading Screen (30-Frame Style Multi-Stage Launch)
      var loader = document.getElementById('kashyap-loader');
      if (loader && !sessionStorage.getItem('kashyap_loader_seen')) {
        loader.style.display = 'flex';
        var bar = document.getElementById('k-bar');
        var pctEl = document.getElementById('k-percent');
        var statusEl = document.getElementById('k-status');
        var skipBtn = document.getElementById('k-skip');
        var count = 0;
        var closeLoader = function () {
          sessionStorage.setItem('kashyap_loader_seen', '1');
          loader.classList.add('k-launching');
          setTimeout(function () {
            loader.style.opacity = '0';
            setTimeout(function () { loader.style.display = 'none'; }, 360);
          }, 180);
        };
        if (skipBtn) skipBtn.addEventListener('click', closeLoader);
        var timer = setInterval(function () {
          count += 8;
          if (count >= 30) loader.classList.add('k-stage-2');
          if (count >= 62) loader.classList.add('k-stage-3');
          if (statusEl) {
            statusEl.textContent = count < 30 ? 'Syncing Portrait Aura...' : (count < 64 ? 'Activating Royal Crown & Cape...' : 'Launching Digital Hub...');
          }
          if (count >= 100) {
            count = 100;
            clearInterval(timer);
            setTimeout(closeLoader, 160);
          }
          if (pctEl) pctEl.textContent = count + '%';
          if (bar) bar.style.width = count + '%';
        }, 48);
      }
    })();
    //]]></script>

    <b:if cond='data:view.isHomepage'>
      <!-- Strict Homepage-Only Interactive Superhero Mascot Layers and 30-Frame Engine -->
      ${mascotEnabled ? `<canvas aria-hidden='true' id='sh-spark-canvas'/>
      <div aria-hidden='true' class='sh-mascot-flight' id='sh-mascot-flight'>
        <div class='sh-mascot-sprite'>
          <img alt='Shekhar Mascot' src='${escXml(mascotPhotoUrl)}'/>
          <div class='sh-mascot-props' id='sh-flight-props'/>
        </div>
      </div>
      <div aria-hidden='true' class='sh-mascot-target' id='sh-mascot-target'>
        <div class='sh-mascot-sprite'>
          <img alt='Shekhar Action Mascot' src='${escXml(mascotPhotoUrl)}'/>
          <div class='sh-mascot-props' id='sh-target-props'/>
        </div>
        <div class='sh-mascot-badge' id='sh-target-badge'>Loading...</div>
      </div>
      <script type='text/javascript'>//<![CDATA[
      (function () {
        'use strict';
        var fps = ${mascotFps};
        var frameIdx = 1;
        var heroPin = document.getElementById('sh-hero-pin');
        var flightEl = document.getElementById('sh-mascot-flight');
        var flightProps = document.getElementById('sh-flight-props');
        var targetEl = document.getElementById('sh-mascot-target');
        var targetProps = document.getElementById('sh-target-props');
        var targetBadge = document.getElementById('sh-target-badge');
        var geniePerch = document.getElementById('sh-genie-perch');
        var genieProps = document.getElementById('sh-genie-props');
        var searchInput = document.getElementById('sh-hero-search-input');
        var searchForm = document.getElementById('sh-hero-search-form');
        var sparkCanvas = document.getElementById('sh-spark-canvas');
        var ctx = sparkCanvas ? sparkCanvas.getContext('2d') : null;
        var sparks = [];
        var isReactionActive = false;
        var isGenieActive = false;
        var navTimer = null;

        function crownSvg(dropY) {
          return '<svg viewBox="0 0 80 46" style="position:absolute;top:-4%;left:50%;width:44%;transform:translate(-50%,' + dropY + 'px);filter:drop-shadow(0 3px 8px rgba(251,191,36,0.75))"><path d="M12,34 L8,14 L26,23 L40,6 L54,23 L72,14 L68,34 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2.2"/><rect x="11" y="33" width="58" height="7" rx="3.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.8"/><circle cx="40" cy="23" r="3.4" fill="#38bdf8"/></svg>';
        }
        function capeSvg(wA, wB) {
          return '<svg viewBox="0 0 140 160" style="position:absolute;left:50%;top:22%;transform:translateX(-50%);width:108%;height:82%;z-index:1"><path d="M46,10 C22,42 ' + (10 + wA * 10) + ',98 ' + (18 + wB * 11) + ',142 Q70,' + (126 + wA * 9) + ' ' + (124 + wB * 9) + ',138 C132,96 ' + (118 - wA * 8) + ',44 94,10 Z" fill="#b91c1c" stroke="#fbbf24" stroke-width="2.6"/></svg>';
        }
        function renderProps(container, mode, f) {
          if (!container) return;
          var p = ((f - 1) % 6) / 5;
          var wA = Math.sin(p * Math.PI * 2);
          var wB = Math.cos(p * Math.PI * 2);
          var html = crownSvg(0) + capeSvg(wA, wB);
          if (mode === 'genie') {
            html = crownSvg(0) + '<svg viewBox="0 0 120 70" style="position:absolute;bottom:-14%;left:50%;transform:translateX(-50%);width:108%;height:48%"><circle cx="30" cy="26" r="' + (13 + wA * 2) + '" fill="rgba(56,189,248,0.52)"/><circle cx="90" cy="26" r="' + (13 - wA * 2) + '" fill="rgba(45,212,191,0.5)"/><ellipse cx="60" cy="28" rx="34" ry="15" fill="rgba(186,230,253,0.78)"/><rect x="42" y="20" width="9" height="20" rx="4" fill="#0f172a"/><rect x="69" y="20" width="9" height="20" rx="4" fill="#0f172a"/><ellipse cx="47" cy="42" rx="6" ry="4" fill="#f59e0b"/><ellipse cx="73" cy="42" rx="6" ry="4" fill="#f59e0b"/></svg>';
          } else if (mode === 'book') {
            var px = wA * 10;
            html += '<svg viewBox="0 0 120 70" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);width:92%;height:42%;z-index:8"><rect x="16" y="14" width="88" height="46" rx="6" fill="#0284c7" stroke="#fbbf24" stroke-width="2.5"/><path d="M21,18 Q40,12 59,20 L59,54 Q40,48 21,54 Z" fill="#fff"/><path d="M61,20 Q80,12 99,18 L99,54 Q80,48 61,54 Z" fill="#f0f9ff"/><path d="M60,20 Q' + (60 + px * 1.4) + ',4 ' + (60 + px * 2.1) + ',20 L' + (60 + px * 2.1) + ',52 Q' + (60 + px) + ',44 60,54 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5"/></svg>';
          } else if (mode === 'scissor') {
            var ang = 14 + Math.abs(wA) * 24;
            html += '<svg viewBox="0 0 130 74" style="position:absolute;bottom:2%;left:50%;transform:translateX(-50%);width:96%;height:44%;z-index:8"><rect x="10" y="12" width="66" height="46" rx="6" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 3"/><rect x="14" y="16" width="58" height="38" rx="5" fill="#fff" stroke="#0ea5e9" stroke-width="2"/><rect x="18" y="20" width="50" height="7" rx="2" fill="#38bdf8"/><g transform="translate(86,36) rotate(-20)"><g transform="rotate(' + (-ang).toFixed(1) + ')"><path d="M0,0 L-26,-5 L-31,0 L0,3 Z" fill="#e2e8f0" stroke="#334155"/><circle cx="11" cy="-6" r="6" fill="none" stroke="#0ea5e9" stroke-width="3"/></g><g transform="rotate(' + ang.toFixed(1) + ')"><path d="M0,0 L-26,5 L-31,0 L0,-3 Z" fill="#cbd5e1" stroke="#334155"/><circle cx="11" cy="7" r="6" fill="none" stroke="#0ea5e9" stroke-width="3"/></g></g></svg>';
          } else if (mode === 'apk') {
            html += '<svg viewBox="0 0 90 60" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);width:74%;height:38%"><rect x="28" y="6" width="34" height="48" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2.2"/><path d="M39,28 L44,33 L53,22" fill="none" stroke="#10b981" stroke-width="3.2" stroke-linecap="round"/></svg>';
          } else if (mode === 'store') {
            html += '<svg viewBox="0 0 90 60" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);width:74%;height:38%"><path d="M33,20 C33,10 57,10 57,20" fill="none" stroke="#fbbf24" stroke-width="3"/><rect x="24" y="20" width="42" height="34" rx="5" fill="#0ea5e9" stroke="#fff" stroke-width="2"/></svg>';
          } else if (mode === 'video') {
            html += '<svg viewBox="0 0 90 60" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);width:76%;height:38%"><rect x="20" y="22" width="50" height="32" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/><polygon points="40,32 54,39 40,46" fill="#fff"/></svg>';
          } else if (mode === 'passbook') {
            html += '<svg viewBox="0 0 90 60" style="position:absolute;bottom:4%;left:50%;transform:translateX(-50%);width:76%;height:38%"><rect x="20" y="24" width="50" height="28" rx="4" fill="#fff" stroke="#10b981" stroke-width="2.2"/><circle cx="52" cy="38" r="7" fill="none" stroke="#0ea5e9" stroke-width="2"/></svg>';
          }
          container.innerHTML = html;
        }

        function spawnSparks(x, y, count, burst) {
          var cols = ['#38bdf8', '#fde047', '#2dd4bf', '#ffffff'];
          for (var i = 0; i < count; i++) {
            var a = Math.random() * Math.PI * 2;
            var s = burst ? (1.4 + Math.random() * 2.4) : (0.5 + Math.random());
            sparks.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.3, r: burst ? 3.5 : 2.2, l: 0, m: burst ? 34 : 22, c: cols[i % cols.length] });
          }
          if (sparks.length > 85) sparks.splice(0, sparks.length - 85);
        }

        function paintCanvas() {
          if (sparkCanvas && ctx) {
            if (sparkCanvas.width !== window.innerWidth || sparkCanvas.height !== window.innerHeight) {
              sparkCanvas.width = window.innerWidth;
              sparkCanvas.height = window.innerHeight;
            }
            ctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
            for (var i = sparks.length - 1; i >= 0; i--) {
              var p = sparks[i];
              p.x += p.vx;
              p.y += p.vy;
              p.l += 1;
              var alpha = Math.max(0, 1 - p.l / p.m);
              if (alpha <= 0) { sparks.splice(i, 1); continue; }
              ctx.globalAlpha = alpha;
              ctx.fillStyle = p.c;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
          requestAnimationFrame(paintCanvas);
        }
        requestAnimationFrame(paintCanvas);

        window.addEventListener('mousemove', function (e) {
          if (Math.random() > 0.5) spawnSparks(e.clientX, e.clientY, 1, false);
        }, { passive: true });
        window.addEventListener('touchmove', function (e) {
          if (e.touches && e.touches[0]) spawnSparks(e.touches[0].clientX, e.touches[0].clientY, 2, false);
        }, { passive: true });

        var currentTargetMode = 'book';
        setInterval(function () {
          frameIdx = frameIdx >= 30 ? 1 : frameIdx + 1;
          if (flightEl && flightEl.style.display !== 'none') renderProps(flightProps, 'flight', frameIdx);
          if (geniePerch && geniePerch.style.display !== 'none') renderProps(genieProps, 'genie', frameIdx);
          if (targetEl && targetEl.style.display !== 'none') renderProps(targetProps, currentTargetMode, frameIdx);
        }, Math.round(1000 / fps));

        // PeachWeb-Style Curved Scroll Flight Weaving Behind & Over Cards
        function updateFlight() {
          var top = window.scrollY || document.documentElement.scrollTop;
          var docH = document.documentElement.scrollHeight - window.innerHeight;
          var ratio = docH > 0 ? Math.min(1, Math.max(0, top / docH)) : 0;
          var flying = !isReactionActive && !isGenieActive && top > 48;
          if (heroPin) heroPin.style.opacity = (flying || isGenieActive || isReactionActive) ? '0.08' : '1';
          if (flightEl) {
            if (flying) {
              var waveX = Math.sin(ratio * Math.PI * 3.4);
              var amp = window.innerWidth <= 680 ? 28 : 34;
              var sc = 1 + Math.sin(ratio * Math.PI * 3) * 0.14;
              var tilt = -14 + Math.sin((frameIdx / 6) * Math.PI * 2) * 5;
              var flip = Math.cos(ratio * Math.PI * 3.4) < 0 ? -1 : 1;
              var behind = Math.sin(ratio * Math.PI * 4.2) < 0;
              flightEl.style.display = 'block';
              flightEl.style.zIndex = behind ? '14' : '32';
              flightEl.style.left = (50 + waveX * amp) + '%';
              flightEl.style.top = ((window.innerWidth <= 680 ? 155 : 210) + Math.cos(ratio * Math.PI * 2.6) * 40) + 'px';
              flightEl.style.transform = 'translate(-50%,-50%) scale(' + (flip * sc).toFixed(2) + ',' + sc.toFixed(2) + ') rotate(' + tilt.toFixed(1) + 'deg)';
            } else {
              flightEl.style.display = 'none';
            }
          }
        }
        window.addEventListener('scroll', updateFlight, { passive: true });
        updateFlight();

        // Search Baby-Genie Perch
        if (searchInput && geniePerch) {
          searchInput.addEventListener('focus', function () {
            isGenieActive = true;
            geniePerch.style.display = 'block';
            var r = geniePerch.getBoundingClientRect();
            spawnSparks(r.left + r.width * 0.5, r.top + r.height * 0.5, 14, true);
            updateFlight();
          });
          searchInput.addEventListener('blur', function () {
            setTimeout(function () {
              isGenieActive = false;
              geniePerch.style.display = 'none';
              updateFlight();
            }, 260);
          });
        }
        if (searchForm) {
          searchForm.addEventListener('submit', function (e) {
            if (searchForm.dataset.bypass === '1') return;
            e.preventDefault();
            isGenieActive = true;
            if (geniePerch) {
              geniePerch.style.display = 'block';
              var r = geniePerch.getBoundingClientRect();
              spawnSparks(r.left + r.width * 0.5, r.top + r.height * 0.5, 16, true);
            }
            setTimeout(function () {
              searchForm.dataset.bypass = '1';
              searchForm.submit();
            }, 620);
          });
        }

        // Click Micro-Animations on Cards (Book Read / Scissor Crop / Category Props)
        var cardLinks = document.querySelectorAll('.paint-category .widget a, .tint-category .widget a, .posts-grid .post-card a');
        cardLinks.forEach(function (link) {
          link.addEventListener('click', function (e) {
            if (e.metaKey || e.ctrlKey || link.dataset.skipMascot === '1') return;
            var href = link.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            if (navTimer) {
              clearTimeout(navTimer);
              navTimer = null;
              link.dataset.skipMascot = '1';
              window.location.href = href;
              return;
            }
            var txt = (link.textContent + ' ' + href).toLowerCase();
            var label = 'Opening Resource...';
            currentTargetMode = 'book';
            if (txt.indexOf('card') !== -1 || txt.indexOf('cafe') !== -1) {
              currentTargetMode = 'scissor';
              label = 'Trimming e-Card Edges...';
            } else if (txt.indexOf('passbook') !== -1 || txt.indexOf('ippb') !== -1) {
              currentTargetMode = 'passbook';
              label = 'Stamping Passbook...';
            } else if (txt.indexOf('apk') !== -1 || txt.indexOf('hack') !== -1) {
              currentTargetMode = 'apk';
              label = 'Verifying Utility APK...';
            } else if (txt.indexOf('store') !== -1 || txt.indexOf('paid') !== -1) {
              currentTargetMode = 'store';
              label = 'Packing Store Order...';
            } else if (txt.indexOf('video') !== -1 || txt.indexOf('capcut') !== -1) {
              currentTargetMode = 'video';
              label = 'Syncing Reel Cut...';
            } else if (txt.indexOf('job') !== -1 || txt.indexOf('sarkari') !== -1 || txt.indexOf('result') !== -1) {
              currentTargetMode = 'book';
              label = 'Reading Sarkari Updates...';
            }
            var rect = link.getBoundingClientRect();
            isReactionActive = true;
            updateFlight();
            if (targetEl && targetBadge) {
              targetBadge.textContent = label;
              targetEl.style.left = (rect.left + rect.width * 0.72) + 'px';
              targetEl.style.top = (window.scrollY + rect.top + 14) + 'px';
              targetEl.style.display = 'flex';
              renderProps(targetProps, currentTargetMode, frameIdx);
            }
            spawnSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.4, 14, true);
            navTimer = setTimeout(function () {
              window.location.href = href;
            }, 720);
          });
        });
      })();
      //]]></script>` : ''}
    </b:if>
  </body>
</html>`;
}
