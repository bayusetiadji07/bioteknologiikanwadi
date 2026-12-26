import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { PotonganPatin, SungaiDuskBackdrop, ToplesKaca } from './WadiProps';
import type { ProceduralTexturePack } from './textures';
import {
  DATA_WADI_RESMI,
  METRIK_GRAFIK_3D,
  SALT_LEVELS,
  TEKS_HARI_8_10,
  type ResearchChartMetric,
  type SaltLevel,
} from '../data/wadiData';
import { formatIdNumber, getResearchDayData } from '../data/wadiRules';

const _dummy = new THREE.Object3D();

function detRand(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Generates deterministic evenly-layered coordinates inside the clear glass cylinder
 * so EXACTLY `count` bacterial capsules (112, 54, 13) remain unobstructed and countable.
 */
function buildCapsulePositions(
  count: number,
  seedOffset: number,
  radius = 0.27,
  heightMin = 0.14,
  heightMax = 0.84,
) {
  const goldenAngle = 2.399963229728653;
  return Array.from({ length: count }, (_, i) => {
    const frac = (i + 0.5) / count;
    const y = heightMin + frac * (heightMax - heightMin);
    const r = radius * (0.38 + 0.62 * Math.sqrt(((i * 0.6180339887 + seedOffset) % 0.85) + 0.15));
    const theta = i * goldenAngle + seedOffset * 4.2;
    return {
      x: Math.cos(theta) * r,
      y,
      z: Math.sin(theta) * r,
      rx: detRand(i + seedOffset * 100) * Math.PI,
      ry: detRand(i + 50 + seedOffset * 100) * Math.PI,
      phase: detRand(i + 99 + seedOffset * 100) * Math.PI * 2,
    };
  });
}

function makeFogNoticeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#FBF3E4';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#7D5B3E';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
  ctx.fillStyle = '#2A1A12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Bakteri dan pH', c.width / 2, 42);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#5C4336';
  ctx.fillText('hanya diukur pada hari ke-7', c.width / 2, 86);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function ResearchJar({
  textures,
  fogNoticeTex,
  salt,
  day,
  position,
  isMine,
  isSelected,
  reducedMotion,
  onSelect,
}: {
  textures: ProceduralTexturePack;
  fogNoticeTex: THREE.CanvasTexture;
  salt: SaltLevel;
  day: number;
  position: [number, number, number];
  isMine: boolean;
  isSelected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const dayState = getResearchDayData(salt, day);
  const capsuleCount = dayState.kind === 'day-7-full' ? dayState.capsules : 0;

  const capsulesRef = useRef<THREE.InstancedMesh>(null);
  const bubblesRef = useRef<THREE.InstancedMesh>(null);

  const seedIdx = salt === '5' ? 1 : salt === '7.5' ? 2 : 3;
  const capsuleData = useMemo(
    () => (capsuleCount > 0 ? buildCapsulePositions(capsuleCount, seedIdx, 0.27, 0.14, 0.84) : []),
    [capsuleCount, seedIdx],
  );

  const statusTag =
    dayState.kind !== 'no-measurement' ? dayState.aromaRasa.status : undefined;

  const labelTex = useMemo(
    () => textures.makeJarLabel(`${salt.replace('.', ',')}%`, isMine, statusTag),
    [textures, salt, isMine, statusTag],
  );

  const innerColor =
    dayState.kind === 'no-measurement'
      ? day === 1
        ? '#E9E2D4'
        : '#C9964B'
      : dayState.kind === 'day-7-full'
        ? '#2B5B53'
        : '#8B7D72';

  const innerOpacity =
    dayState.kind === 'no-measurement'
      ? day === 1
        ? 0.08
        : 0.28
      : dayState.kind === 'day-7-full'
        ? 0.12
        : 0.65;

  useFrame((state) => {
    const t = reducedMotion ? 0 : state.clock.elapsedTime;

    if (capsulesRef.current && capsuleCount > 0) {
      for (let i = 0; i < capsuleCount; i++) {
        const c = capsuleData[i];
        const bob = reducedMotion ? 0 : Math.sin(t * 1.1 + c.phase) * 0.008;
        _dummy.position.set(c.x, c.y + bob, c.z);
        _dummy.rotation.set(c.rx, c.ry + t * 0.18, 0);
        _dummy.scale.setScalar(0.0175);
        _dummy.updateMatrix();
        capsulesRef.current.setMatrixAt(i, _dummy.matrix);
      }
      capsulesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (bubblesRef.current) {
      const showBubbles = day >= 3 && day <= 6;
      bubblesRef.current.visible = showBubbles;
      if (showBubbles) {
        const bCount = 12;
        for (let i = 0; i < bCount; i++) {
          const cycle = (t * 0.32 + i / bCount + seedIdx * 0.2) % 1;
          const angle = i * 2.1 + seedIdx;
          const r = 0.08 + (i % 4) * 0.05;
          _dummy.position.set(Math.cos(angle) * r, 0.16 + cycle * 0.62, Math.sin(angle) * r);
          _dummy.scale.setScalar(0.016 + (i % 3) * 0.005);
          _dummy.updateMatrix();
          bubblesRef.current.setMatrixAt(i, _dummy.matrix);
        }
        bubblesRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  return (
    <group position={position}>
      {/* Selection ring under active inspected jar */}
      {isSelected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.48, 32]} />
          <meshBasicMaterial color="#FBF3E4" side={THREE.DoubleSide} />
        </mesh>
      )}
      <ToplesKaca
        textures={textures}
        height={1.12}
        radius={0.35}
        lidClosed={day >= 2}
        labelTexture={labelTex}
        labelPlacement="table"
        highlighted={isMine}
        innerColor={innerColor}
        innerOpacity={innerOpacity}
        onClick={onSelect}
      >
        {/* Day 1 is salting stage before entering jar -> keep fish outside on front tray */}
        {day === 1 && (
          <group position={[0, 0.03, 0.0]}>
            <mesh position={[0, 0.01, 0]}>
              <cylinderGeometry args={[0.25, 0.25, 0.02, 18]} />
              <meshStandardMaterial color="#8A613C" roughness={0.82} />
            </mesh>
          </group>
        )}

        {/* Days 2..6 fish inside jar (no capsules, no numbers) */}
        {day >= 2 && day <= 6 && (
          <PotonganPatin
            textures={textures}
            position={[0, 0.18, 0]}
            rotation={[0.3, 0.2, 0]}
            scale={0.76}
            coatedSamu
          />
        )}

        {/* Rising fermentation bubbles on days 3..6 */}
        <instancedMesh ref={bubblesRef} args={[undefined, undefined, 12]} visible={day >= 3 && day <= 6}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial color="#FBF3E4" transparent opacity={0.62} roughness={0.1} />
        </instancedMesh>

        {/* EXACT unobstructed InstancedMesh capsules on Day 7: 112 (5%), 54 (7.5%), 13 (10%) */}
        {day === 7 && capsuleCount > 0 && (
          <instancedMesh
            key={`capsules-${salt}-${capsuleCount}`}
            ref={capsulesRef}
            args={[undefined, undefined, capsuleCount]}
            renderOrder={2}
          >
            <capsuleGeometry args={[0.62, 1.5, 4, 8]} />
            <meshStandardMaterial
              color="#43B09D"
              emissive="#12473E"
              emissiveIntensity={0.42}
              roughness={0.28}
            />
          </instancedMesh>
        )}

        {/* Plain opaque fog cylinder for days 8..10 with explicit notice printed directly on jar */}
        {day >= 8 && (
          <group>
            <mesh position={[0, 0.43, 0]} renderOrder={2}>
              <cylinderGeometry args={[0.295, 0.295, 0.68, 20]} />
              <meshStandardMaterial
                color={statusTag === 'Busuk' ? '#70595B' : '#85786D'}
                roughness={0.95}
              />
            </mesh>
            {isSelected && (
              <mesh position={[0, 0.44, 0.36]} renderOrder={7}>
                <planeGeometry args={[0.64, 0.16]} />
                <meshStandardMaterial map={fogNoticeTex} roughness={0.85} />
              </mesh>
            )}
          </group>
        )}
      </ToplesKaca>

      {/* Day 1: salted fish sits outside the jar on the front wooden tray */}
      {day === 1 && (
        <group position={[0, 0.04, 0.22]} onClick={onSelect}>
          <PotonganPatin
            textures={textures}
            position={[0, 0.02, 0]}
            rotation={[0, 0.15, 0]}
            scale={0.62}
            coatedSalt
          />
        </group>
      )}
    </group>
  );
}

/**
 * Rotatable 3D Bar Chart for Day 7 official laboratory data with explicit Y-axis ticks.
 */
function ResearchChart3D({
  textures,
  metricKey,
}: {
  textures: ProceduralTexturePack;
  metricKey: ResearchChartMetric['key'];
}) {
  const metric = METRIK_GRAFIK_3D.find((m) => m.key === metricKey) ?? METRIK_GRAFIK_3D[0];
  const entries: { key: 'segar' | SaltLevel; label: string; color: string; x: number }[] = [
    { key: 'segar', label: 'Ikan segar', color: '#8C7A6B', x: -1.35 },
    { key: '5', label: '5%', color: '#3F6B45', x: -0.45 },
    { key: '7.5', label: '7,5%', color: '#D9A441', x: 0.45 },
    { key: '10', label: '10%', color: '#A8512F', x: 1.35 },
  ];

  const maxBarH = 1.65;
  const yTicks = [0, 0.5, 1];

  return (
    <group position={[0, 0.02, 0]}>
      {/* Wooden chart platform */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 1.9]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.woodMap}
          bumpMap={textures.woodBump}
          roughness={0.82}
        />
      </mesh>
      {/* Back reference grid lines + Y-axis labels */}
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <mesh key={f} position={[0, f * maxBarH, -0.58]}>
          <boxGeometry args={[3.75, 0.012, 0.012]} />
          <meshBasicMaterial color="#6F5648" transparent opacity={0.48} />
        </mesh>
      ))}
      {yTicks.map((f) => {
        const tickVal = metric.maxValue * f;
        const formatted =
          metric.key === 'pH' || metric.key === 'garamPersen'
            ? formatIdNumber(tickVal, 1)
            : String(Math.round(tickVal));
        return (
          <Html key={f} position={[-2.08, f * maxBarH, -0.58]} center distanceFactor={8.2}>
            <div className="px-1.5 py-0.5 rounded bg-[#1F1410]/90 text-[#E6D5BE] text-[10px] font-semibold tabular-nums whitespace-nowrap pointer-events-none select-none">
              {formatted}
              {metric.unit}
            </div>
          </Html>
        );
      })}

      {entries.map((entry) => {
        const value = DATA_WADI_RESMI.laboratoriumHari7[entry.key][metricKey];
        const barH = Math.max(0.08, (value / metric.maxValue) * maxBarH);
        return (
          <group key={entry.key} position={[entry.x, 0, 0]}>
            <mesh position={[0, barH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, barH, 0.56]} />
              <meshStandardMaterial color={entry.color} roughness={0.42} metalness={0.12} />
            </mesh>
            <Html position={[0, barH + 0.18, 0]} center distanceFactor={8.2}>
              <div className="px-1.5 py-0.5 rounded bg-[#1F1410]/95 text-[#FBF3E4] text-[11px] font-bold tabular-nums whitespace-nowrap pointer-events-none select-none">
                {formatIdNumber(value, 2)}
                {metric.unit}
              </div>
            </Html>
            <Html position={[0, -0.02, 0.62]} center distanceFactor={8.2}>
              <div className="px-1.5 py-0.5 rounded bg-[#FBF3E4] text-[#2A1A12] text-[11px] font-bold whitespace-nowrap pointer-events-none select-none border border-[#B89E7A]/60">
                {entry.label}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export function ResearchScene({
  textures,
  day,
  chosenSalt,
  selectedJar,
  showChart3D,
  chartMetric,
  reducedMotion,
  onSelectJar,
}: {
  textures: ProceduralTexturePack;
  day: number;
  chosenSalt: SaltLevel;
  selectedJar: SaltLevel;
  showChart3D: boolean;
  chartMetric: ResearchChartMetric['key'];
  reducedMotion: boolean;
  onSelectJar: (salt: SaltLevel) => void;
}) {
  const fogNoticeTex = useMemo(() => makeFogNoticeTexture(), []);

  return (
    <group>
      <SungaiDuskBackdrop textures={textures} showWater reducedMotion={reducedMotion} />

      {showChart3D ? (
        <ResearchChart3D textures={textures} metricKey={chartMetric} />
      ) : (
        <group>
          {SALT_LEVELS.map((salt, idx) => {
            const x = (idx - 1) * 1.18;
            return (
              <ResearchJar
                key={salt}
                textures={textures}
                fogNoticeTex={fogNoticeTex}
                salt={salt}
                day={day}
                position={[x, 0.016, 0]}
                isMine={salt === chosenSalt}
                isSelected={salt === selectedJar}
                reducedMotion={reducedMotion}
                onSelect={() => onSelectJar(salt)}
              />
            );
          })}
          {day >= 8 && (
            <Html position={[0, 1.55, 0]} center distanceFactor={7.8}>
              <div className="px-2.5 py-1 rounded bg-[#1F1410]/92 text-[#FBF3E4] text-[11px] font-semibold border border-[#D9A441]/60 whitespace-nowrap pointer-events-none select-none">
                {TEKS_HARI_8_10}
              </div>
            </Html>
          )}
        </group>
      )}
    </group>
  );
}
