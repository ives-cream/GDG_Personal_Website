import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  Glasses,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { LabFocus, Locale } from '../data/masterProfile';

interface MiniatureLab3DProps {
  focus: LabFocus;
  onFocusChange: (focus: LabFocus) => void;
  theme?: 'light' | 'dark';
  locale: Locale;
}

interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  label: { zh: string; en: string };
  caption: { zh: string; en: string };
}

const CAMERA_PRESETS: Record<LabFocus, CameraPreset> = {
  overview: {
    position: [0.0, 4.15, 9.85],
    target: [0.0, 1.08, -0.2],
    label: { zh: '工作室全景', en: 'Atelier Overview' },
    caption: {
      zh: '日光木作研究工坊：雙螢幕書桌與旋轉椅、心臟數位孿生玻璃鐘罩，以及 MR CPR 醫學訓練工作台。',
      en: 'Sunlit craftsperson atelier: walnut workstation & swivel chair, cardiac twin vitrine, and MR CPR training workbench.',
    },
  },
  cardiac: {
    position: [0.52, 2.02, 4.15],
    target: [0.0, 1.38, 0.08],
    label: { zh: '心臟數位孿生', en: 'Cardiac Twin' },
    caption: {
      zh: '玻璃鐘罩內的多腔室解剖心臟與心肌電去極化波，呈現可穿戴 Lead-II 心電生理模型。',
      en: 'Anatomical multi-chamber heart with myocardial depolarization wavefront inside an archival glass vitrine.',
    },
  },
  console: {
    position: [-2.05, 2.12, 3.55],
    target: [-2.58, 0.92, -0.15],
    label: { zh: 'AI 研究工作桌', en: 'AI Study Desk' },
    caption: {
      zh: '胡桃木書桌搭配復古綠罩銀行燈、雙即時心電與神經網路監測螢幕，以及木作布面旋轉工作椅。',
      en: 'Walnut study desk with emerald banker’s lamp, dual live ECG & PyTorch displays, and bentwood swivel armchair.',
    },
  },
  spatial: {
    position: [2.22, 2.12, 3.68],
    target: [2.5, 1.06, -0.24],
    label: { zh: 'MR CPR 訓練台', en: 'MR CPR Bay' },
    caption: {
      zh: '橡木醫學訓練工作台：CPR 安妮訓練假人胸骨感測、Meta Quest 3 MR 頭盔、木作實驗凳與即時指導看版。',
      en: 'Oak clinical workbench with anatomical CPR manikin, Meta Quest 3 MR headset, wooden lab stool, and live coaching board.',
    },
  },
};

const FOCUS_ORDER: LabFocus[] = ['overview', 'cardiac', 'console', 'spatial'];

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      (testCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (testCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(
      ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER) || ''
    );
    return /SwiftShader|llvmpipe|Software|ANGLE.*SwiftShader/i.test(renderer);
  } catch {
    return false;
  }
}

function ecgWaveValue(phase: number): number {
  const p = ((phase % 1) + 1) % 1;
  const g = (mu: number, sigma: number, amp: number) =>
    amp * Math.exp(-0.5 * ((p - mu) / sigma) ** 2);
  return (
    g(0.16, 0.028, 0.14) +
    g(0.32, 0.011, -0.15) +
    g(0.355, 0.012, 1.0) +
    g(0.39, 0.012, -0.24) +
    g(0.58, 0.052, 0.28)
  );
}

/** Procedural warm honey-oak parquet plank texture */
function createOakParquetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#C9A574';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const plankH = 512 / rows;
  const tones = ['#C9A472', '#BE9764', '#D1AE7D', '#B68E5B', '#C49E6D'];

  for (let r = 0; r < rows; r++) {
    const y = r * plankH;
    const offset = (r % 2) * 128 + ((r * 47) % 64);
    for (let c = -1; c < 4; c++) {
      const x = c * 256 + offset - 128;
      ctx.fillStyle = tones[(r * 3 + c + 10) % tones.length];
      ctx.fillRect(x, y, 256, plankH);

      // Subtle wood grain fibers
      ctx.strokeStyle = 'rgba(92, 60, 32, 0.11)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        const gy = y + 6 + g * (plankH / 6.5);
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + 85,
          gy + ((r + g) % 2 === 0 ? 2.5 : -2.5),
          x + 170,
          gy - ((r + g) % 2 === 0 ? 2.0 : -2.0),
          x + 256,
          gy
        );
        ctx.stroke();
      }

      // Plank vertical seam
      ctx.strokeStyle = 'rgba(72, 46, 24, 0.34)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + plankH);
      ctx.stroke();
    }

    // Plank horizontal groove
    ctx.strokeStyle = 'rgba(68, 44, 24, 0.36)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.2);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/** Procedural warm lime-plaster wall texture */
function createPlasterWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#E4DAC6');
  grad.addColorStop(0.65, '#DDD1BA');
  grad.addColorStop(1, '#CFC1A8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle hand-troweled warmth speckles
  for (let i = 0; i < 900; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53) % 256;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 250, 238, 0.14)' : 'rgba(130, 108, 80, 0.08)';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/** Center wall brand plaque integrating the user's golden logo via multiply blend */
function createBrandPlaqueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;

  const paintBase = () => {
    const bg = ctx.createLinearGradient(0, 0, 768, 300);
    bg.addColorStop(0, '#F6EFE0');
    bg.addColorStop(1, '#EBE0CA');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, 300);

    // Fine double-rule brass editorial border
    ctx.strokeStyle = '#B88940';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 732, 264);
    ctx.strokeStyle = 'rgba(184, 137, 64, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 28, 712, 244);

    // Divider line
    ctx.strokeStyle = 'rgba(184, 137, 64, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(278, 66);
    ctx.lineTo(278, 234);
    ctx.stroke();

    // Atelier typography on right
    ctx.fillStyle = '#24352C';
    ctx.font = '700 44px Georgia, "Times New Roman", serif';
    ctx.fillText('IVES ATELIER', 316, 134);

    ctx.fillStyle = '#8B5630';
    ctx.font = '600 18px ui-monospace, monospace';
    ctx.fillText('CARDIAC AI  ·  MR CPR LAB', 318, 174);

    ctx.fillStyle = '#536A5E';
    ctx.font = '500 15px ui-monospace, monospace';
    ctx.fillText('CHEN-WEI CHU  ·  TAIPEI', 318, 210);
  };

  paintBase();

  // Fallback geometric star-arc while PNG loads
  ctx.save();
  ctx.strokeStyle = '#C99A49';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(148, 154, 72, 34, -0.45, 0.4, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const logoImg = new Image();
  logoImg.crossOrigin = 'anonymous';
  logoImg.onload = () => {
    paintBase();
    ctx.save();
    // Multiply white background cleanly into warm ivory cotton paper
    ctx.globalCompositeOperation = 'multiply';
    const targetH = 176;
    const aspect = logoImg.width / Math.max(1, logoImg.height);
    const targetW = Math.min(212, targetH * aspect);
    const drawH = targetW / aspect;
    ctx.drawImage(
      logoImg,
      148 - targetW / 2,
      150 - drawH / 2,
      targetW,
      drawH
    );
    ctx.restore();
    texture.needsUpdate = true;
  };
  logoImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_a9bf48f7.png`;

  return texture;
}

/** Left Monitor: Lead-II ECG & Depolarization Waveform (high-contrast forest slate) */
function createEcgCanvas(maxAnisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const update = (time: number) => {
    ctx.fillStyle = '#0F1F1A';
    ctx.fillRect(0, 0, 512, 300);

    // Subtle botanical grid
    ctx.strokeStyle = 'rgba(110, 231, 196, 0.10)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 300);
      ctx.stroke();
    }
    for (let y = 0; y <= 300; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#D7E5DD';
    ctx.font = 'bold 15px ui-monospace, monospace';
    ctx.fillText('CARDIAC DIGITAL TWIN · LEAD II ECG', 18, 28);
    ctx.fillStyle = '#E6BA6A';
    ctx.fillText('72 BPM', 432, 28);

    // ECG trace
    ctx.strokeStyle = '#5EEAD4';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let x = 16; x < 496; x += 2) {
      const phase = x / 170 - time * 0.85;
      const y = 136 - ecgWaveValue(phase) * 66;
      if (x === 16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Pleth / pressure wave
    ctx.strokeStyle = '#E6BA6A';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let x = 16; x < 496; x += 3) {
      const phase = x / 112 - time * 0.85;
      const y = 224 - (Math.sin(phase * Math.PI * 2) * 16 + Math.sin(phase * Math.PI * 4) * 5);
      if (x === 16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#97B8A9';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('HRV SDNN: 48.2 ms', 18, 282);
    ctx.fillText('SYNC: WEARABLE BLE', 194, 282);
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('IEEE EMBC 2026', 384, 282);

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

/** Right Monitor: PyTorch Neural Cardiac Loss & Spatial Matrix */
function createPyTorchCanvas(maxAnisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const update = (time: number) => {
    ctx.fillStyle = '#121E1A';
    ctx.fillRect(0, 0, 512, 300);

    ctx.fillStyle = '#E6BA6A';
    ctx.font = 'bold 15px ui-monospace, monospace';
    ctx.fillText('PYTORCH · NEURAL CARDIAC MODEL', 18, 28);
    ctx.fillStyle = '#7DD3C0';
    ctx.fillText('EPOCH 92', 418, 28);

    // Training loss curve
    ctx.strokeStyle = '#E6BA6A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 54; i++) {
      const t = i / 54;
      const x = 22 + t * 238;
      const wobble = Math.sin(i * 0.6 + time * 1.4) * 3.0;
      const y = 66 + (1 - Math.exp(-3.4 * t)) * 124 + wobble;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Validation accuracy curve
    ctx.strokeStyle = '#5EEAD4';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 54; i++) {
      const t = i / 54;
      const x = 22 + t * 238;
      const y = 190 - (1 - Math.exp(-2.8 * t)) * 116;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 6x6 Activation heatmap
    const cell = 24;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const val = 0.5 + 0.5 * Math.sin(r * 0.8 + c * 0.6 + time * 1.6);
        const isWarm = val > 0.62;
        ctx.fillStyle = isWarm
          ? `rgba(230, 186, 106, ${0.32 + val * 0.52})`
          : `rgba(94, 234, 212, ${0.18 + val * 0.45})`;
        ctx.fillRect(306 + c * (cell + 4), 56 + r * (cell + 4), cell, cell);
      }
    }

    ctx.fillStyle = '#9BB8AA';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('STACK: EDGE-AI · PYTORCH', 18, 248);
    ctx.fillText('MR CPR COACHING · KES 2026', 18, 274);
    ctx.fillStyle = '#6EE7B7';
    ctx.fillText('ACC: 98.4%  LOSS: 0.041', 306, 274);

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

/** Right Rear Wall Telemetry Board: MR CPR Coaching & Compression Feedback */
function createCprBoardCanvas(maxAnisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);

  const update = (time: number) => {
    ctx.fillStyle = '#12221D';
    ctx.fillRect(0, 0, 512, 300);

    // Subtle grid
    ctx.strokeStyle = 'rgba(130, 210, 182, 0.11)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 300);
      ctx.stroke();
    }
    for (let y = 0; y <= 300; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Header
    ctx.fillStyle = '#E6BA6A';
    ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.fillText('MR CPR COACHING · BLE 100 Hz', 20, 30);

    // Target depth band (5–6 cm)
    ctx.fillStyle = 'rgba(72, 187, 146, 0.18)';
    ctx.fillRect(20, 118, 336, 44);
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.55)';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(20, 118);
    ctx.lineTo(356, 118);
    ctx.moveTo(20, 162);
    ctx.lineTo(356, 162);
    ctx.stroke();
    ctx.setLineDash([]);

    // Compression waveform (110 BPM ≈ 1.833 Hz)
    const cprFreq = 110 / 60;
    ctx.strokeStyle = '#6EE7B7';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    for (let x = 20; x <= 356; x += 3) {
      const t = (x - 20) / 145 - time * cprFreq;
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2), 1.6);
      const y = 76 + pulse * 78;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Right metric column
    const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(time * cprFreq * Math.PI * 2), 2);
    const depthCm = (5.1 + beatPulse * 0.6).toFixed(1);

    ctx.fillStyle = '#193129';
    ctx.fillRect(374, 54, 120, 90);
    ctx.strokeStyle = 'rgba(230, 186, 106, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(374, 54, 120, 90);

    ctx.fillStyle = '#9BB8AA';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText('DEPTH', 386, 76);
    ctx.fillStyle = '#FAF6EE';
    ctx.font = 'bold 26px ui-monospace, monospace';
    ctx.fillText(`${depthCm}`, 386, 112);
    ctx.fillStyle = '#6EE7B7';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('cm · TARGET', 386, 134);

    // BPM gauge box
    ctx.fillStyle = '#193129';
    ctx.fillRect(374, 156, 120, 82);
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.42)';
    ctx.strokeRect(374, 156, 120, 82);

    ctx.fillStyle = '#9BB8AA';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText('CADENCE', 386, 178);
    ctx.fillStyle = '#E6BA6A';
    ctx.font = 'bold 24px ui-monospace, monospace';
    ctx.fillText('110', 386, 210);
    ctx.fillStyle = '#D7E5DD';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('BPM', 442, 210);

    // Metronome dot
    ctx.beginPath();
    ctx.arc(474, 174, 6, 0, Math.PI * 2);
    ctx.fillStyle = beatPulse > 0.55 ? '#6EE7B7' : '#2F5947';
    ctx.fill();

    // Footer status
    ctx.fillStyle = '#97B8A9';
    ctx.font = '12px ui-monospace, monospace';
    ctx.fillText('TARGET: 5–6 cm · FULL RECOIL OK', 20, 224);
    ctx.fillStyle = '#D7E5DD';
    ctx.fillText('QUEST 3 MR OVERLAY · IEEE ICCE-TW 2026 · KES 2026', 20, 274);

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

/** Build a terracotta potted studio fern (composite grounded mesh, y = 0) */
function createAtelierPlanter(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({
    color: '#B5633B',
    roughness: 0.78,
    metalness: 0.04,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#C77348',
    roughness: 0.72,
    metalness: 0.04,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: '#3D2B1F',
    roughness: 0.95,
  });
  const leafDark = new THREE.MeshStandardMaterial({
    color: '#356149',
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const leafLight = new THREE.MeshStandardMaterial({
    color: '#4F7E5D',
    roughness: 0.58,
    side: THREE.DoubleSide,
  });

  // Saucer
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.16, 0.03, 18),
    potMat
  );
  saucer.position.y = 0.015;
  saucer.receiveShadow = true;
  group.add(saucer);

  // Pot body
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.145, 0.3, 18),
    potMat
  );
  pot.position.y = 0.175;
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.022, 10, 22),
    rimMat
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.325;
  group.add(rim);

  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), soilMat);
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.305;
  group.add(soil);

  // Arching fern fronds
  const leafGeo = new THREE.SphereGeometry(0.065, 8, 6);
  leafGeo.scale(0.58, 2.3, 0.18);
  const fronds = 11;
  for (let i = 0; i < fronds; i++) {
    const angle = (i / fronds) * Math.PI * 2 + (i % 2) * 0.18;
    const tilt = 0.34 + (i % 3) * 0.2;
    const frond = new THREE.Mesh(leafGeo, i % 2 === 0 ? leafDark : leafLight);
    frond.position.set(
      Math.cos(angle) * 0.085,
      0.43 + (i % 3) * 0.045,
      Math.sin(angle) * 0.085
    );
    frond.rotation.set(tilt, -angle + Math.PI / 2, 0.08);
    frond.castShadow = true;
    group.add(frond);
  }

  group.scale.setScalar(scale);
  return group;
}

/** Build a composite 12-part Miyazaki bentwood swivel studio armchair (grounded at y = 0) */
function createStudioArmchair(
  walnutMat: THREE.Material,
  brassMat: THREE.Material,
  ironMat: THREE.Material,
  fabricMat: THREE.Material
): THREE.Group {
  const chair = new THREE.Group();

  // 1. 5-spoke cast-iron star base + floor-flush casters
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.06, 16), ironMat);
  hub.position.y = 0.075;
  hub.castShadow = true;
  chair.add(hub);

  const casterWheelGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.024, 12);
  const spokeGeo = new THREE.BoxGeometry(0.032, 0.028, 0.28);

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = angle;

    const spoke = new THREE.Mesh(spokeGeo, ironMat);
    spoke.position.set(0, 0.062, 0.14);
    spoke.rotation.x = 0.09;
    spoke.castShadow = true;
    arm.add(spoke);

    const casterStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.028, 8),
      brassMat
    );
    casterStem.position.set(0, 0.036, 0.27);
    arm.add(casterStem);

    const wheel = new THREE.Mesh(casterWheelGeo, ironMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 0.025, 0.27);
    arm.add(wheel);

    chair.add(arm);
  }

  // 2. Brushed-brass pneumatic lift cylinder & under-seat control box
  const piston = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.034, 0.34, 16),
    brassMat
  );
  piston.position.y = 0.255;
  piston.castShadow = true;
  chair.add(piston);

  const tiltHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.05, 0.2),
    ironMat
  );
  tiltHousing.position.y = 0.42;
  chair.add(tiltHousing);

  // 3. Bentwood walnut seat pan + thick upholstered forest-moss cushion
  const seatPan = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.04, 0.5),
    walnutMat
  );
  seatPan.position.set(0, 0.455, 0.01);
  seatPan.castShadow = true;
  seatPan.receiveShadow = true;
  chair.add(seatPan);

  const seatCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.072, 0.46),
    fabricMat
  );
  seatCushion.position.set(0, 0.505, 0.015);
  seatCushion.castShadow = true;
  seatCushion.receiveShadow = true;
  chair.add(seatCushion);

  // Front rounded cushion lip
  const frontRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.5, 14),
    fabricMat
  );
  frontRoll.rotation.z = Math.PI / 2;
  frontRoll.position.set(0, 0.505, 0.245);
  chair.add(frontRoll);

  // 4. Curved bentwood walnut spine + curved wooden backrest + lumbar cushion
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.44, -0.14),
    new THREE.Vector3(0, 0.47, -0.26),
    new THREE.Vector3(0, 0.65, -0.285),
    new THREE.Vector3(0, 0.88, -0.255),
  ]);
  const spineTube = new THREE.Mesh(
    new THREE.TubeGeometry(spineCurve, 18, 0.024, 10, false),
    walnutMat
  );
  spineTube.castShadow = true;
  chair.add(spineTube);

  // Curved backrest shell using open cylinder segment
  const backrestShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.42, 20, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    walnutMat
  );
  backrestShell.position.set(0, 0.79, 0.06);
  backrestShell.castShadow = true;
  chair.add(backrestShell);

  // Solid wood top & bottom rails along backrest
  const backrestBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.38, 0.038),
    walnutMat
  );
  backrestBlock.position.set(0, 0.79, -0.245);
  backrestBlock.rotation.x = -0.09;
  backrestBlock.castShadow = true;
  chair.add(backrestBlock);

  const backCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.41, 0.32, 0.055),
    fabricMat
  );
  backCushion.position.set(0, 0.79, -0.21);
  backCushion.rotation.x = -0.09;
  backCushion.castShadow = true;
  chair.add(backCushion);

  // 5. Left & right swept walnut armrests on brass brackets
  for (const side of [-1, 1]) {
    const bracket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.016, 0.21, 10),
      brassMat
    );
    bracket.position.set(side * 0.275, 0.57, -0.03);
    bracket.castShadow = true;
    chair.add(bracket);

    const armrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.058, 0.028, 0.34),
      walnutMat
    );
    armrest.position.set(side * 0.275, 0.68, 0.02);
    armrest.castShadow = true;
    chair.add(armrest);
  }

  return chair;
}

/** Build a crafted wooden laboratory stool (grounded at y = 0) */
function createWoodenLabStool(
  walnutMat: THREE.Material,
  oakMat: THREE.Material,
  brassMat: THREE.Material,
  leatherMat: THREE.Material
): THREE.Group {
  const stool = new THREE.Group();

  // 4 splayed tapered walnut legs
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.014, 0.54, 10),
      walnutMat
    );
    leg.position.set(Math.cos(angle) * 0.145, 0.265, Math.sin(angle) * 0.145);
    leg.rotation.z = Math.cos(angle) * 0.13;
    leg.rotation.x = -Math.sin(angle) * 0.13;
    leg.castShadow = true;
    stool.add(leg);
  }

  // Brass footrest ring
  const footRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.009, 10, 24),
    brassMat
  );
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.21;
  stool.add(footRing);

  // Turned oak seat base + terracotta leather cushion
  const seatWood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.175, 0.036, 22),
    oakMat
  );
  seatWood.position.y = 0.535;
  seatWood.castShadow = true;
  seatWood.receiveShadow = true;
  stool.add(seatWood);

  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.18, 0.044, 22),
    leatherMat
  );
  cushion.position.y = 0.57;
  cushion.castShadow = true;
  stool.add(cushion);

  return stool;
}

/** Build a realistic sculpted anatomical CPR training torso manikin (grounded at local y = 0) */
function createCprManikin(
  brassMat: THREE.Material,
  darkSlateMat: THREE.Material
): {
  group: THREE.Group;
  compressionPad: THREE.Mesh;
  sensorLed: THREE.Mesh;
  basePadY: number;
} {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: '#D8C2A8',
    roughness: 0.64,
    metalness: 0.03,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: '#4E6B5C',
    roughness: 0.72,
    metalness: 0.05,
  });

  // Flat anatomical backplate resting securely on clinical mat
  const backplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.032, 0.56),
    darkSlateMat
  );
  backplate.position.set(0, 0.016, 0.04);
  backplate.receiveShadow = true;
  backplate.castShadow = true;
  group.add(backplate);

  // Sculpted thoracic ribcage / chest volume
  const chestGeo = new THREE.SphereGeometry(0.24, 28, 22);
  chestGeo.scale(1.06, 0.54, 1.18);
  const chest = new THREE.Mesh(chestGeo, skinMat);
  chest.position.set(0, 0.115, 0.06);
  chest.castShadow = true;
  chest.receiveShadow = true;
  group.add(chest);

  // Lower abdomen taper (clinical half-torso cut)
  const abdomenGeo = new THREE.CylinderGeometry(0.21, 0.19, 0.12, 22);
  abdomenGeo.scale(1.12, 1, 0.55);
  const abdomen = new THREE.Mesh(abdomenGeo, collarMat);
  abdomen.rotation.x = Math.PI / 2;
  abdomen.position.set(0, 0.088, 0.31);
  abdomen.castShadow = true;
  group.add(abdomen);

  // Left & right sculpted deltoid shoulders
  const shoulderGeo = new THREE.SphereGeometry(0.11, 18, 14);
  shoulderGeo.scale(0.95, 0.68, 1.15);
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(shoulderGeo, skinMat);
    shoulder.position.set(side * 0.245, 0.095, -0.05);
    shoulder.castShadow = true;
    group.add(shoulder);
  }

  // Neck cylinder (head-tilt chin-lift airway posture)
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.075, 0.13, 18),
    skinMat
  );
  neck.rotation.x = Math.PI / 2 - 0.14;
  neck.position.set(0, 0.092, -0.22);
  neck.castShadow = true;
  group.add(neck);

  // Anatomical head with subtle jaw/nose bridge contour
  const headGeo = new THREE.SphereGeometry(0.115, 22, 18);
  headGeo.scale(0.86, 0.94, 1.12);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.set(0, 0.122, -0.355);
  head.rotation.x = -0.18;
  head.castShadow = true;
  head.receiveShadow = true;
  group.add(head);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.042, 8), skinMat);
  nose.position.set(0, 0.232, -0.355);
  nose.rotation.x = 0.2;
  group.add(nose);

  // Recessed Sternum Compression Target Ring (antique brass + dark collar)
  const targetOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.076, 0.01, 12, 28),
    brassMat
  );
  targetOuter.rotation.x = Math.PI / 2;
  targetOuter.position.set(0, 0.238, 0.06);
  group.add(targetOuter);

  const targetCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.078, 0.018, 24),
    darkSlateMat
  );
  targetCollar.position.set(0, 0.234, 0.06);
  group.add(targetCollar);

  // Animated Compression Pad (sage emerald, crisp — zero white blowout)
  const padMat = new THREE.MeshStandardMaterial({
    color: '#2F8A6C',
    emissive: '#1D5E49',
    emissiveIntensity: 0.32,
    roughness: 0.45,
    metalness: 0.12,
  });
  const basePadY = 0.246;
  const compressionPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.062, 0.022, 24),
    padMat
  );
  compressionPad.position.set(0, basePadY, 0.06);
  compressionPad.castShadow = true;
  group.add(compressionPad);

  // BLE 100 Hz Force Sensor Pod beside torso + braided lead cable
  const pod = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.036, 0.16),
    darkSlateMat
  );
  pod.position.set(0.32, 0.018, 0.16);
  pod.castShadow = true;
  group.add(pod);

  const podBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.092, 0.008, 0.14),
    brassMat
  );
  podBezel.position.set(0.32, 0.038, 0.16);
  group.add(podBezel);

  const sensorLed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.008, 12),
    new THREE.MeshStandardMaterial({
      color: '#4FD1A5',
      emissive: '#38B287',
      emissiveIntensity: 0.75,
      roughness: 0.25,
    })
  );
  sensorLed.position.set(0.32, 0.044, 0.12);
  group.add(sensorLed);

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.265, 0.025, 0.16),
    new THREE.Vector3(0.21, 0.045, 0.12),
    new THREE.Vector3(0.14, 0.13, 0.08),
    new THREE.Vector3(0.072, 0.232, 0.06),
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 18, 0.007, 8, false),
    darkSlateMat
  );
  group.add(cable);

  return { group, compressionPad, sensorLed, basePadY };
}

/** Build a sleek contoured Meta Quest 3 Mixed Reality headset on a walnut cradle stand */
function createQuest3Assembly(
  walnutMat: THREE.Material,
  brassMat: THREE.Material,
  darkFabricMat: THREE.Material
): { standGroup: THREE.Group; headsetGroup: THREE.Group; baseHeadsetY: number } {
  const standGroup = new THREE.Group();

  // Weighted walnut circular base + brass inlay ring
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.175, 0.032, 26),
    walnutMat
  );
  base.position.y = 0.016;
  base.castShadow = true;
  base.receiveShadow = true;
  standGroup.add(base);

  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.006, 10, 28),
    brassMat
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.032;
  standGroup.add(baseRing);

  // Brass stem + walnut cradle fork
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.024, 0.23, 14),
    brassMat
  );
  stem.position.y = 0.145;
  stem.castShadow = true;
  standGroup.add(stem);

  const cradle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.024, 0.09),
    walnutMat
  );
  cradle.position.y = 0.258;
  standGroup.add(cradle);

  // Contoured Meta Quest 3 Headset
  const headsetGroup = new THREE.Group();
  const baseHeadsetY = 0.345;
  headsetGroup.position.set(0, baseHeadsetY, 0.02);

  const visorMat = new THREE.MeshStandardMaterial({
    color: '#DED7CA',
    roughness: 0.38,
    metalness: 0.06,
  });
  const glassPillMat = new THREE.MeshStandardMaterial({
    color: '#192226',
    roughness: 0.14,
    metalness: 0.35,
  });
  const lensRimMat = new THREE.MeshStandardMaterial({
    color: '#3A4A52',
    roughness: 0.25,
    metalness: 0.72,
  });
  const lensGlassMat = new THREE.MeshStandardMaterial({
    color: '#183C42',
    emissive: '#1D5E63',
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.4,
  });

  // Main rounded visor shell (center block + rounded side cylinders for smooth curved profile)
  const visorCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.125, 0.095),
    visorMat
  );
  visorCore.castShadow = true;
  headsetGroup.add(visorCore);

  for (const side of [-1, 1]) {
    const sideCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0475, 0.0475, 0.125, 16),
      visorMat
    );
    sideCap.position.set(side * 0.12, 0, 0);
    sideCap.castShadow = true;
    headsetGroup.add(sideCap);
  }

  // Front slight curved fascia plate
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.108, 0.014),
    visorMat
  );
  fascia.position.set(0, 0, 0.046);
  headsetGroup.add(fascia);

  // 3 Iconic Quest 3 vertical pill-shaped camera & depth sensor pods
  const pillOffsets = [-0.072, 0, 0.072];
  for (const px of pillOffsets) {
    const pill = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.017, 0.044, 6, 12),
      glassPillMat
    );
    pill.position.set(px, 0, 0.052);
    headsetGroup.add(pill);

    // Dual tiny optical lenses inside each pill
    for (const py of [-0.014, 0.014]) {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.009, 0.002, 8, 16),
        lensRimMat
      );
      rim.position.set(px, py, 0.068);
      headsetGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), lensGlassMat);
      lens.position.set(px, py, 0.0685);
      headsetGroup.add(lens);
    }
  }

  // Charcoal fabric facial interface cushion on rear of visor
  const facialGasket = new THREE.Mesh(
    new THREE.BoxGeometry(0.255, 0.118, 0.044),
    darkFabricMat
  );
  facialGasket.position.set(0, 0, -0.056);
  facialGasket.castShadow = true;
  headsetGroup.add(facialGasket);

  // Rigid contoured elite head strap curving smoothly behind
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.155, 0.005, -0.01),
    new THREE.Vector3(-0.165, 0.008, -0.15),
    new THREE.Vector3(-0.09, -0.008, -0.255),
    new THREE.Vector3(0, -0.014, -0.275),
    new THREE.Vector3(0.09, -0.008, -0.255),
    new THREE.Vector3(0.165, 0.008, -0.15),
    new THREE.Vector3(0.155, 0.005, -0.01),
  ]);
  const headStrap = new THREE.Mesh(
    new THREE.TubeGeometry(strapCurve, 28, 0.014, 10, false),
    visorMat
  );
  headStrap.castShadow = true;
  headsetGroup.add(headStrap);

  // Top flexible strap arch
  const topStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.058, -0.02),
    new THREE.Vector3(0, 0.118, -0.135),
    new THREE.Vector3(0, -0.005, -0.268),
  ]);
  const topStrap = new THREE.Mesh(
    new THREE.TubeGeometry(topStrapCurve, 16, 0.009, 8, false),
    darkFabricMat
  );
  headsetGroup.add(topStrap);

  standGroup.add(headsetGroup);
  return { standGroup, headsetGroup, baseHeadsetY };
}

export function MiniatureLab3D({
  focus,
  onFocusChange,
  locale,
}: MiniatureLab3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [explodeRatio, setExplodeRatio] = useState(0);
  const [hudExpanded, setHudExpanded] = useState(true);
  const [hoveredZone, setHoveredZone] = useState<LabFocus | null>(null);

  const focusRef = useRef<LabFocus>(focus);
  const pausedRef = useRef(isPaused);
  const explodeRef = useRef(explodeRatio);
  const triggerCameraRef = useRef<((targetFocus: LabFocus) => void) | null>(null);

  useEffect(() => {
    focusRef.current = focus;
    triggerCameraRef.current?.(focus);
  }, [focus]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    explodeRef.current = explodeRatio;
  }, [explodeRatio]);

  // Keyboard shortcuts: 1-4 zones, R reset, H toggle HUD
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === '1') onFocusChange('overview');
      else if (e.key === '2') onFocusChange('cardiac');
      else if (e.key === '3') onFocusChange('console');
      else if (e.key === '4') onFocusChange('spatial');
      else if (e.key === 'r' || e.key === 'R') {
        setExplodeRatio(0);
        onFocusChange('overview');
      } else if (e.key === 'h' || e.key === 'H') {
        setHudExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onFocusChange]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    // ─── Scene & Camera (Warm Sunlit Miyazaki Atelier — ZERO milky fog wash) ───
    const scene = new THREE.Scene();
    const studioBg = new THREE.Color('#E4DCCB');
    scene.background = studioBg;
    scene.fog = new THREE.Fog('#E4DCCB', 22, 42);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(...CAMERA_PRESETS[focusRef.current].position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Subtle procedural studio reflections (calibrated low so wood & metal stay rich)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.36;

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // ─── OrbitControls + Eased Camera Framing ───
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 15.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minPolarAngle = 0.22;
    controls.target.set(...CAMERA_PRESETS[focusRef.current].target);
    controls.update();

    let camAnimActive = false;
    let camAnimStart = 0;
    const camFromPos = new THREE.Vector3();
    const camToPos = new THREE.Vector3();
    const camFromTarget = new THREE.Vector3();
    const camToTarget = new THREE.Vector3();

    const startCameraMove = (targetFocus: LabFocus) => {
      const preset = CAMERA_PRESETS[targetFocus];
      camFromPos.copy(camera.position);
      camToPos.set(...preset.position);
      camFromTarget.copy(controls.target);
      camToTarget.set(...preset.target);
      camAnimStart = performance.now();
      camAnimActive = true;
    };
    triggerCameraRef.current = startCameraMove;

    const cancelCamAnim = () => {
      camAnimActive = false;
    };
    controls.addEventListener('start', cancelCamAnim);

    // ─── Calibrated 3-Point Warm Sunlit Lighting Rig (Zero Blowout) ───
    const hemiLight = new THREE.HemisphereLight('#FFF4DF', '#594432', 0.68);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight('#FFE4BA', 1.38);
    sunKey.position.set(6.2, 8.8, 6.0);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
    sunKey.shadow.camera.left = -6.2;
    sunKey.shadow.camera.right = 6.2;
    sunKey.shadow.camera.top = 5.2;
    sunKey.shadow.camera.bottom = -4.2;
    sunKey.shadow.camera.near = 1.5;
    sunKey.shadow.camera.far = 24;
    sunKey.shadow.bias = -0.0005;
    sunKey.shadow.normalBias = 0.02;
    scene.add(sunKey);

    const coolFill = new THREE.DirectionalLight('#8EB5A4', 0.42);
    coolFill.position.set(-5.8, 4.4, 3.8);
    scene.add(coolFill);

    const amberRim = new THREE.DirectionalLight('#E8BC72', 0.44);
    amberRim.position.set(0.4, 4.2, -5.8);
    scene.add(amberRim);

    const chamberPointLight = new THREE.PointLight('#2D9A8F', 0.72, 3.6, 2.0);
    chamberPointLight.position.set(0, 1.48, 0.08);
    scene.add(chamberPointLight);

    const lampPointLight = new THREE.PointLight('#F2B25C', 0.85, 3.2, 2.0);
    lampPointLight.position.set(-3.36, 1.06, -0.62);
    scene.add(lampPointLight);

    // ─── Shared Craftsperson PBR Materials ───
    const oakParquetTex = createOakParquetTexture(maxAniso);
    const plasterTex = createPlasterWallTexture(maxAniso);
    const brandPlaqueTex = createBrandPlaqueTexture(maxAniso);

    const walnutMat = new THREE.MeshStandardMaterial({
      color: '#563926',
      roughness: 0.56,
      metalness: 0.04,
    });
    const darkWalnutMat = new THREE.MeshStandardMaterial({
      color: '#3D271A',
      roughness: 0.58,
      metalness: 0.05,
    });
    const honeyOakMat = new THREE.MeshStandardMaterial({
      color: '#9C7148',
      roughness: 0.54,
      metalness: 0.04,
    });
    const cedarMat = new THREE.MeshStandardMaterial({
      color: '#7B5438',
      roughness: 0.62,
      metalness: 0.03,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#C79647',
      roughness: 0.28,
      metalness: 0.84,
    });
    const castIronMat = new THREE.MeshStandardMaterial({
      color: '#2B3130',
      roughness: 0.55,
      metalness: 0.62,
    });
    const mossFabricMat = new THREE.MeshStandardMaterial({
      color: '#2E5746',
      roughness: 0.86,
      metalness: 0.02,
    });
    const leatherTanMat = new THREE.MeshStandardMaterial({
      color: '#AE6038',
      roughness: 0.68,
      metalness: 0.04,
    });
    const darkSlateMat = new THREE.MeshStandardMaterial({
      color: '#24302B',
      roughness: 0.48,
      metalness: 0.28,
    });

    // ─── Root Diorama Group ───
    const diorama = new THREE.Group();
    scene.add(diorama);

    // 1. Plinth & Honey-Oak Parquet Floor (playable top exactly at y = 0)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.36, 5.8),
      darkWalnutMat
    );
    plinth.position.set(0, -0.22, 0.15);
    plinth.receiveShadow = true;
    diorama.add(plinth);

    // Antique brass inlay border around plinth top
    const brassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(9.44, 0.045, 5.84),
      brassMat
    );
    brassTrim.position.set(0, -0.024, 0.15);
    diorama.add(brassTrim);

    const floorTop = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.04, 5.6),
      new THREE.MeshStandardMaterial({
        map: oakParquetTex,
        roughness: 0.56,
        metalness: 0.04,
      })
    );
    floorTop.position.set(0, -0.02, 0.15);
    floorTop.receiveShadow = true;
    diorama.add(floorTop);

    // Woven sage-linen centerpiece rug under the cardiac vitrine
    const rugBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.54, 0.012, 40),
      new THREE.MeshStandardMaterial({
        color: '#526A5C',
        roughness: 0.92,
      })
    );
    rugBase.position.set(0, 0.006, 0.08);
    rugBase.receiveShadow = true;
    diorama.add(rugBase);

    const rugBorder = new THREE.Mesh(
      new THREE.RingGeometry(1.36, 1.44, 40),
      new THREE.MeshStandardMaterial({
        color: '#D6C4A2',
        roughness: 0.9,
        side: THREE.DoubleSide,
      })
    );
    rugBorder.rotation.x = -Math.PI / 2;
    rugBorder.position.set(0, 0.013, 0.08);
    diorama.add(rugBorder);

    // 2. Warm Cream Plaster Rear Wall + Walnut Wainscoting + Brass Dado Rail
    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 3.2, 0.18),
      new THREE.MeshStandardMaterial({
        map: plasterTex,
        roughness: 0.9,
        metalness: 0.02,
      })
    );
    rearWall.position.set(0, 1.6, -2.56);
    rearWall.receiveShadow = true;
    diorama.add(rearWall);

    const wainscoting = new THREE.Mesh(
      new THREE.BoxGeometry(9.2, 0.94, 0.05),
      walnutMat
    );
    wainscoting.position.set(0, 0.47, -2.465);
    wainscoting.receiveShadow = true;
    diorama.add(wainscoting);

    const dadoRail = new THREE.Mesh(
      new THREE.BoxGeometry(9.22, 0.04, 0.075),
      brassMat
    );
    dadoRail.position.set(0, 0.955, -2.455);
    diorama.add(dadoRail);

    // Cedar acoustic battens on outer wall edges (clear of boards & plaques)
    const slatGeo = new THREE.BoxGeometry(0.05, 2.15, 0.045);
    for (let i = 0; i < 6; i++) {
      const leftSlat = new THREE.Mesh(slatGeo, cedarMat);
      leftSlat.position.set(-4.35 + i * 0.13, 2.06, -2.45);
      leftSlat.castShadow = true;
      diorama.add(leftSlat);

      const rightSlat = new THREE.Mesh(slatGeo, cedarMat);
      rightSlat.position.set(3.7 + i * 0.13, 2.06, -2.45);
      rightSlat.castShadow = true;
      diorama.add(rightSlat);
    }

    // Overhead timber beam & 3 warm brass-and-linen studio pendants
    for (const px of [-4.48, 4.48]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.24, 0.16), walnutMat);
      post.position.set(px, 1.62, -2.44);
      post.castShadow = true;
      diorama.add(post);
    }
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(9.18, 0.14, 0.18), walnutMat);
    topBeam.position.set(0, 3.22, -2.44);
    topBeam.castShadow = true;
    diorama.add(topBeam);

    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#ECE2CE',
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#F5CE86',
      emissive: '#E8A848',
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    for (const lx of [-2.6, 0, 2.52]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.76, 8), brassMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(lx, 3.16, -2.06);
      diorama.add(arm);

      const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), brassMat);
      drop.position.set(lx, 3.04, -1.68);
      diorama.add(drop);

      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.13, 20, 1, true),
        shadeMat
      );
      shade.position.set(lx, 2.9, -1.68);
      diorama.add(shade);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.04, 14), brassMat);
      cap.position.set(lx, 2.97, -1.68);
      diorama.add(cap);

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), bulbMat);
      bulb.position.set(lx, 2.86, -1.68);
      diorama.add(bulb);
    }

    // 3. Center Rear Wall Brand Plaque with User's Golden Logo
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(0, 2.38, -2.45);
    diorama.add(plaqueGroup);

    const plaqueFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.74, 0.72, 0.055),
      darkWalnutMat
    );
    plaqueFrame.castShadow = true;
    plaqueGroup.add(plaqueFrame);

    const plaqueBrass = new THREE.Mesh(
      new THREE.BoxGeometry(1.64, 0.63, 0.062),
      brassMat
    );
    plaqueGroup.add(plaqueBrass);

    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.56, 0.57),
      new THREE.MeshStandardMaterial({
        map: brandPlaqueTex,
        roughness: 0.68,
        metalness: 0.05,
      })
    );
    plaqueFace.position.z = 0.034;
    plaqueGroup.add(plaqueFace);

    // ─── Raycast Interactive Zones Registry ───
    const hitTargets: THREE.Object3D[] = [];
    const registerHitBox = (
      zoneId: LabFocus,
      size: [number, number, number],
      pos: [number, number, number]
    ) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(...size),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      box.position.set(...pos);
      box.userData.zoneId = zoneId;
      diorama.add(box);
      hitTargets.push(box);
    };

    // ═════════════════════════════════════════════════════════════
    // ZONE 1: CENTER — CARDIAC DIGITAL TWIN VITRINE (x = 0, z = 0.08)
    // ═════════════════════════════════════════════════════════════
    const cardiacZone = new THREE.Group();
    cardiacZone.position.set(0, 0, 0.08);
    diorama.add(cardiacZone);
    registerHitBox('cardiac', [2.35, 2.5, 2.35], [0, 1.25, 0.08]);

    // Turned walnut & brass pedestal
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.24, 0.16, 42),
      darkWalnutMat
    );
    pedBase.position.y = 0.08;
    pedBase.castShadow = true;
    pedBase.receiveShadow = true;
    cardiacZone.add(pedBase);

    const pedMid = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 1.09, 0.34, 42),
      walnutMat
    );
    pedMid.position.y = 0.33;
    pedMid.castShadow = true;
    pedMid.receiveShadow = true;
    cardiacZone.add(pedMid);

    const pedBrassRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.04, 0.022, 14, 48),
      brassMat
    );
    pedBrassRing.rotation.x = Math.PI / 2;
    pedBrassRing.position.y = 0.51;
    cardiacZone.add(pedBrassRing);

    const pedDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.98, 1.0, 0.04, 36),
      darkSlateMat
    );
    pedDeck.position.y = 0.52;
    cardiacZone.add(pedDeck);

    // Subtle botanical-teal optical ring on pedestal deck
    const opticRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.015, 12, 48),
      new THREE.MeshStandardMaterial({
        color: '#2D9A8F',
        emissive: '#1E7A70',
        emissiveIntensity: 0.48,
        roughness: 0.3,
      })
    );
    opticRing.rotation.x = Math.PI / 2;
    opticRing.position.y = 0.545;
    cardiacZone.add(opticRing);

    // Archival Glass Vitrine Cylinder + Turned Walnut & Brass Crown
    const vitrineAssembly = new THREE.Group();
    cardiacZone.add(vitrineAssembly);

    const glassWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 0.96, 1.66, 44, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: '#EEF6F1',
        transparent: true,
        opacity: 0.14,
        roughness: 0.07,
        metalness: 0.04,
        depthWrite: false,
      })
    );
    glassWall.position.y = 1.37;
    vitrineAssembly.add(glassWall);

    const topBrassRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.965, 0.022, 14, 48),
      brassMat
    );
    topBrassRing.rotation.x = Math.PI / 2;
    topBrassRing.position.y = 2.2;
    vitrineAssembly.add(topBrassRing);

    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.98, 0.05, 42),
      walnutMat
    );
    topCap.position.y = 2.23;
    topCap.castShadow = true;
    vitrineAssembly.add(topCap);

    // Sculpted Multi-Chamber Anatomical Heart with GLSL Depolarization Wave
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0, 1.4, 0);
    cardiacZone.add(heartGroup);

    const heartUniforms = {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color('#A83D32') },
      uWaveColor: { value: new THREE.Color('#E8B95D') },
      uRimColor: { value: new THREE.Color('#D97B59') },
    };

    const heartMat = new THREE.ShaderMaterial({
      uniforms: heartUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          vNormal = normalize(normalMatrix * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uBaseColor;
        uniform vec3 uWaveColor;
        uniform vec3 uRimColor;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        varying vec3 vLocalPos;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(vec3(0.55, 0.85, 0.65));
          float diff = max(dot(N, L), 0.0) * 0.72 + 0.28;
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

          float wavePos = fract(uTime * 0.85) * 1.15 - 0.52;
          float dist = abs(vLocalPos.y - wavePos);
          float band = exp(-dist * dist * 46.0);

          vec3 col = uBaseColor * diff + uRimColor * fresnel * 0.35 + uWaveColor * band * 0.75;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    // Left & right ventricles + atria
    const lv = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 24), heartMat);
    lv.scale.set(0.88, 1.24, 0.85);
    lv.position.set(0.06, -0.05, 0.02);
    lv.rotation.z = 0.24;
    heartGroup.add(lv);

    const rv = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 20), heartMat);
    rv.scale.set(0.92, 1.08, 0.86);
    rv.position.set(-0.12, -0.02, 0.07);
    rv.rotation.z = -0.18;
    heartGroup.add(rv);

    const la = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), heartMat);
    la.position.set(0.16, 0.19, -0.04);
    heartGroup.add(la);

    const ra = new THREE.Mesh(new THREE.SphereGeometry(0.155, 20, 16), heartMat);
    ra.position.set(-0.16, 0.18, 0.02);
    heartGroup.add(ra);

    // Brushed-gold Aortic Arch + 3 superior branches
    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.03, 0.16, 0.02),
      new THREE.Vector3(0.0, 0.44, 0.02),
      new THREE.Vector3(0.12, 0.49, -0.06),
      new THREE.Vector3(0.18, 0.34, -0.14),
      new THREE.Vector3(0.13, -0.14, -0.16),
    ]);
    const aorta = new THREE.Mesh(
      new THREE.TubeGeometry(aortaCurve, 28, 0.055, 14, false),
      brassMat
    );
    heartGroup.add(aorta);

    const branchXs = [-0.01, 0.055, 0.115];
    for (const bx of branchXs) {
      const branch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.019, 0.14, 10),
        brassMat
      );
      branch.position.set(bx, 0.53, -0.02);
      heartGroup.add(branch);
    }

    // Slate-teal Pulmonary Trunk
    const pulmMat = new THREE.MeshStandardMaterial({
      color: '#3A7478',
      roughness: 0.42,
      metalness: 0.18,
    });
    const pulmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 0.12, 0.11),
      new THREE.Vector3(-0.05, 0.31, 0.11),
      new THREE.Vector3(0.07, 0.34, 0.04),
    ]);
    const pulm = new THREE.Mesh(
      new THREE.TubeGeometry(pulmCurve, 18, 0.044, 12, false),
      pulmMat
    );
    heartGroup.add(pulm);

    // Subtle brass wireframe cage (expands with Cutaway slider)
    const heartCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.46, 1),
      new THREE.MeshBasicMaterial({
        color: '#C79647',
        wireframe: true,
        transparent: true,
        opacity: 0.24,
      })
    );
    heartGroup.add(heartCage);

    // 3D Circular ECG Ribbon + Golden Pulse Bead
    const ecgPoints: THREE.Vector3[] = [];
    const ecgSegs = 128;
    for (let i = 0; i <= ecgSegs; i++) {
      const t = i / ecgSegs;
      const angle = t * Math.PI * 2;
      const r = 0.72;
      const y = ecgWaveValue((t * 2) % 1) * 0.22 - 0.08;
      ecgPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const ecgCurve = new THREE.CatmullRomCurve3(ecgPoints, true);
    const ecgRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(ecgCurve, 120, 0.011, 8, true),
      new THREE.MeshStandardMaterial({
        color: '#2D9A8F',
        emissive: '#1D746B',
        emissiveIntensity: 0.45,
        roughness: 0.3,
      })
    );
    ecgRibbon.position.y = 1.38;
    cardiacZone.add(ecgRibbon);

    const pulseBead = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 14, 12),
      new THREE.MeshStandardMaterial({
        color: '#E8B85C',
        emissive: '#D4983A',
        emissiveIntensity: 0.65,
        roughness: 0.25,
      })
    );
    cardiacZone.add(pulseBead);

    // ═════════════════════════════════════════════════════════════
    // ZONE 2: LEFT — WALNUT STUDY DESK + STUDIO SWIVEL ARMCHAIR
    // ═════════════════════════════════════════════════════════════
    const consoleZone = new THREE.Group();
    consoleZone.position.set(-2.62, 0, -0.35);
    diorama.add(consoleZone);
    registerHitBox('console', [2.5, 2.0, 2.4], [-2.62, 1.0, 0.05]);

    // Walnut desktop (top at y = 0.76)
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.28, 0.07, 1.18),
      walnutMat
    );
    deskTop.position.set(0, 0.725, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    consoleZone.add(deskTop);

    const deskBrassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.29, 0.018, 0.016),
      brassMat
    );
    deskBrassTrim.position.set(0, 0.725, 0.592);
    consoleZone.add(deskBrassTrim);

    // Matte-iron tapered legs with brass foot ferrules
    for (const lx of [-1.04, 1.04]) {
      for (const lz of [-0.5, 0.5]) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.02, 0.69, 10),
          castIronMat
        );
        leg.position.set(lx, 0.345, lz);
        leg.castShadow = true;
        consoleZone.add(leg);

        const ferrule = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.02, 0.05, 10),
          brassMat
        );
        ferrule.position.set(lx, 0.025, lz);
        consoleZone.add(ferrule);
      }
      // Side stretcher bar
      const stretcher = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.028, 1.0),
        castIronMat
      );
      stretcher.position.set(lx, 0.14, 0);
      consoleZone.add(stretcher);
    }

    // Left under-desk 3-drawer walnut cabinet with brass pulls
    const drawerCab = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.56, 0.94),
      darkWalnutMat
    );
    drawerCab.position.set(-0.74, 0.41, -0.02);
    drawerCab.castShadow = true;
    drawerCab.receiveShadow = true;
    consoleZone.add(drawerCab);

    for (let d = 0; d < 3; d++) {
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.016, 0.024), brassMat);
      pull.position.set(-0.74, 0.23 + d * 0.175, 0.462);
      consoleZone.add(pull);
    }

    // Forest-moss leather desk blotter pad
    const deskPad = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.008, 0.52),
      mossFabricMat
    );
    deskPad.position.set(0.06, 0.764, 0.22);
    deskPad.receiveShadow = true;
    consoleZone.add(deskPad);

    // Dual Live-Animated Research Monitors
    const ecgCanvas = createEcgCanvas(maxAniso);
    const pytorchCanvas = createPyTorchCanvas(maxAniso);

    // Shared dual-arm monitor stand
    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.024, 0.22),
      castIronMat
    );
    standBase.position.set(0.04, 0.772, -0.34);
    consoleZone.add(standBase);

    const standPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.42, 12),
      castIronMat
    );
    standPost.position.set(0.04, 0.98, -0.38);
    consoleZone.add(standPost);

    const buildMonitor = (
      texture: THREE.CanvasTexture,
      x: number,
      z: number,
      rotY: number
    ) => {
      const mGroup = new THREE.Group();
      mGroup.position.set(x, 1.18, z);
      mGroup.rotation.y = rotY;

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.55, 0.036),
        darkSlateMat
      );
      bezel.castShadow = true;
      mGroup.add(bezel);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.935, 0.565, 0.02),
        brassMat
      );
      trim.position.z = -0.012;
      mGroup.add(trim);

      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.86, 0.495),
        new THREE.MeshBasicMaterial({ map: texture })
      );
      screen.position.z = 0.02;
      mGroup.add(screen);

      consoleZone.add(mGroup);
    };

    buildMonitor(ecgCanvas.texture, -0.45, -0.26, 0.14);
    buildMonitor(pytorchCanvas.texture, 0.53, -0.24, -0.16);

    // Mechanical Keyboard (walnut frame + ivory keycaps) & Mouse
    const kbFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.024, 0.17),
      walnutMat
    );
    kbFrame.position.set(-0.02, 0.78, 0.25);
    kbFrame.castShadow = true;
    consoleZone.add(kbFrame);

    const keybed = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.012, 0.135),
      new THREE.MeshStandardMaterial({ color: '#EAE1CE', roughness: 0.6 })
    );
    keybed.position.set(-0.02, 0.794, 0.248);
    consoleZone.add(keybed);

    const mouse = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.035, 6, 10),
      darkSlateMat
    );
    mouse.rotation.x = Math.PI / 2;
    mouse.scale.set(1.0, 1.0, 0.58);
    mouse.position.set(0.38, 0.78, 0.26);
    consoleZone.add(mouse);

    // Iconic Miyazaki Brass Banker's Lamp with Emerald-Green Glass Shade (left rear desk)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-0.88, 0.76, -0.22);
    consoleZone.add(lampGroup);

    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.105, 0.032, 18),
      brassMat
    );
    lampBase.position.y = 0.016;
    lampBase.castShadow = true;
    lampGroup.add(lampBase);

    const lampStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.015, 0.34, 12),
      brassMat
    );
    lampStem.position.y = 0.185;
    lampStem.castShadow = true;
    lampGroup.add(lampStem);

    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.085, 0.22, 16, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: '#1E6E4E',
        emissive: '#144F37',
        emissiveIntensity: 0.42,
        roughness: 0.22,
        metalness: 0.1,
        side: THREE.DoubleSide,
      })
    );
    lampShade.rotation.z = Math.PI / 2;
    lampShade.rotation.y = 0.45;
    lampShade.position.set(0.04, 0.36, 0.04);
    lampShade.castShadow = true;
    lampGroup.add(lampShade);

    // Ceramic Matcha Mug + Open Stitched Sketchbook + Compact Edge-AI Compute Module
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.04, 0.095, 16),
      new THREE.MeshStandardMaterial({ color: '#E8DFCC', roughness: 0.45 })
    );
    mug.position.set(-0.74, 0.808, 0.28);
    mug.castShadow = true;
    consoleZone.add(mug);

    const matcha = new THREE.Mesh(
      new THREE.CircleGeometry(0.04, 14),
      new THREE.MeshStandardMaterial({ color: '#5A7F4B', roughness: 0.35 })
    );
    matcha.rotation.x = -Math.PI / 2;
    matcha.position.set(-0.74, 0.848, 0.28);
    consoleZone.add(matcha);

    const sketchbook = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.018, 0.2),
      new THREE.MeshStandardMaterial({ color: '#F3EAD7', roughness: 0.85 })
    );
    sketchbook.position.set(-0.46, 0.77, 0.24);
    sketchbook.rotation.y = 0.18;
    consoleZone.add(sketchbook);

    const edgeBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.24),
      darkSlateMat
    );
    edgeBox.position.set(0.84, 0.82, 0.16);
    edgeBox.castShadow = true;
    consoleZone.add(edgeBox);

    const edgeLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.012, 0.012),
      new THREE.MeshStandardMaterial({
        color: '#5EEAD4',
        emissive: '#2D9A8F',
        emissiveIntensity: 0.65,
      })
    );
    edgeLed.position.set(0.84, 0.815, 0.282);
    consoleZone.add(edgeLed);

    // ★ STUDIO SWIVEL ARMCHAIR IN FRONT OF THE DESK ★
    const studioChair = createStudioArmchair(
      walnutMat,
      brassMat,
      castIronMat,
      mossFabricMat
    );
    studioChair.position.set(-0.04, 0, 1.04);
    studioChair.rotation.y = Math.PI - 0.26;
    consoleZone.add(studioChair);

    // ═════════════════════════════════════════════════════════════
    // ZONE 3: RIGHT — REBUILT MR CPR MEDICAL TRAINING BAY (ZERO CLIPPING)
    // ═════════════════════════════════════════════════════════════
    const spatialZone = new THREE.Group();
    spatialZone.position.set(2.52, 0, -0.18);
    diorama.add(spatialZone);
    registerHitBox('spatial', [2.5, 2.35, 2.45], [2.52, 1.15, -0.15]);

    // 1. Crafted Oak & Walnut Medical Training Workbench (top at y = 0.74)
    const benchTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.16, 0.07, 1.42),
      honeyOakMat
    );
    benchTop.position.set(0, 0.705, 0);
    benchTop.castShadow = true;
    benchTop.receiveShadow = true;
    spatialZone.add(benchTop);

    // Walnut perimeter apron & brass accent trim
    const benchApron = new THREE.Mesh(
      new THREE.BoxGeometry(2.04, 0.09, 1.3),
      walnutMat
    );
    benchApron.position.set(0, 0.63, 0);
    benchApron.castShadow = true;
    spatialZone.add(benchApron);

    const benchBrassFront = new THREE.Mesh(
      new THREE.BoxGeometry(2.17, 0.016, 0.016),
      brassMat
    );
    benchBrassFront.position.set(0, 0.705, 0.712);
    spatialZone.add(benchBrassFront);

    // 4 Sturdy Tapered Walnut Legs + Brass Foot Ferrules
    for (const bx of [-0.96, 0.96]) {
      for (const bz of [-0.59, 0.59]) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.025, 0.68, 12),
          walnutMat
        );
        leg.position.set(bx, 0.34, bz);
        leg.castShadow = true;
        spatialZone.add(leg);

        const foot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.027, 0.025, 0.055, 12),
          brassMat
        );
        foot.position.set(bx, 0.028, bz);
        spatialZone.add(foot);
      }
    }

    // Slatted Lower Equipment Shelf (y = 0.21)
    for (let s = 0; s < 5; s++) {
      const slat = new THREE.Mesh(
        new THREE.BoxGeometry(1.92, 0.022, 0.16),
        cedarMat
      );
      slat.position.set(0, 0.21, -0.44 + s * 0.22);
      slat.receiveShadow = true;
      spatialZone.add(slat);
    }

    // AED / Medical First-Aid Training Case resting on lower shelf
    const aedCase = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.16, 0.34),
      leatherTanMat
    );
    aedCase.position.set(-0.46, 0.305, 0.05);
    aedCase.rotation.y = 0.12;
    aedCase.castShadow = true;
    spatialZone.add(aedCase);

    const aedCrossH = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.008, 0.032),
      new THREE.MeshStandardMaterial({ color: '#F5EFE2', roughness: 0.7 })
    );
    aedCrossH.position.set(-0.46, 0.388, 0.05);
    aedCrossH.rotation.y = 0.12;
    spatialZone.add(aedCrossH);

    const aedCrossV = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.008, 0.11),
      new THREE.MeshStandardMaterial({ color: '#F5EFE2', roughness: 0.7 })
    );
    aedCrossV.position.set(-0.46, 0.388, 0.05);
    aedCrossV.rotation.y = 0.12;
    spatialZone.add(aedCrossV);

    // Dark-sage Clinical Training Mat on right half of workbench top (y = 0.746)
    const clinicalMat = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.012, 1.12),
      new THREE.MeshStandardMaterial({ color: '#2D473D', roughness: 0.86 })
    );
    clinicalMat.position.set(0.38, 0.746, 0.02);
    clinicalMat.receiveShadow = true;
    spatialZone.add(clinicalMat);

    // 2. Sculpted Anatomical CPR Training Torso Manikin on the Clinical Mat
    const cprManikin = createCprManikin(brassMat, darkSlateMat);
    cprManikin.group.position.set(0.32, 0.752, 0.08);
    cprManikin.group.rotation.y = -0.14;
    spatialZone.add(cprManikin.group);

    // 3. Sleek Contoured Meta Quest 3 MR Headset on Walnut Display Stand
    const quest3 = createQuest3Assembly(walnutMat, brassMat, darkSlateMat);
    quest3.standGroup.position.set(-0.58, 0.74, 0.08);
    quest3.standGroup.rotation.y = 0.32;
    spatialZone.add(quest3.standGroup);

    // 4. Crafted Wooden Lab Stool beside the front-right of workbench
    const labStool = createWoodenLabStool(
      walnutMat,
      honeyOakMat,
      brassMat,
      leatherTanMat
    );
    labStool.position.set(0.62, 0, 1.06);
    spatialZone.add(labStool);

    // 5. Wall-Mounted Live MR CPR Coaching Telemetry Board (cleanly inside rear wall bounds)
    const cprBoardCanvas = createCprBoardCanvas(maxAniso);
    const cprBoardGroup = new THREE.Group();
    cprBoardGroup.position.set(2.52, 1.72, -2.44);
    diorama.add(cprBoardGroup);

    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 1.16, 0.055),
      darkWalnutMat
    );
    boardFrame.castShadow = true;
    cprBoardGroup.add(boardFrame);

    const boardBrass = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 1.08, 0.062),
      brassMat
    );
    cprBoardGroup.add(boardBrass);

    const boardScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.78, 1.0),
      new THREE.MeshBasicMaterial({ map: cprBoardCanvas.texture })
    );
    boardScreen.position.z = 0.034;
    cprBoardGroup.add(boardScreen);

    // ─── Botanical Studio Planters (3 Potted Ferns) ───
    const planters: THREE.Group[] = [];
    const planterConfigs: Array<[number, number, number, number]> = [
      [-4.06, 0, -1.86, 1.15],
      [-1.42, 0, -1.94, 0.82],
      [4.08, 0, -1.86, 1.12],
    ];
    for (const [px, py, pz, s] of planterConfigs) {
      const p = createAtelierPlanter(s);
      p.position.set(px, py, pz);
      diorama.add(p);
      planters.push(p);
    }

    // ─── Delicate Sunlit Dust Motes ───
    const moteCount = isSoftwareGl ? 32 : 68;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 8.2;
      motePositions[i * 3 + 1] = 0.45 + Math.random() * 2.55;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.4;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#E5BD73',
      size: 0.026,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const dustMotes = new THREE.Points(moteGeo, moteMat);
    diorama.add(dustMotes);

    // ─── Pointer Picking (Hover + Click-to-Focus) ───
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const getHitZone = (clientX: number, clientY: number): LabFocus | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.zoneId as LabFocus) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHitZone(e.clientX, e.clientY);
      setHoveredZone(hit);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const hit = getHitZone(e.clientX, e.clientY);
      if (hit) {
        onFocusChange(hit);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ─── Responsive ResizeObserver ───
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // ─── Main Animation Loop (Direct Render + Software-GL Fence Sync) ───
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const hasFence = isSoftwareGl && typeof gl.fenceSync === 'function';
    let rafId = 0;
    let simTime = 0;
    let lastFrameMs = performance.now();
    let lastCanvasUpdateMs = 0;
    let disposed = false;

    const afterDraw = (nextTick: () => void) => {
      if (!hasFence) {
        rafId = requestAnimationFrame(nextTick);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        if (!sync || gl.clientWaitSync(sync, 0, 0) !== gl.TIMEOUT_EXPIRED) {
          if (sync) gl.deleteSync(sync);
          rafId = requestAnimationFrame(nextTick);
        } else {
          setTimeout(poll, 4);
        }
      };
      setTimeout(poll, 0);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastFrameMs) / 1000);
      lastFrameMs = now;

      if (!pausedRef.current) {
        simTime += dt;
      }

      // 1. Eased Camera Transition
      if (camAnimActive) {
        const elapsed = (now - camAnimStart) / 900;
        if (elapsed >= 1) {
          camera.position.copy(camToPos);
          controls.target.copy(camToTarget);
          camAnimActive = false;
        } else {
          const ease = 1 - Math.pow(1 - elapsed, 3);
          camera.position.lerpVectors(camFromPos, camToPos, ease);
          controls.target.lerpVectors(camFromTarget, camToTarget, ease);
        }
      }
      controls.update();

      const explode = explodeRef.current;

      // 2. Heartbeat & Cutaway Motion
      heartUniforms.uTime.value = simTime;
      const beatPhase = (simTime * 1.2) % 1;
      const systole = Math.exp(-Math.pow((beatPhase - 0.14) / 0.075, 2));
      const heartScale = 1 + systole * 0.048;
      heartGroup.scale.setScalar(heartScale);
      heartGroup.rotation.y = Math.sin(simTime * 0.35) * 0.28;
      heartCage.scale.setScalar(1 + explode * 0.45);
      heartCage.rotation.y = -simTime * 0.22;
      vitrineAssembly.position.y = explode * 0.58;

      // ECG bead follows live loop
      const beadPos = ecgCurve.getPointAt((simTime * 0.28) % 1);
      pulseBead.position.set(beadPos.x, beadPos.y + 1.38, beadPos.z);

      // 3. Live CPR Manikin Compression Cycle (110 BPM) & Quest 3 Explode Lift
      const cprPhase = Math.pow(
        0.5 + 0.5 * Math.sin(simTime * (110 / 60) * Math.PI * 2),
        2.2
      );
      cprManikin.compressionPad.position.y =
        cprManikin.basePadY - cprPhase * 0.018 + explode * 0.16;
      const ledMat = cprManikin.sensorLed.material as THREE.MeshStandardMaterial;
      ledMat.emissiveIntensity = 0.35 + cprPhase * 0.65;

      quest3.headsetGroup.position.y =
        quest3.baseHeadsetY + explode * 0.24 + Math.sin(simTime * 1.3) * (explode * 0.02);

      // 4. Subtle Botanical Sway & Dust Drift
      for (let i = 0; i < planters.length; i++) {
        planters[i].rotation.z = Math.sin(simTime * 0.75 + i * 1.9) * 0.016;
      }
      dustMotes.rotation.y = simTime * 0.018;

      // 5. Throttled Live Screen Canvas Updates (~12 fps)
      if (!pausedRef.current && now - lastCanvasUpdateMs > 85) {
        lastCanvasUpdateMs = now;
        ecgCanvas.update(simTime);
        pytorchCanvas.update(simTime);
        cprBoardCanvas.update(simTime);
      }

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelCamAnim);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            if ('map' in m && m.map instanceof THREE.Texture) m.map.dispose();
            m.dispose();
          }
        }
      });

      oakParquetTex.dispose();
      plasterTex.dispose();
      brandPlaqueTex.dispose();
      ecgCanvas.texture.dispose();
      pytorchCanvas.texture.dispose();
      cprBoardCanvas.texture.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [onFocusChange]);

  const activePreset = CAMERA_PRESETS[focus];

  return (
    <div className="relative w-full h-full min-h-[450px] sm:min-h-[520px] lg:min-h-[570px] rounded-2xl overflow-hidden border border-[#3F5E4D]/22 bg-[#E4DCCB]">
      {/* WebGL Viewport */}
      <div ref={mountRef} className="w-full h-full min-h-[450px] sm:min-h-[520px] lg:min-h-[570px]" />

      {/* Subtle Floating Hover Badge */}
      {hoveredZone && (
        <div className="pointer-events-none absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg bg-[#FAF6EE]/95 border border-[#3F5E4D]/25 text-xs font-medium text-[#1D2B24] shadow-sm">
          {CAMERA_PRESETS[hoveredZone].label[locale]}
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col gap-2">
        <div
          className="rounded-xl border border-[#3F5E4D]/24 shadow-md transition-all"
          style={{ backgroundColor: 'rgba(250, 246, 238, 0.96)' }}
        >
          {/* Compact Top Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            {/* Zone Focus Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {FOCUS_ORDER.map((zone) => {
                const active = focus === zone;
                const Icon =
                  zone === 'cardiac'
                    ? Activity
                    : zone === 'console'
                      ? Cpu
                      : zone === 'spatial'
                        ? Glasses
                        : Layers;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => onFocusChange(zone)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2D5242] text-[#FAF6EE]'
                        : 'text-[#3F5349] hover:bg-[#3F5E4D]/12'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{CAMERA_PRESETS[zone].label[locale]}</span>
                  </button>
                );
              })}
            </div>

            {/* Playback, Explode & Collapse Controls */}
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-2 text-[11px] font-mono text-[#3F5349] whitespace-nowrap">
                <Layers className="w-3.5 h-3.5 text-[#A65B32]" aria-hidden="true" />
                <span>{locale === 'zh' ? '剖視' : 'Cutaway'}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explodeRatio}
                  onChange={(e) => setExplodeRatio(parseFloat(e.target.value))}
                  aria-label={locale === 'zh' ? '模型展開比例' : 'Cutaway ratio'}
                  className="w-16 sm:w-20 accent-[#2D5242] cursor-pointer"
                />
              </label>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Play' : 'Pause'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#3F5E4D]/25 text-[#1D2B24] hover:bg-[#3F5E4D]/10 transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setExplodeRatio(0);
                  onFocusChange('overview');
                }}
                aria-label={locale === 'zh' ? '重設視角' : 'Reset camera'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#3F5E4D]/25 text-[#1D2B24] hover:bg-[#3F5E4D]/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setHudExpanded((v) => !v)}
                aria-label={hudExpanded ? 'Collapse caption' : 'Expand caption'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#3F5E4D]/25 text-[#1D2B24] hover:bg-[#3F5E4D]/10 transition-colors cursor-pointer"
              >
                {hudExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Caption Row */}
          {hudExpanded && (
            <div className="px-3 pb-2.5 pt-1 border-t border-[#3F5E4D]/14 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] leading-snug text-[#4E6358]">
                {activePreset.caption[locale]}
              </p>
              <span className="text-[10px] font-mono text-[#6B7E74]">
                {locale === 'zh'
                  ? '拖曳旋轉 · 滾輪縮放 · 點擊區域對焦'
                  : 'Drag to orbit · Scroll to zoom · Click zone'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
