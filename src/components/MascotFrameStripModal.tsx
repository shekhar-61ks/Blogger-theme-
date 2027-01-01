import React, { useEffect, useState } from 'react';
import { Download, FolderArchive, Pause, Play, RotateCcw, Upload, X } from 'lucide-react';
import {
  exportMascotZipBundle,
  generateMascotSpriteFrames,
  getStateForFrame,
  MASCOT_STATE_RANGES,
  MascotFrameMeta,
} from '../utils/mascotFrameEngine';
import { MascotFrameRenderer } from './MascotFrameRenderer';

interface MascotFrameStripModalProps {
  open: boolean;
  onClose: () => void;
  photoUrl: string;
  customGifUrl?: string;
  onChangeCustomGifUrl: (url: string | undefined) => void;
  fps: number;
  onChangeFps: (fps: number) => void;
  xmlCode: string;
  blogName: string;
}

export const MascotFrameStripModal: React.FC<MascotFrameStripModalProps> = ({
  open,
  onClose,
  photoUrl,
  customGifUrl,
  onChangeCustomGifUrl,
  fps,
  onChangeFps,
  xmlCode,
  blogName,
}) => {
  const [frames, setFrames] = useState<MascotFrameMeta[]>([]);
  const [playing, setPlaying] = useState<boolean>(true);
  const [activeFrame, setActiveFrame] = useState<number>(1);
  const [corsReady, setCorsReady] = useState<boolean>(false);
  const [zipLoading, setZipLoading] = useState<boolean>(false);

  const effectivePhoto = customGifUrl || photoUrl;

  useEffect(() => {
    if (!open) return;
    let alive = true;
    generateMascotSpriteFrames(effectivePhoto).then((res) => {
      if (!alive) return;
      setFrames(res.frames);
      setCorsReady(res.corsExportSupported);
    });
    return () => {
      alive = false;
    };
  }, [open, effectivePhoto]);

  useEffect(() => {
    if (!open || !playing) return;
    const intervalMs = Math.round(1000 / Math.max(12, Math.min(24, fps)));
    const id = window.setInterval(() => {
      setActiveFrame((prev) => (prev >= 30 ? 1 : prev + 1));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [open, playing, fps]);

  if (!open) return null;

  const activeState = getStateForFrame(activeFrame);
  const currentMeta = frames.find((f) => f.index === activeFrame);
  const stateInfo =
    MASCOT_STATE_RANGES[activeState as keyof typeof MASCOT_STATE_RANGES] ||
    MASCOT_STATE_RANGES.idle;

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeCustomGifUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadActiveFrame = () => {
    if (!currentMeta?.dataUrl) return;
    const a = document.createElement('a');
    a.href = currentMeta.dataUrl;
    a.download = `shekhar-mascot-frame-${String(activeFrame).padStart(2, '0')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadAllZip = async () => {
    setZipLoading(true);
    try {
      const { blob, filename } = await exportMascotZipBundle({
        photoUrl: effectivePhoto,
        xmlCode,
        blogName,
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
      setZipLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              30-Frame GIF &amp; Sprite Animation Studio
            </h3>
            <p className="text-[11px] text-slate-500">
              Original profile photo preserved across all 30 frames · {fps} FPS compositor loop
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
            aria-label="Close Frame Studio"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 grid md:grid-cols-12 gap-5">
          {/* Live Stage Preview */}
          <div className="md:col-span-5 flex flex-col gap-3">
            <div
              className="rounded-2xl border border-sky-200 p-5 flex flex-col items-center justify-center min-h-[260px] relative overflow-hidden"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, rgba(56,189,248,0.18) 0%, #f0f9ff 65%, #e0f2fe 100%)',
              }}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-700 mb-2 tabular-nums">
                Frame {String(activeFrame).padStart(2, '0')} / 30 · {stateInfo.label}
              </div>

              {currentMeta?.dataUrl ? (
                <img
                  src={currentMeta.dataUrl}
                  alt={`Frame ${activeFrame}`}
                  className="w-44 h-48 object-contain select-none"
                />
              ) : (
                <MascotFrameRenderer
                  photoUrl={photoUrl}
                  customGifUrl={customGifUrl}
                  state={activeState}
                  frameIndex={activeFrame}
                  sizePx={148}
                  showFrameHalo={activeState === 'idle'}
                />
              )}
            </div>

            {/* Playback & FPS Controls */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {playing ? 'Pause Loop' : 'Play GIF Loop'}
                </button>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 tabular-nums">
                  <span>{fps} FPS</span>
                  <input
                    type="range"
                    min={15}
                    max={24}
                    value={fps}
                    onChange={(e) => onChangeFps(Number(e.target.value))}
                    className="w-24 cursor-pointer"
                  />
                </div>
              </div>

              {/* Upload Custom GIF/WebP or Export Frame / Download Full ZIP */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={zipLoading}
                  onClick={handleDownloadAllZip}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FolderArchive className="w-3.5 h-3.5" />
                  {zipLoading
                    ? 'Packing 30 PNGs + Sprite Sheet + XML...'
                    : 'Download All 30 PNGs + XML (.zip)'}
                </button>

                <label className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload GIF / WebP
                  <input
                    type="file"
                    accept="image/gif,image/webp,image/png"
                    onChange={handleUploadFile}
                    className="hidden"
                  />
                </label>

                {corsReady && currentMeta?.dataUrl && (
                  <button
                    type="button"
                    onClick={handleDownloadActiveFrame}
                    className="px-3 py-1.5 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-xs font-bold text-sky-900 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Frame PNG
                  </button>
                )}

                {customGifUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeCustomGifUrl(undefined)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restore Original
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 30-Frame Grid */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(MASCOT_STATE_RANGES).map(([key, meta]) => {
                const isActive = activeState === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveFrame(meta.start);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {meta.badge} · {meta.label.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-[340px] overflow-y-auto p-1">
              {Array.from({ length: 30 }, (_, idx) => {
                const fIdx = idx + 1;
                const meta = frames[idx];
                const state = getStateForFrame(fIdx);
                const selected = activeFrame === fIdx;
                return (
                  <button
                    key={fIdx}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveFrame(fIdx);
                    }}
                    className={`rounded-xl border p-1.5 flex flex-col items-center cursor-pointer transition-all ${
                      selected
                        ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-400/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="h-14 w-full flex items-center justify-center overflow-hidden">
                      {meta?.dataUrl ? (
                        <img
                          src={meta.dataUrl}
                          alt={`F${fIdx}`}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <MascotFrameRenderer
                          photoUrl={photoUrl}
                          customGifUrl={customGifUrl}
                          state={state}
                          frameIndex={fIdx}
                          sizePx={42}
                        />
                      )}
                    </div>
                    <span className="text-[10px] font-bold text-slate-600 mt-1 tabular-nums">
                      F{String(fIdx).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
