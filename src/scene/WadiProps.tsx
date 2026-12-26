import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  createBowlGeometry,
  createGlassJarGeometry,
  createGuciGeometry,
  createMortarGeometry,
  createPatinFleshGeometry,
  createPatinSkinGeometry,
  createWokGeometry,
} from './geometries';
import type { ProceduralTexturePack } from './textures';

export interface SharedPropsBase {
  textures: ProceduralTexturePack;
  reducedMotion?: boolean;
}

export function ContactShadow({
  textures,
  position = [0, 0.006, 0],
  scale = [1, 1],
  opacity = 0.55,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  scale?: [number, number];
  opacity?: number;
}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[scale[0], scale[1]]} />
      <meshBasicMaterial
        map={textures.shadowDisc}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Traditional clay jar (guci tanah liat) with woven rattan base collar and gentle rising steam.
 */
export function GuciTanahLiat({
  textures,
  position = [0, 0, 0],
  scale = 1,
  showSteam = false,
  reducedMotion = false,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  scale?: number;
  showSteam?: boolean;
  reducedMotion?: boolean;
  onClick?: () => void;
}) {
  const guciGeo = useMemo(() => createGuciGeometry(), []);
  const steamRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!showSteam || !steamRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    steamRef.current.children.forEach((child, idx) => {
      const cycle = (t * 0.28 + idx * 0.31) % 1;
      child.position.y = 1.56 + cycle * 0.72;
      child.position.x = Math.sin(t * 0.9 + idx * 1.7) * 0.08 * cycle;
      child.position.z = Math.cos(t * 0.7 + idx * 2.1) * 0.06 * cycle;
      const s = 0.65 + cycle * 1.35;
      child.scale.set(s, s, s);
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(cycle * Math.PI) * 0.16;
    });
    void delta;
  });

  return (
    <group position={position} scale={scale} onClick={onClick}>
      <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[1.38, 1.38]} opacity={0.62} />
      {/* Clay body */}
      <mesh geometry={guciGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.clayMap}
          bumpMap={textures.clayBump}
          bumpScale={0.025}
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>
      {/* Subtle rim collar ring */}
      <mesh position={[0, 1.41, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.295, 0.032, 10, 28]} />
        <meshStandardMaterial color="#7C381F" roughness={0.78} metalness={0.04} />
      </mesh>
      {/* Wooden/clay lid slightly resting on top */}
      <group position={[0, 1.48, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.34, 0.06, 24]} />
          <meshStandardMaterial color="#603B26" roughness={0.78} metalness={0.02} />
        </mesh>
        <mesh position={[0, 0.06, 0]} castShadow>
          <sphereGeometry args={[0.075, 16, 12]} />
          <meshStandardMaterial color="#8A4428" roughness={0.72} metalness={0.02} />
        </mesh>
      </group>
      {/* Plain rattan braided belt around waist */}
      <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.578, 0.022, 8, 32]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.rattanMap}
          bumpMap={textures.rattanBump}
          bumpScale={0.015}
          roughness={0.92}
        />
      </mesh>
      {/* Soft radial steam wisps */}
      {showSteam && (
        <group ref={steamRef}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, 1.62 + i * 0.16, 0]}>
              <planeGeometry args={[0.52, 0.52]} />
              <meshBasicMaterial
                map={textures.steamPuff}
                transparent
                opacity={0.28}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/**
 * Detailed patin steak cross-section: silvery-grey skin rim, pale pink striated flesh,
 * central cream bone ring and spine rays.
 */
