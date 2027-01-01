import JSZip from 'jszip';

export type MascotState =
  | 'idle'
  | 'powerup'
  | 'flight'
  | 'genie'
  | 'book'
  | 'scissor'
  | 'apk'
  | 'store'
  | 'video'
  | 'passbook';

export interface MascotFrameMeta {
  index: number; // 1..30
  state: MascotState;
  label: string;
  subLabel: string;
  phase: number; // 0..1 within state
  dataUrl: string | null;
}

export const MASCOT_STATE_RANGES: Record<
  'idle' | 'powerup' | 'flight' | 'genie' | 'book' | 'scissor',
  { start: number; end: number; label: string; badge: string }
> = {
  idle: { start: 1, end: 6, label: 'Hero Idle & Frame Lock', badge: 'F01–F06' },
  powerup: { start: 7, end: 12, label: 'Magic Crown & Cape Power-Up', badge: 'F07–F12' },
  flight: { start: 13, end: 18, label: 'Superman Scroll Flight', badge: 'F13–F18' },
  genie: { start: 19, end: 22, label: 'Mini Baby-Genie Search', badge: 'F19–F22' },
  book: { start: 23, end: 26, label: 'Sarkari Book Reading', badge: 'F23–F26' },
  scissor: { start: 27, end: 30, label: 'e-Card Scissor Crop', badge: 'F27–F30' },
};

export function getStateForFrame(frameIndex: number): MascotState {
  if (frameIndex <= 6) return 'idle';
  if (frameIndex <= 12) return 'powerup';
  if (frameIndex <= 18) return 'flight';
  if (frameIndex <= 22) return 'genie';
  if (frameIndex <= 26) return 'book';
  return 'scissor';
}

export function getFrameRangeForState(state: MascotState): [number, number] {
  switch (state) {
    case 'idle':
      return [1, 6];
    case 'powerup':
      return [7, 12];
    case 'flight':
      return [13, 18];
    case 'genie':
      return [19, 22];
    case 'book':
      return [23, 26];
    case 'scissor':
      return [27, 30];
    case 'apk':
    case 'store':
    case 'video':
    case 'passbook':
      return [13, 18];
  }
}

function drawRoyalCrownCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  opacity: number,
  glowIntensity: number
) {
  if (opacity <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (glowIntensity > 0) {
    ctx.shadowColor = `rgba(253, 224, 71, ${0.75 * glowIntensity})`;
    ctx.shadowBlur = 14 * glowIntensity;
  }

  const grad = ctx.createLinearGradient(-26, -24, 26, 8);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.5, '#f59e0b');
  grad.addColorStop(1, '#b45309');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  ctx.moveTo(-24, 4);
  ctx.lineTo(-28, -16);
  ctx.lineTo(-13, -6);
  ctx.lineTo(0, -24);
  ctx.lineTo(13, -6);
  ctx.lineTo(28, -16);
  ctx.lineTo(24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crown base band
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.roundRect(-24, 3, 48, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Jewels
  const jewels = [
    { x: 0, y: -6, c: '#38bdf8', r: 3.4 },
    { x: -15, y: -2, c: '#ef4444', r: 2.6 },
    { x: 15, y: -2, c: '#10b981', r: 2.6 },
  ];
  for (const j of jewels) {
    ctx.fillStyle = j.c;
    ctx.beginPath();
    ctx.arc(j.x, j.y, j.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSupermanCapeCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  billowPhase: number,
  unfold: number
) {
  if (unfold <= 0.04) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, Math.max(0.15, unfold));

  const waveA = Math.sin(billowPhase * Math.PI * 2) * 14;
  const waveB = Math.cos(billowPhase * Math.PI * 2) * 11;

  const capeGrad = ctx.createLinearGradient(-45, 0, 55, 118);
  capeGrad.addColorStop(0, '#dc2626');
  capeGrad.addColorStop(0.55, '#991b1b');
  capeGrad.addColorStop(1, '#450a0a');

  ctx.fillStyle = capeGrad;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.bezierCurveTo(-52 - waveA * 0.4, 36, -68 + waveB, 82, -56 + waveA, 116);
  ctx.quadraticCurveTo(-12, 102 + waveB * 0.6, 52 + waveA * 0.8, 114);
  ctx.bezierCurveTo(66 - waveB * 0.5, 76, 48 + waveA * 0.3, 34, 24, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden inner fold highlight
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.quadraticCurveTo(-14 + waveA * 0.4, 64, -18 + waveB * 0.6, 106);
  ctx.stroke();

  ctx.restore();
}

function drawBookPropCanvas(ctx: CanvasRenderingContext2D, cx: number, cy: number, phase: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const pageLift = Math.sin(phase * Math.PI * 2) * 10;

  // Book cover
  ctx.fillStyle = '#0369a1';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-34, -16, 68, 40, 6);
  ctx.fill();
  ctx.stroke();

  // Left page
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-30, -13);
  ctx.quadraticCurveTo(-15, -18, -1, -12);
  ctx.lineTo(-1, 20);
  ctx.quadraticCurveTo(-15, 16, -30, 20);
  ctx.closePath();
  ctx.fill();

  // Right page
  ctx.beginPath();
  ctx.moveTo(1, -12);
  ctx.quadraticCurveTo(15, -18, 30, -13);
  ctx.lineTo(30, 20);
  ctx.quadraticCurveTo(15, 16, 1, 20);
  ctx.closePath();
  ctx.fill();

  // Animated turning middle page
  ctx.fillStyle = '#e0f2fe';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.quadraticCurveTo(pageLift * 1.6, -24 - Math.abs(pageLift) * 0.6, pageLift * 2.1, -12);
  ctx.lineTo(pageLift * 2.1, 18);
  ctx.quadraticCurveTo(pageLift * 1.2, 13, 0, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Book text lines
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-24, -4 + i * 7);
    ctx.lineTo(-7, -4 + i * 7);
    ctx.moveTo(7, -4 + i * 7);
    ctx.lineTo(24, -4 + i * 7);
    ctx.stroke();
  }

  ctx.restore();
}

function drawScissorPropCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phase: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Generic CR80 ID Card mockup with dashed crop border
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-38, -20, 48, 32, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-34, -15, 40, 6);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(-34, -5, 12, 13);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-18, -4, 20, 3);
  ctx.fillRect(-18, 2, 14, 3);

  // Dotted crop outline
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = '#f59e0b';
  ctx.beginPath();
  ctx.rect(-40, -22, 52, 36);
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated metallic scissors
  const openAngle = 0.28 + Math.abs(Math.sin(phase * Math.PI * 2)) * 0.42;
  ctx.save();
  ctx.translate(16, 4);
  ctx.rotate(-0.35);

  // Upper blade
  ctx.save();
  ctx.rotate(-openAngle);
  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-22, -4);
  ctx.lineTo(-26, 0);
  ctx.lineTo(0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -4, 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  // Lower blade
  ctx.save();
  ctx.rotate(openAngle);
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-22, 4);
  ctx.lineTo(-26, 0);
  ctx.lineTo(0, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, 5, 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  // Pivot screw
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawGenieSmokeAndFeetCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phase: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Turquoise-gold POOF smoke cloud
  const puffs = [
    { x: -30, y: 12, r: 16 + Math.sin(phase * 6) * 2 },
    { x: 30, y: 12, r: 16 + Math.cos(phase * 6) * 2 },
    { x: 0, y: 20, r: 22 },
    { x: -16, y: 18, r: 14 },
    { x: 16, y: 18, r: 14 },
  ];
  for (const p of puffs) {
    const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r);
    grad.addColorStop(0, 'rgba(103, 232, 249, 0.85)');
    grad.addColorStop(0.65, 'rgba(14, 165, 233, 0.45)');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute dangling mini black-suit legs & shoes perched on search edge
  const swingL = Math.sin(phase * Math.PI * 2) * 0.25;
  const swingR = -swingL;

  for (const [offsetX, rot] of [
    [-11, swingL],
    [11, swingR],
  ] as [number, number][]) {
    ctx.save();
    ctx.translate(offsetX, 6);
    ctx.rotate(rot);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(-4.5, 0, 9, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Mini glossy shoe
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(1, 20, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawSparkleBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phase: number,
  count: number,
  colorA: string,
  colorB: string
) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + phase * Math.PI * 2;
    const dist = 68 + Math.sin(phase * Math.PI * 2 + i) * 18;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist * 0.85;
    const r = 2.5 + ((i % 3) + 1) * 0.9;
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(phase * Math.PI * 2 + i);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const frameCache = new Map<string, MascotFrameMeta[]>();

export async function generateMascotSpriteFrames(
  photoUrl: string
): Promise<{ frames: MascotFrameMeta[]; corsExportSupported: boolean }> {
  if (frameCache.has(photoUrl)) {
    const cached = frameCache.get(photoUrl)!;
    return { frames: cached, corsExportSupported: Boolean(cached[0]?.dataUrl) };
  }

  const W = 280;
  const H = 320;
  let loadedImg: HTMLImageElement | null = null;
  let corsExportSupported = false;

  try {
    loadedImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = photoUrl;
    });
  } catch {
    loadedImg = null;
  }

  if (loadedImg) {
    try {
      const testCanvas = document.createElement('canvas');
      testCanvas.width = 4;
      testCanvas.height = 4;
      const tCtx = testCanvas.getContext('2d');
      if (tCtx) {
        tCtx.drawImage(loadedImg, 0, 0, 4, 4);
        testCanvas.toDataURL('image/png');
        corsExportSupported = true;
      }
    } catch {
      corsExportSupported = false;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const frames: MascotFrameMeta[] = [];

  for (let i = 1; i <= 30; i++) {
    const state = getStateForFrame(i) as keyof typeof MASCOT_STATE_RANGES;
    const range = MASCOT_STATE_RANGES[state];
    const localIdx = i - range.start;
    const span = Math.max(1, range.end - range.start);
    const phase = localIdx / span;

    let dataUrl: string | null = null;

    if (ctx && loadedImg && corsExportSupported) {
      ctx.clearRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2 + 10;

      // Subtle glowing halo ring behind original photo
      if (state === 'idle' || state === 'powerup' || state === 'flight') {
        ctx.save();
        const ringAlpha = state === 'idle' ? 0.35 + phase * 0.25 : 0.72;
        const grad = ctx.createRadialGradient(cx, cy - 8, 30, cx, cy - 8, 118);
        grad.addColorStop(0, `rgba(56, 189, 248, ${ringAlpha * 0.35})`);
        grad.addColorStop(0.65, `rgba(251, 191, 36, ${ringAlpha * 0.22})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy - 8, 118, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Keep core body & stance rock-solid still (NO permanent bouncing of the body)
      let tilt = 0;
      const bobY = 0;
      let photoScale = 1;
      let crownAlpha = 0;
      let crownDropY = 0;
      let capeUnfold = 0;

      if (state === 'idle') {
        photoScale = 1;
      } else if (state === 'powerup') {
        crownAlpha = Math.min(1, phase * 1.4);
        crownDropY = (1 - Math.min(1, phase * 1.35)) * -32;
        capeUnfold = Math.max(0, (phase - 0.15) / 0.85);
      } else if (state === 'flight') {
        tilt = -0.18 + Math.sin(phase * Math.PI * 2) * 0.04;
        photoScale = 0.94 + Math.sin(phase * Math.PI) * 0.06;
        crownAlpha = 1;
        capeUnfold = 1;
      } else if (state === 'genie') {
        photoScale = 0.86;
        crownAlpha = 0.9;
      } else if (state === 'book' || state === 'scissor') {
        photoScale = 0.9;
        crownAlpha = 1;
        capeUnfold = 0.75;
      }

      // Layer 1: Superman Cape Behind Shoulders
      if (capeUnfold > 0) {
        ctx.save();
        ctx.translate(cx, cy + bobY);
        ctx.rotate(tilt);
        drawSupermanCapeCanvas(ctx, 0, -32, phase, capeUnfold);
        ctx.restore();
      }

      // Layer 2: EXACT ORIGINAL USER PHOTOGRAPH (Face, Glasses, Suit, 6-Arms Intact & Anchored)
      ctx.save();
      ctx.translate(cx, cy + bobY);
      ctx.rotate(tilt);
      ctx.scale(photoScale, photoScale);

      const aspect = loadedImg.naturalWidth / Math.max(1, loadedImg.naturalHeight);
      const drawH = state === 'genie' ? 195 : 230;
      const drawW = drawH * aspect;

      if (state === 'genie') {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-drawW / 2, -drawH / 2 - 14, drawW, drawH * 0.72, 24);
        ctx.clip();
        ctx.drawImage(loadedImg, -drawW / 2, -drawH / 2 - 14, drawW, drawH);
        ctx.restore();
      } else {
        ctx.drawImage(loadedImg, -drawW / 2, -drawH / 2, drawW, drawH);
      }

      // Subtle Body-Texture Light Sheen Sweep (Suit shimmer without moving body position)
      if (state === 'idle' || state === 'powerup') {
        const sweepX = -drawW * 0.7 + phase * drawW * 1.4;
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        const sheen = ctx.createLinearGradient(sweepX - 28, -drawH / 2, sweepX + 28, drawH / 2);
        sheen.addColorStop(0, 'rgba(255,255,255,0)');
        sheen.addColorStop(0.5, 'rgba(186,230,253,0.18)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }

      // Layer 3: Gleaming Royal Golden Crown Locked on Head
      if (crownAlpha > 0) {
        drawRoyalCrownCanvas(
          ctx,
          0,
          (state === 'genie' ? -drawH / 2 - 22 : -drawH / 2 - 4) + crownDropY,
          state === 'genie' ? 0.62 : 0.7,
          crownAlpha,
          0.9
        );
      }

      // Layer 4: State-specific Props (Genie cloud+legs / Open Book / Scissors+e-Card)
      if (state === 'genie') {
        drawGenieSmokeAndFeetCanvas(ctx, 0, 44, phase);
      } else if (state === 'book') {
        drawBookPropCanvas(ctx, 0, 46, phase);
      } else if (state === 'scissor') {
        drawScissorPropCanvas(ctx, 2, 46, phase);
      }

      ctx.restore();

      // Layer 5: Magic Stardust Aura & Flight Trails
      if (state !== 'idle') {
        drawSparkleBurst(
          ctx,
          cx,
          cy,
          phase,
          state === 'powerup' ? 12 : 8,
          state === 'genie' ? '#2dd4bf' : '#fde047',
          '#38bdf8'
        );
      } else {
        // Idle rotating subtle glass energy arc around stationary hero
        ctx.save();
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.42 + 0.25 * Math.sin(phase * Math.PI * 2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy - 4, 114, -0.5 + phase * Math.PI * 2, 1.4 + phase * Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      try {
        dataUrl = canvas.toDataURL('image/png');
      } catch {
        dataUrl = null;
      }
    }

    frames.push({
      index: i,
      state,
      label: range.label,
      subLabel: `Frame ${String(i).padStart(2, '0')} / 30`,
      phase,
      dataUrl,
    });
  }

  frameCache.set(photoUrl, frames);
  return { frames, corsExportSupported };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const raw = atob(parts[1]);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    arr[i] = raw.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

export async function exportMascotZipBundle(options: {
  photoUrl: string;
  xmlCode: string;
  blogName: string;
}): Promise<{ blob: Blob; filename: string; frameCount: number }> {
  const { frames } = await generateMascotSpriteFrames(options.photoUrl);
  const zip = new JSZip();
  const framesFolder = zip.folder('frames');
  let exportedCount = 0;

  // 1. Add all individual crisp 280x320 transparent PNG frames
  const loadedFrameBitmaps: (HTMLImageElement | null)[] = [];
  for (const frame of frames) {
    if (frame.dataUrl && framesFolder) {
      const padded = String(frame.index).padStart(2, '0');
      framesFolder.file(
        `frame-${padded}-${frame.state}.png`,
        dataUrlToBlob(frame.dataUrl)
      );
      exportedCount++;
      const img = await new Promise<HTMLImageElement | null>((resolve) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => resolve(null);
        el.src = frame.dataUrl!;
      });
      loadedFrameBitmaps.push(img);
    } else {
      loadedFrameBitmaps.push(null);
    }
  }

  // 2. Compose 6x5 30-Frame Sprite Sheet PNG (1680 x 1600 transparent)
  const cols = 6;
  const rows = 5;
  const cellW = 280;
  const cellH = 320;
  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = cols * cellW;
  sheetCanvas.height = rows * cellH;
  const sCtx = sheetCanvas.getContext('2d');
  if (sCtx) {
    loadedFrameBitmaps.forEach((bmp, idx) => {
      if (!bmp) return;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      sCtx.drawImage(bmp, col * cellW, row * cellH, cellW, cellH);
    });
    try {
      const sheetDataUrl = sheetCanvas.toDataURL('image/png');
      zip.file('sprite-sheet-30-frames.png', dataUrlToBlob(sheetDataUrl));
    } catch {
      // Skip sheet if canvas blocked
    }
  }

  // 3. Add exact Blogger XML template & README
  zip.file('shekhar-hacker-theme.xml', options.xmlCode);
  zip.file(
    'README.txt',
    [
      `${options.blogName} — 30-Frame Superhero Mascot + Blogger XML Bundle`,
      '====================================================================',
      `Exported Frames : ${exportedCount} transparent PNG files (280x320 each)`,
      'Sprite Sheet    : sprite-sheet-30-frames.png (6x5 grid, 1680x1600)',
      'Blogger Theme   : shekhar-hacker-theme.xml (Homepage-isolated engine)',
      '',
      'Frame Guide:',
      '  F01-F06 : Hero Idle & Energy Halo (Stationary Stance + Texture Sheen)',
      '  F07-F12 : Royal Crown & Superman Cape Power-Up',
      '  F13-F18 : Superman Scroll Flight (Weaving Behind & Over Cards)',
      '  F19-F22 : Mini Baby-Genie Search Bar Perch',
      '  F23-F26 : Sarkari Result Open Book Reading',
      '  F27-F30 : e-Card / Photo Crop Animated Scissors',
    ].join('\n')
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug = options.blogName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'shekhar-hacker';

  return {
    blob,
    filename: `${slug}-30frames-xml-pack.zip`,
    frameCount: exportedCount,
  };
}

