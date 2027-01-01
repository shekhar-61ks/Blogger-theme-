import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  ShieldCheck,
} from 'lucide-react';
import { XmlValidationResult } from '../data/renovatedBloggerXml';
import { ThemeConfig } from '../types/template';

interface XmlExportViewProps {
  config: ThemeConfig;
  onChangeConfig: (updater: (prev: ThemeConfig) => ThemeConfig) => void;
  xmlCode: string;
  validation: XmlValidationResult;
}

export const XmlExportView: React.FC<XmlExportViewProps> = ({
  config,
  onChangeConfig,
  xmlCode,
  validation,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(xmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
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
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Branding Quick-Edit Before Copy */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              कॉपी करने से पहले अपनी जानकारी जांचें / बदलें (Live Sync to XML)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              यहां बदली गई हर जानकारी और बाईं तरफ के Advanced Toggles तुरंत नीचे के Blogger XML कोड में अपडेट हो जाते हैं।
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyAll}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'XML Copied!' : 'Copy Full XML'}
            </button>
            <button
              type="button"
              onClick={handleDownloadXml}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {downloaded ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Download className="w-3.5 h-3.5" />}
              {downloaded ? 'Saved .xml' : 'Download .xml'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Blog Title</span>
            <input
              type="text"
              value={config.blogName}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, blogName: e.target.value }))
              }
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">Blog URL</span>
            <input
              type="text"
              value={config.blogUrl}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, blogUrl: e.target.value }))
              }
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-code text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">WhatsApp Number</span>
            <input
              type="text"
              value={config.whatsappNumber}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, whatsappNumber: e.target.value }))
              }
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-code text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-700">AdSense Publisher ID</span>
            <input
              type="text"
              value={config.adsensePubId}
              onChange={(e) =>
                onChangeConfig((prev) => ({ ...prev, adsensePubId: e.target.value }))
              }
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-code text-slate-900 focus:outline-none focus:border-slate-500"
            />
          </label>
        </div>
      </div>

      {/* XML Validation Summary + Install Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-extrabold text-slate-900">XML Integrity Check</h3>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              {validation.isValid ? 'Ready for Blogger' : 'Check Warnings'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-base font-extrabold text-slate-900 tabular-nums">
                {validation.sizeKb} KB
              </div>
              <div className="text-[11px] text-slate-500">Total Size</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-base font-extrabold text-slate-900 tabular-nums">
                {validation.lineCount}
              </div>
              <div className="text-[11px] text-slate-500">Lines</div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-base font-extrabold text-slate-900 tabular-nums">
                {validation.widgetCount}
              </div>
              <div className="text-[11px] text-slate-500">Active Widgets</div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {validation.checks.map((chk) => (
              <div key={chk.label} className="flex items-center gap-2 text-xs text-slate-700">
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    chk.passed ? 'text-emerald-600' : 'text-red-500'
                  }`}
                />
                <span>{chk.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-sm font-extrabold text-slate-900 mb-3">
            Blogger में यह नया कोड कैसे लगाएं (4 Easy Steps)
          </h3>
          <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 list-decimal pl-5">
            <li>
              <strong>Backup लें:</strong> Blogger Dashboard → <strong>Theme</strong> → Customize के बगल वाले Arrow पर क्लिक करें → <strong>Backup</strong> दबाकर पुराना थीम सेव कर लें।
            </li>
            <li>
              <strong>Edit HTML खोलें:</strong> उसी Arrow मेनू से <strong>Edit HTML</strong> चुनें, फिर कोड के अंदर क्लिक करके <code className="font-code px-1 py-0.5 bg-slate-100 rounded">Ctrl + A</code> दबाएं और पुराना कोड हटा दें।
            </li>
            <li>
              <strong>Paste करें:</strong> ऊपर दिए गए <strong>Copy Full XML</strong> बटन से नया कोड कॉपी करें और Blogger Edit HTML में पेस्ट (<code className="font-code px-1 py-0.5 bg-slate-100 rounded">Ctrl + V</code>) करें।
            </li>
            <li>
              <strong>Save करें:</strong> ऊपर दाईं तरफ Save आइकन पर क्लिक करें — बिना किसी XML एरर के आपका नया, तेज़ और सुरक्षित ब्लॉग लाइव हो जाएगा!
            </li>
          </ol>
        </div>
      </div>

      {/* Full Code Viewer */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-lg">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-200 font-code">
            <FileCode2 className="w-4 h-4 text-amber-400" />
            <span>shekhar-hacker-renovated-v2.xml</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400 tabular-nums">{validation.lineCount} lines</span>
          </div>
          <button
            type="button"
            onClick={handleCopyAll}
            className="px-3 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>
        <pre className="p-4 text-xs font-code text-slate-200 overflow-auto max-h-[540px] leading-relaxed select-all">
          {xmlCode}
        </pre>
      </div>
    </div>
  );
};