export function PotonganPatin({
  textures,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  coatedSalt = false,
  coatedSamu = false,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  coatedSalt?: boolean;
  coatedSamu?: boolean;
  onClick?: () => void;
}) {
  const skinGeo = useMemo(() => createPatinSkinGeometry(0.11), []);
  const fleshGeo = useMemo(() => createPatinFleshGeometry(0.118), []);

  const fleshTint = coatedSamu ? '#E3B96A' : coatedSalt ? '#F7D7D2' : '#FFFFFF';
  const fleshRough = coatedSamu ? 0.88 : coatedSalt ? 0.34 : 0.22;

  return (
    <group position={position} rotation={rotation} scale={scale} onClick={onClick}>
      {/* Silvery-grey skin rim */}
      <mesh geometry={skinGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#7B8288" roughness={0.35} metalness={0.28} />
      </mesh>
      {/* Pale pink moist flesh */}
      <mesh geometry={fleshGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={fleshTint}
          map={textures.fishFleshMap}
          bumpMap={textures.fishFleshBump}
          bumpScale={0.008}
          roughness={fleshRough}
          metalness={0.02}
        />
      </mesh>
      {/* Central bone vertebra ring */}
      <mesh position={[0, 0.145, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.026, 0.056, 18]} />
        <meshStandardMaterial color="#F2E7D3" roughness={0.62} />
      </mesh>
      {/* Bone marrow center */}
      <mesh position={[0, 0.143, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.026, 14]} />
        <meshStandardMaterial color="#A95854" roughness={0.48} />
      </mesh>
      {/* Left/right subtle rib lines */}
      <mesh position={[0, 0.146, 0.02]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.28, 0.008, 0.012]} />
        <meshStandardMaterial color="#F2E7D3" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.146, 0.02]} rotation={[0, -0.18, 0]}>
        <boxGeometry args={[0.28, 0.008, 0.012]} />
        <meshStandardMaterial color="#F2E7D3" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Curved wooden/clay bowl filled with samu (raw white, roasted golden brown, or ground powder).
 */
export function MangkukSamu({
  textures,
  position = [0, 0, 0],
  scale = 1,
  stage = 'ground',
  labelTexture,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  scale?: number;
  stage?: 'raw' | 'roasted' | 'ground';
  labelTexture?: THREE.CanvasTexture;
  onClick?: () => void;
}) {
  const bowlGeo = useMemo(() => createBowlGeometry(), []);
  const fillColor =
    stage === 'raw' ? '#F3ECE0' : stage === 'roasted' ? '#BA853A' : '#D9A441';
  const fillRough = stage === 'ground' ? 0.94 : 0.72;

  return (
    <group position={position} scale={scale} onClick={onClick}>
      <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[0.92, 0.92]} opacity={0.5} />
      <mesh geometry={bowlGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.clayMap}
          bumpMap={textures.clayBump}
          bumpScale={0.016}
          roughness={0.82}
          metalness={0.03}
        />
      </mesh>
      {/* Mound of samu inside bowl */}
      <mesh position={[0, 0.18, 0]} scale={[1, 0.42, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.33, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
        <meshStandardMaterial
          color={fillColor}
          bumpMap={textures.clayBump}
          bumpScale={stage === 'ground' ? 0.018 : 0.03}
          roughness={fillRough}
        />
      </mesh>
      {labelTexture && (
        <mesh position={[0, 0.11, 0.42]} rotation={[-0.45, 0, 0]}>
          <planeGeometry args={[0.36, 0.19]} />
          <meshStandardMaterial map={labelTexture} roughness={0.84} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Curved metal wok for roasting rice into samu.
 */
export function WajanSangrai({
  textures,
  position = [0, 0, 0],
  stage = 'raw',
  isStirring = false,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  stage?: 'raw' | 'roasted' | 'ground';
  isStirring?: boolean;
  onClick?: () => void;
}) {
  const wokGeo = useMemo(() => createWokGeometry(), []);
  const spatulaRef = useRef<THREE.Group>(null);
  const grainColor = stage === 'raw' ? '#F5EFE2' : '#B87A35';

  useFrame((state) => {
    if (!spatulaRef.current) return;
    if (isStirring) {
      const t = state.clock.elapsedTime * 5;
      spatulaRef.current.rotation.z = 0.4 + Math.sin(t) * 0.18;
      spatulaRef.current.position.x = Math.cos(t) * 0.12;
    } else {
      spatulaRef.current.rotation.z = 0.52;
      spatulaRef.current.position.x = 0.18;
    }
  });

  return (
    <group position={position} onClick={onClick}>
      <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[1.3, 1.3]} opacity={0.55} />
      <mesh geometry={wokGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#2D2B2A" roughness={0.42} metalness={0.78} />
      </mesh>
      {/* Two side handles */}
      <mesh position={[0.61, 0.22, 0]} rotation={[0, 0, -0.35]} castShadow>
        <torusGeometry args={[0.075, 0.018, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#403C3A" roughness={0.35} metalness={0.85} />
      </mesh>
      <mesh position={[-0.61, 0.22, 0]} rotation={[0, Math.PI, -0.35]} castShadow>
        <torusGeometry args={[0.075, 0.018, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#403C3A" roughness={0.35} metalness={0.85} />
      </mesh>
      {/* Rice layer */}
      <mesh position={[0, 0.095, 0]} scale={[1, 0.25, 1]}>
        <sphereGeometry args={[0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial
          color={grainColor}
          bumpMap={textures.clayBump}
          bumpScale={0.03}
          roughness={0.85}
        />
      </mesh>
      {/* Wooden spatula */}
      <group ref={spatulaRef} position={[0.18, 0.22, 0]} rotation={[0, 0.2, 0.52]}>
        <mesh castShadow>
          <boxGeometry args={[0.04, 0.58, 0.02]} />
          <meshStandardMaterial color="#9C6B3B" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.26, 0]} castShadow>
          <boxGeometry args={[0.12, 0.14, 0.018]} />
          <meshStandardMaterial color="#8A5C30" roughness={0.84} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Mortar and pestle (lumpang dan alu).
 */
export function LumpangAlu({
  textures,
  position = [0, 0, 0],
  isGrinding = false,
  ground = false,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  isGrinding?: boolean;
  ground?: boolean;
  onClick?: () => void;
}) {
  const mortarGeo = useMemo(() => createMortarGeometry(), []);
  const pestleRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!pestleRef.current) return;
    if (isGrinding) {
      const t = state.clock.elapsedTime * 7;
      pestleRef.current.position.y = 0.36 + Math.abs(Math.sin(t)) * 0.14;
    } else {
      pestleRef.current.position.y = 0.34;
    }
  });

  return (
    <group position={position} onClick={onClick}>
      <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[0.72, 0.72]} opacity={0.5} />
      <mesh geometry={mortarGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#6C4932" map={textures.woodMap} roughness={0.82} />
      </mesh>
      {/* Inside rice powder */}
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[0.16, 0.13, 0.06, 18]} />
        <meshStandardMaterial
          color={ground ? '#D9A441' : '#B87A35'}
          roughness={ground ? 0.96 : 0.78}
        />
      </mesh>
      {/* Pestle */}
      <mesh ref={pestleRef} position={[0.04, 0.34, 0]} rotation={[0.12, 0, -0.22]} castShadow>
        <cylinderGeometry args={[0.042, 0.032, 0.44, 14]} />
        <meshStandardMaterial color="#8A5E3B" roughness={0.76} />
      </mesh>
    </group>
  );
}

/**
 * Simple kitchen analog clock for Step 3 (24 jam osmosis).
 */
export function Jam24Jam({
  textures,
  position = [0, 0, 0],
  angle = 0,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  angle?: number;
  onClick?: () => void;
}) {
  return (
    <group position={position} onClick={onClick}>
      <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[0.68, 0.68]} opacity={0.48} />
      {/* Base stand */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <boxGeometry args={[0.42, 0.08, 0.22]} />
        <meshStandardMaterial color="#593622" roughness={0.75} />
      </mesh>
      {/* Clock casing */}
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.31, 0.31, 0.09, 28]} />
        <meshStandardMaterial color="#7C4C32" roughness={0.62} metalness={0.18} />
      </mesh>
      {/* Clock face */}
      <mesh position={[0, 0.36, 0.048]}>
        <circleGeometry args={[0.275, 28]} />
        <meshStandardMaterial map={textures.clockFace} roughness={0.5} />
      </mesh>
      {/* Brass hand */}
      <group position={[0, 0.36, 0.056]} rotation={[0, 0, -angle]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.022, 0.17, 0.01]} />
          <meshStandardMaterial color="#A8512F" roughness={0.4} metalness={0.4} />
        </mesh>
      </group>
      {/* Hour hand */}
      <group position={[0, 0.36, 0.053]} rotation={[0, 0, -angle * 0.5]}>
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[0.03, 0.11, 0.01]} />
          <meshStandardMaterial color="#2A1A12" roughness={0.5} />
        </mesh>
      </group>
      {/* Center pin */}
      <mesh position={[0, 0.36, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.014, 12]} />
        <meshStandardMaterial color="#D9A441" roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Kitchen scale showing chosen salt pile.
 */
export function TimbanganGaram({
  textures,
  position = [0, 0, 0],
  saltGrams = 37.5,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  saltGrams?: number;
  onClick?: () => void;
}) {
  const pileScale = 0.65 + (saltGrams / 50) * 0.55;
  const readoutTex = useMemo(
    () => textures.makeSmallTag(`${String(saltGrams).replace('.', ',')} g`, 'GARAM', true),
    [textures, saltGrams],
  );
  return (
    <group position={position} onClick={onClick}>
      <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[0.78, 0.78]} opacity={0.5} />
      {/* Scale base */}
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.25, 0.31, 0.14, 24]} />
        <meshStandardMaterial color="#3F4440" roughness={0.48} metalness={0.45} />
      </mesh>
      {/* Front digital/paper gram readout plate */}
      <mesh position={[0, 0.085, 0.31]} rotation={[-0.36, 0, 0]}>
        <planeGeometry args={[0.32, 0.16]} />
        <meshStandardMaterial map={readoutTex} roughness={0.62} />
      </mesh>
      {/* Weighing tray */}
      <mesh position={[0, 0.165, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.24, 0.04, 24]} />
        <meshStandardMaterial color="#B9BDC0" roughness={0.28} metalness={0.82} />
      </mesh>
      {/* Salt crystal mound */}
      <mesh position={[0, 0.185, 0]} scale={[pileScale, pileScale * 0.52, pileScale]}>
        <sphereGeometry args={[0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#FBF9F4" roughness={0.25} metalness={0.08} />
      </mesh>
    </group>
  );
}

/**
 * Transparent glass jar (NO transmission — uses transparent physical specular rim
 * for crisp mobile & software-WebGL rendering).
 */
export function ToplesKaca({
  textures,
  position = [0, 0, 0],
  height = 1.12,
  radius = 0.36,
  lidClosed = true,
  lidProgress = 1,
  labelTexture,
  labelPlacement = 'glass',
  highlighted = false,
  innerColor = '#C8944C',
  innerOpacity = 0.45,
  children,
  onClick,
}: {
  textures: ProceduralTexturePack;
  position?: [number, number, number];
  height?: number;
  radius?: number;
  lidClosed?: boolean;
  lidProgress?: number;
  labelTexture?: THREE.CanvasTexture;
  labelPlacement?: 'glass' | 'table';
  highlighted?: boolean;
  innerColor?: string;
  innerOpacity?: number;
  children?: React.ReactNode;
  onClick?: () => void;
}) {
  const jarGeo = useMemo(() => createGlassJarGeometry(height, radius), [height, radius]);
  const lidY = lidClosed ? height - 0.01 : height + 0.36 * (1 - lidProgress);

  return (
    <group position={position} onClick={onClick}>
      <ContactShadow
        textures={textures}
        position={[0, 0.005, 0]}
        scale={[radius * 3.1, radius * 3.1]}
        opacity={0.55}
      />
      {/* Highlight ring for "Toplesmu" */}
      {highlighted && (
        <mesh position={[0, 0.016, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.12, radius * 1.28, 32]} />
          <meshBasicMaterial color="#D9A441" side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* Liquid/brine subtle interior column */}
      {innerOpacity > 0 && (
        <mesh position={[0, height * 0.39, 0]} renderOrder={1}>
          <cylinderGeometry args={[radius * 0.87, radius * 0.87, height * 0.64, 22]} />
          <meshStandardMaterial
            color={innerColor}
            transparent
            opacity={innerOpacity}
            roughness={0.22}
            depthWrite={false}
          />
        </mesh>
      )}
      {/* Interior contents (fish slices / capsules / bubbles / fog) */}
      {children}
      {/* Glass outer wall */}
      <mesh geometry={jarGeo} renderOrder={4}>
        <meshPhysicalMaterial
          color="#DCE8EE"
          transparent
          opacity={0.22}
          roughness={0.08}
          metalness={0.08}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          reflectivity={1.0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Subtle bright rim ring at shoulder for glassy readability */}
      <mesh position={[0, height * 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={5}>
        <torusGeometry args={[radius * 0.99, 0.007, 6, 28]} />
        <meshBasicMaterial color="#FBF3E4" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* Paper label — either mounted on glass or placed on the table base so interior stays clear */}
      {labelTexture && labelPlacement === 'glass' && (
        <mesh position={[0, height * 0.36, radius + 0.014]} renderOrder={6}>
          <planeGeometry args={[radius * 1.28, radius * 0.74]} />
          <meshStandardMaterial map={labelTexture} roughness={0.86} />
        </mesh>
      )}
      {labelTexture && labelPlacement === 'table' && (
        <group position={[0, 0.01, radius + 0.16]} rotation={[-0.58, 0, 0]}>
          <mesh position={[0, 0.13, -0.01]} castShadow>
            <boxGeometry args={[radius * 2.15, radius * 1.15, 0.024]} />
            <meshStandardMaterial color="#4A2F20" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.13, 0.006]} renderOrder={6}>
            <planeGeometry args={[radius * 2.02, radius * 1.06]} />
            <meshStandardMaterial map={labelTexture} roughness={0.82} />
          </mesh>
        </group>
      )}
      {/* Jar lid */}
      <group position={[0, lidY, 0]} rotation={[0, lidClosed ? 0 : -0.6, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[radius * 0.84, radius * 0.86, 0.095, 24]} />
          <meshStandardMaterial
            color={highlighted ? '#D9A441' : '#8C5332'}
            roughness={0.45}
            metalness={0.28}
          />
        </mesh>
        <mesh position={[0, 0.052, 0]}>
          <cylinderGeometry args={[radius * 0.74, radius * 0.76, 0.02, 24]} />
          <meshStandardMaterial color={highlighted ? '#B78328' : '#6A3D22'} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Dusk Kalimantan riverside wooden kitchen deck + table + dark river backdrop.
 * Zero floating void — horizon fog blends smoothly.
 */
export function SungaiDuskBackdrop({
  textures,
  showWater = true,
  reducedMotion = false,
}: {
  textures: ProceduralTexturePack;
  showWater?: boolean;
  reducedMotion?: boolean;
}) {
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!waterRef.current || reducedMotion) return;
    const mat = waterRef.current.material as THREE.MeshStandardMaterial;
    if (mat.bumpMap) {
      mat.bumpMap.offset.x = state.clock.elapsedTime * 0.015;
    }
  });

  return (
    <group>
      {/* Heavy wooden worktable at y = 0 (top surface exactly at y = 0) */}
      <mesh position={[0, -0.09, 0]} receiveShadow>
        <boxGeometry args={[7.2, 0.18, 3.6]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.woodMap}
          bumpMap={textures.woodBump}
          bumpScale={0.02}
          roughness={0.82}
          metalness={0.03}
        />
      </mesh>
      {/* Plain woven rattan runner mat on table (slightly raised to avoid Z-fighting) */}
      <mesh position={[0, 0.008, 0.05]} receiveShadow>
        <boxGeometry args={[4.6, 0.016, 2.05]} />
        <meshStandardMaterial
          color="#FFFFFF"
          map={textures.rattanMap}
          bumpMap={textures.rattanBump}
          bumpScale={0.014}
          roughness={0.94}
        />
      </mesh>
      {/* Wooden kitchen deck posts & handrail framing the riverside */}
      <mesh position={[-3.3, 1.3, -1.75]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 3.2, 10]} />
        <meshStandardMaterial color="#462B1D" roughness={0.88} />
      </mesh>
      <mesh position={[3.3, 1.3, -1.75]} castShadow>
        <cylinderGeometry args={[0.13, 0.15, 3.2, 10]} />
        <meshStandardMaterial color="#462B1D" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.88, -1.75]}>
        <boxGeometry args={[6.8, 0.1, 0.12]} />
        <meshStandardMaterial color="#4A2F20" roughness={0.86} />
      </mesh>
      {/* Warm wooden beam overhead */}
      <mesh position={[0, 2.85, -1.75]}>
        <boxGeometry args={[7.4, 0.22, 0.24]} />
        <meshStandardMaterial color="#3B2318" roughness={0.88} />
      </mesh>

      {/* Dark Borneo river water beyond the kitchen deck */}
      {showWater && (
        <group>
          <mesh
            ref={waterRef}
            position={[0, -0.55, -10.5]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[44, 18]} />
            <meshStandardMaterial
              color="#1E1815"
              bumpMap={textures.riverBump}
              bumpScale={0.025}
              roughness={0.22}
              metalness={0.35}
            />
          </mesh>
          {/* Warm dusk horizon sky dome behind river */}
          <mesh position={[0, 3.8, -19]}>
            <planeGeometry args={[48, 12]} />
            <meshBasicMaterial color="#3D261D" fog={false} />
          </mesh>
          {/* Subtle dusk orange glow band near horizon */}
          <mesh position={[0, 0.35, -18.8]}>
            <planeGeometry args={[46, 3.4]} />
            <meshBasicMaterial color="#6D3E25" transparent opacity={0.55} fog={false} />
          </mesh>
          {/* Far riverbank organic rounded foliage silhouette line */}
          {[
            [-10.5, 0.3, -16.2, 3.2, 2.2],
            [-7.2, 0.55, -16.4, 2.8, 2.6],
            [-4.1, 0.15, -16.6, 2.5, 1.9],
            [-1.2, 0.3, -16.8, 2.2, 1.8],
            [2.4, 0.1, -16.6, 2.4, 1.7],
            [5.6, 0.45, -16.3, 3.0, 2.5],
            [9.1, 0.25, -16.0, 3.4, 2.3],
          ].map(([tx, ty, tz, sx, sy], idx) => (
            <mesh key={idx} position={[tx, ty, tz]} scale={[sx, sy, 1.8]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#231D18' : '#1E1814'} roughness={0.96} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
