import * as THREE from 'three';

function createSeededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface ProceduralTexturePack {
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  clayMap: THREE.CanvasTexture;
  clayBump: THREE.CanvasTexture;
  rattanMap: THREE.CanvasTexture;
  rattanBump: THREE.CanvasTexture;
  fishFleshMap: THREE.CanvasTexture;
  fishFleshBump: THREE.CanvasTexture;
  shadowDisc: THREE.CanvasTexture;
  riverBump: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  steamPuff: THREE.CanvasTexture;
  makeJarLabel: (saltLabel: string, isMine: boolean, statusTag?: string) => THREE.CanvasTexture;
  makeSmallTag: (mainText: string, subText?: string, accent?: boolean) => THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeatX > 1 || repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatX > 1 || repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.repeat.set(repeatX, repeatY);
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function buildWoodTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const btx = cBump.getContext('2d')!;

  ctx.fillStyle = '#4B2F20';
  ctx.fillRect(0, 0, size, size);
  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(101);
  const plankCount = 4;
  const plankH = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const shade = 0.88 + rand() * 0.24;
    ctx.fillStyle = `rgb(${Math.round(82 * shade)}, ${Math.round(52 * shade)}, ${Math.round(36 * shade)})`;
    ctx.fillRect(0, y0, size, plankH - 3);

    // Organic wood grain lines
    for (let i = 0; i < 65; i++) {
      const gy = y0 + rand() * (plankH - 4);
      const alpha = 0.08 + rand() * 0.16;
      const dark = rand() > 0.35;
      ctx.strokeStyle = dark ? `rgba(34,18,10,${alpha})` : `rgba(128,84,52,${alpha * 0.7})`;
      ctx.lineWidth = 1 + rand() * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= size; x += 32) {
        const wave = Math.sin(x * 0.015 + p * 2.3 + i * 0.4) * (2 + rand() * 2.5);
        ctx.lineTo(x, gy + wave);
      }
      ctx.stroke();

      btx.strokeStyle = dark ? `rgba(90,90,90,${alpha * 1.6})` : `rgba(170,170,170,${alpha * 1.2})`;
      btx.lineWidth = 1.2;
      btx.beginPath();
      btx.moveTo(0, gy);
      btx.lineTo(size, gy + Math.sin(p + i) * 3);
      btx.stroke();
    }

    // Plank seam
    ctx.fillStyle = '#24140D';
    ctx.fillRect(0, y0 + plankH - 3, size, 3);
    btx.fillStyle = '#252525';
    btx.fillRect(0, y0 + plankH - 3, size, 3);
  }

  return {
    map: finalizeTexture(cMap, true, 2, 2),
    bump: finalizeTexture(cBump, false, 2, 2),
  };
}

function buildClayTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const btx = cBump.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#B9603B');
  grad.addColorStop(0.55, '#A8512F');
  grad.addColorStop(1, '#7D3920');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(202);

  // Subtle horizontal wheel-thrown rings
  for (let y = 0; y < size; y += 3) {
    const a = 0.04 + rand() * 0.08;
    const darker = rand() > 0.5;
    ctx.fillStyle = darker ? `rgba(50,20,10,${a})` : `rgba(220,150,110,${a * 0.55})`;
    ctx.fillRect(0, y, size, 2);
    btx.fillStyle = darker ? `rgba(105,105,105,${a * 2.5})` : `rgba(155,155,155,${a * 2.5})`;
    btx.fillRect(0, y, size, 2);
  }

  // Earthy mineral speckles
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.4;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(65,28,15,0.22)' : 'rgba(235,190,150,0.16)';
    ctx.fillRect(x, y, r, r);
    btx.fillStyle = rand() > 0.5 ? 'rgba(60,60,60,0.35)' : 'rgba(200,200,200,0.35)';
    btx.fillRect(x, y, r, r);
  }

  return {
    map: finalizeTexture(cMap, true, 1, 1),
    bump: finalizeTexture(cBump, false, 1, 1),
  };
}

/**
 * Plain woven rattan mat texture — deliberately zero ethnic motifs or symbols.
 */
function buildRattanTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const btx = cBump.getContext('2d')!;

  ctx.fillStyle = '#9C7346';
  ctx.fillRect(0, 0, size, size);
  btx.fillStyle = '#505050';
  btx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const horiz = ((x / cell) + (y / cell)) % 2 === 0;
      if (horiz) {
        const g = ctx.createLinearGradient(x, y, x, y + cell);
        g.addColorStop(0, '#8A6238');
        g.addColorStop(0.5, '#C89B62');
        g.addColorStop(1, '#7A542F');
        ctx.fillStyle = g;
        ctx.fillRect(x + 1, y + 2, cell - 2, cell - 4);

        btx.fillStyle = '#C8C8C8';
        btx.fillRect(x + 1, y + 2, cell - 2, cell - 4);
      } else {
        const g = ctx.createLinearGradient(x, y, x + cell, y);
        g.addColorStop(0, '#845D35');
        g.addColorStop(0.5, '#BD8F58');
        g.addColorStop(1, '#744F2B');
        ctx.fillStyle = g;
        ctx.fillRect(x + 2, y + 1, cell - 4, cell - 2);

        btx.fillStyle = '#E0E0E0';
        btx.fillRect(x + 2, y + 1, cell - 4, cell - 2);
      }
    }
  }

  return {
    map: finalizeTexture(cMap, true, 3, 2),
    bump: finalizeTexture(cBump, false, 3, 2),
  };
}

function buildFishFleshTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 256;
  const cMap = document.createElement('canvas');
  cMap.width = size;
  cMap.height = size;
  const ctx = cMap.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const btx = cBump.getContext('2d')!;

  // Pale pink moist patin flesh
  const grad = ctx.createRadialGradient(size * 0.5, size * 0.5, 16, size * 0.5, size * 0.5, size * 0.65);
  grad.addColorStop(0, '#F4C6BE');
  grad.addColorStop(0.7, '#E8A59B');
  grad.addColorStop(1, '#D58C83');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, size, size);

  // Subtle concentric muscle myomere striations
  ctx.strokeStyle = 'rgba(255, 236, 230, 0.48)';
  btx.strokeStyle = 'rgba(185, 185, 185, 0.45)';
  for (let r = 24; r < size * 0.85; r += 16) {
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.52, r, 0, Math.PI * 2);
    ctx.stroke();

    btx.lineWidth = 2;
    btx.beginPath();
    btx.arc(size * 0.5, size * 0.52, r, 0, Math.PI * 2);
    btx.stroke();
  }

  return {
    map: finalizeTexture(cMap, true, 1, 1),
    bump: finalizeTexture(cBump, false, 1, 1),
  };
}

function buildShadowDisc(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(12, 6, 3, 0.65)');
  grad.addColorStop(0.55, 'rgba(12, 6, 3, 0.28)');
  grad.addColorStop(1, 'rgba(12, 6, 3, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(c, true, 1, 1);
}

function buildRiverBump(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  const rand = createSeededRandom(505);
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 24 + rand() * 56;
    const h = 2 + rand() * 5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(175,175,175,0.22)' : 'rgba(85,85,85,0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(c, false, 6, 4);
}

function buildClockFace(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#FBF3E4';
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#6E4730';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 8, 0, Math.PI * 2);
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 3 === 0 ? cx - 34 : cx - 26;
    const r1 = cx - 16;
    ctx.strokeStyle = '#2A1A12';
    ctx.lineWidth = i % 3 === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * r0, cy + Math.sin(angle) * r0);
    ctx.lineTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
    ctx.stroke();
  }

  ctx.fillStyle = '#2A1A12';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, cy - 64);
  ctx.fillText('6', cx, cy + 64);
  ctx.fillText('3', cx + 64, cy);
  ctx.fillText('9', cx - 64, cy);

  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#A8512F';
  ctx.fillText('24 jam', cx, cy + 30);

  return finalizeTexture(c, true, 1, 1);
}

function buildSteamPuff(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(251, 243, 228, 0.55)');
  grad.addColorStop(0.45, 'rgba(251, 243, 228, 0.22)');
  grad.addColorStop(1, 'rgba(251, 243, 228, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(c, true, 1, 1);
}

export function createProceduralTexturePack(): ProceduralTexturePack {
  const wood = buildWoodTextures();
  const clay = buildClayTextures();
  const rattan = buildRattanTextures();
  const fish = buildFishFleshTextures();
  const shadowDisc = buildShadowDisc();
  const riverBump = buildRiverBump();
  const clockFace = buildClockFace();
  const steamPuff = buildSteamPuff();
  const dynamicLabels: THREE.CanvasTexture[] = [];

  const makeJarLabel = (saltLabel: string, isMine: boolean, statusTag?: string): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 176;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = isMine ? '#FBEBC4' : '#FBF3E4';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = isMine ? '#D9A441' : '#7D5B3E';
    ctx.lineWidth = isMine ? 12 : 6;
    ctx.strokeRect(6, 6, c.width - 12, c.height - 12);

    ctx.fillStyle = '#2A1A12';
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('GARAM', c.width / 2, 46);

    ctx.font = 'bold 68px sans-serif';
    ctx.fillStyle = '#2A1A12';
    ctx.fillText(saltLabel, c.width / 2, 114);

    if (isMine) {
      ctx.fillStyle = '#9D3F1E';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('TOPLESMU', c.width / 2, 152);
    } else if (statusTag) {
      ctx.fillStyle =
        statusTag === 'Busuk' ? '#8A1E32' : statusTag === 'Menyengat' ? '#6E4D08' : '#2A4D30';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(statusTag, c.width / 2, 152);
    }

    const tex = finalizeTexture(c, true, 1, 1);
    dynamicLabels.push(tex);
    return tex;
  };

  const makeSmallTag = (mainText: string, subText?: string, accent = false): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;

    ctx.fillStyle = accent ? '#FBEBC4' : '#FBF3E4';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = accent ? '#D9A441' : '#7D5B3E';
    ctx.lineWidth = accent ? 10 : 6;
    ctx.strokeRect(5, 5, c.width - 10, c.height - 10);

    ctx.fillStyle = '#2A1A12';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = subText ? 'bold 48px sans-serif' : 'bold 58px sans-serif';
    ctx.fillText(mainText, c.width / 2, subText ? 48 : 64);

    if (subText) {
      ctx.fillStyle = '#7D2F13';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(subText, c.width / 2, 96);
    }

    const tex = finalizeTexture(c, true, 1, 1);
    dynamicLabels.push(tex);
    return tex;
  };

  return {
    woodMap: wood.map,
    woodBump: wood.bump,
    clayMap: clay.map,
    clayBump: clay.bump,
    rattanMap: rattan.map,
    rattanBump: rattan.bump,
    fishFleshMap: fish.map,
    fishFleshBump: fish.bump,
    shadowDisc,
    riverBump,
    clockFace,
    steamPuff,
    makeJarLabel,
    makeSmallTag,
    dispose: () => {
      wood.map.dispose();
      wood.bump.dispose();
      clay.map.dispose();
      clay.bump.dispose();
      rattan.map.dispose();
      rattan.bump.dispose();
      fish.map.dispose();
      fish.bump.dispose();
      shadowDisc.dispose();
      riverBump.dispose();
      clockFace.dispose();
      steamPuff.dispose();
      dynamicLabels.forEach((t) => t.dispose());
    },
  };
}
