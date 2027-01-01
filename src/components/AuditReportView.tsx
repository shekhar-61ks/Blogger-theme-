import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Search,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  AUDIT_ITEMS,
  FUTURE_SUGGESTIONS,
  TEMPLATE_STATS,
} from '../data/templateAudit';
import { AuditSeverity } from '../types/template';

interface AuditReportViewProps {
  renovatedSizeKb: number;
  renovatedWidgetsCount: number;
  onJumpToExport: () => void;
}

export const AuditReportView: React.FC<AuditReportViewProps> = ({
  renovatedSizeKb,
  renovatedWidgetsCount,
  onJumpToExport,
}) => {
  const [filter, setFilter] = useState<'all' | AuditSeverity>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    return AUDIT_ITEMS.filter((item) => {
      const catMatch = filter === 'all' || item.severity === filter;
      const q = searchTerm.trim().toLowerCase();
      const qMatch =
        !q ||
        item.titleEn.toLowerCase().includes(q) ||
        item.titleHi.toLowerCase().includes(q) ||
        item.summaryHi.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [filter, searchTerm]);

  const counts = useMemo(
    () => ({
      all: AUDIT_ITEMS.length,
      critical: AUDIT_ITEMS.filter((i) => i.severity === 'critical').length,
      bug: AUDIT_ITEMS.filter((i) => i.severity === 'bug').length,
      seo: AUDIT_ITEMS.filter((i) => i.severity === 'seo').length,
      strength: AUDIT_ITEMS.filter((i) => i.severity === 'strength').length,
    }),
    []
  );

  const severityMeta = (sev: AuditSeverity) => {
    switch (sev) {
      case 'critical':
        return {
          label: 'Critical Fix',
          colorClass: 'text-red-700',
          icon: <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />,
        };
      case 'bug':
        return {
          label: 'Code / CSS Bug',
          colorClass: 'text-amber-700',
          icon: <Wrench className="w-4 h-4 text-amber-600 shrink-0" />,
        };
      case 'seo':
        return {
          label: 'SEO & Speed Fix',
          colorClass: 'text-sky-700',
          icon: <AlertTriangle className="w-4 h-4 text-sky-600 shrink-0" />,
        };
      case 'strength':
        return {
          label: 'Already Good (Preserved)',
          colorClass: 'text-emerald-700',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
        };
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Measured Before vs After Comparison Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Complete Template Audit: क्या कमी थी और क्या पहले से बढ़िया है
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              आपके 10,390-लाइन (731 KB) Blogger XML कोड की पूरी जांच के बाद सभी समस्याएं हटा दी गई हैं।
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpToExport}
            className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Code2 className="w-4 h-4" />
            Get Clean XML Code
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">XML File Size</div>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
              <span className="text-sm text-slate-400 line-through">
                {TEMPLATE_STATS.originalSizeKb} KB
              </span>
              <span className="text-xl font-extrabold text-emerald-700">
                {renovatedSizeKb} KB
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">~92% Bloat Removed</div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Hidden Dead Widgets</div>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
              <span className="text-sm text-slate-400 line-through">
                {TEMPLATE_STATS.originalHiddenWidgets}
              </span>
              <span className="text-xl font-extrabold text-emerald-700">0</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {renovatedWidgetsCount} Clean Active Widgets Kept
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Obfuscated Redirect JS</div>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
              <span className="text-sm text-slate-400 line-through">58 KB</span>
              <span className="text-xl font-extrabold text-emerald-700">Clean</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Zero Piki Lock / Redirects</div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">Mistakes Resolved</div>
            <div className="mt-1 flex items-baseline gap-2 tabular-nums">
              <span className="text-xl font-extrabold text-slate-900">
                {TEMPLATE_STATS.bugsFixedCount}
              </span>
              <span className="text-xs font-semibold text-emerald-700">All Fixed</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              HTML, CSS, SEO, Dark Mode &amp; Forms
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'critical', label: `Critical (${counts.critical})` },
            { id: 'bug', label: `Code & CSS (${counts.bug})` },
            { id: 'seo', label: `SEO & Speed (${counts.seo})` },
            { id: 'strength', label: `Already Good (${counts.strength})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as 'all' | AuditSeverity)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter audit notes..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-slate-400"
          />
        </div>
      </div>

      {/* Audit Cards */}
      <div className="space-y-4">
        {filteredItems.map((item, idx) => {
          const meta = severityMeta(item.severity);
          return (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {meta.icon}
                  <span className={`text-xs font-bold uppercase tracking-wide ${meta.colorClass}`}>
                    {String(idx + 1).padStart(2, '0')}. {meta.label}
                  </span>
                </div>
                <span className="text-xs font-code text-slate-500">{item.location}</span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">{item.titleHi}</h3>
                <div className="text-xs font-semibold text-slate-500 mt-0.5">{item.titleEn}</div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{item.summaryHi}</p>

              {(item.beforeCode || item.afterCode) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                  {item.beforeCode && (
                    <div className="rounded-lg border border-red-200 bg-red-50/40 p-3">
                      <div className="text-[11px] font-bold text-red-700 mb-1.5">
                        Before (Old Broken Code)
                      </div>
                      <pre className="text-xs font-code text-slate-800 whitespace-pre-wrap break-all">
                        {item.beforeCode}
                      </pre>
                    </div>
                  )}
                  {item.afterCode && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-3">
                      <div className="text-[11px] font-bold text-emerald-700 mb-1.5">
                        After (Renovated Clean Code)
                      </div>
                      <pre className="text-xs font-code text-slate-800 whitespace-pre-wrap break-all">
                        {item.afterCode}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
            <p className="text-sm text-slate-600 mb-3">
              No audit items matched "{searchTerm}".
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchTerm('');
              }}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* Future Advanced Recommendations */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Sparkles className="w-5 h-5 text-amber-600" />
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              आगे और क्या-क्या एडवांस कर सकते हैं (Next-Level Upgrades)
            </h3>
            <p className="text-xs text-slate-500">
              8 बड़े एडवांस फीचर्स (Progress Bar, Auto TOC, WhatsApp Dock, Breaking Ticker, Copy Code, Smart Loader, CLS Ads, Schema) पहले ही XML में जोड़ दिए गए हैं। ये 4 अगले लेवल के आइडियाज़ हैं:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FUTURE_SUGGESTIONS.map((sug, i) => (
            <div key={sug.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-bold text-slate-900">
                  0{i + 1}. {sug.title}
                </span>
                <span className="text-[11px] font-bold text-amber-700 shrink-0">
                  {sug.impact} Impact
                </span>
              </div>
              <div className="text-xs font-bold text-slate-800 mb-1.5">{sug.titleHi}</div>
              <p className="text-xs text-slate-600 leading-relaxed mb-2">
                {sug.descriptionHi}
              </p>
              <div className="text-[11px] font-code text-slate-500">{sug.implementationHint}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
