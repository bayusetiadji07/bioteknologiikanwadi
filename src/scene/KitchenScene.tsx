import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import {
  ContactShadow,
  GuciTanahLiat,
  Jam24Jam,
  LumpangAlu,
  MangkukSamu,
  PotonganPatin,
  SungaiDuskBackdrop,
  TimbanganGaram,
  ToplesKaca,
  WajanSangrai,
} from './WadiProps';
import type { ProceduralTexturePack } from './textures';
import { calculateSaltGrams } from '../data/wadiRules';
import type { SaltLevel } from '../data/wadiData';

const _dummy = new THREE.Object3D();

/**
 * Babak 0: Pembuka — riverside kitchen at dusk with guci, samu bowl, patin steak, and steam.
 */
export function OpeningScene({
  textures,
  reducedMotion,
  onSkipOrSelect,
}: {
  textures: ProceduralTexturePack;
  reducedMotion: boolean;
  onSkipOrSelect: () => void;
}) {
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        onSkipOrSelect();
      }}
    >
      <SungaiDuskBackdrop textures={textures} showWater reducedMotion={reducedMotion} />
      <GuciTanahLiat
        textures={textures}
        position={[0, 0.016, -0.15]}
        scale={1.08}
        showSteam
        reducedMotion={reducedMotion}
      />
      <MangkukSamu textures={textures} position={[-1.08, 0.016, 0.35]} scale={0.95} stage="ground" />
      <group position={[1.02, 0.016, 0.38]}>
        <ContactShadow textures={textures} position={[0, 0.005, 0]} scale={[1.15, 0.85]} opacity={0.48} />
        {/* Wooden cutting board */}
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.05, 0.62]} />
          <meshStandardMaterial color="#8A613C" map={textures.woodMap} roughness={0.78} />
        </mesh>
        <PotonganPatin textures={textures} position={[-0.16, 0.052, 0.02]} rotation={[0, 0.25, 0]} scale={0.86} />
        <PotonganPatin textures={textures} position={[0.2, 0.052, -0.05]} rotation={[0, -0.4, 0]} scale={0.78} />
      </group>
    </group>
  );
}

/**
 * Babak 1: Dapur Wadi — 6 interactive 3D preparation steps with real pointer drag
 * (Steps 1, 3, 4) plus accessible single-tap fallbacks on every prop.
 */
export function KitchenScene({
  textures,
  step,
  chosenSalt,
  samuStage,
  actionDone,
  reducedMotion,
  onPerformStepAction,
  onRoastRice,
  onGrindSamu,
  onDragStateChange,
}: {
  textures: ProceduralTexturePack;
  step: number;
  chosenSalt: SaltLevel;
  samuStage: 'raw' | 'roasted' | 'ground';
  actionDone: boolean;
  reducedMotion: boolean;
  onPerformStepAction: () => void;
  onRoastRice: () => void;
  onGrindSamu: () => void;
  onDragStateChange: (dragging: boolean) => void;
}) {
  const saltGrams = calculateSaltGrams(chosenSalt);
  const saltMeshRef = useRef<THREE.InstancedMesh>(null);
  const waterMeshRef = useRef<THREE.InstancedMesh>(null);
  const fishGroupRef = useRef<THREE.Group>(null);
  const clockAngleRef = useRef(0);

  // Drag tracking refs (no 60Hz setState inside frame loop)
  const dragActiveRef = useRef<'fish' | 'clock' | null>(null);
  const dragStartClientXRef = useRef(0);
  const dragStartClientYRef = useRef(0);
  const dragOffsetXRef = useRef(0);
  const dragClockDeltaRef = useRef(0);
  const [draggingClock, setDraggingClock] = useState(false);

  // Active crystal count scales proportionally to chosen salt grams (25 g -> 28, 37.5 g -> 46, 50 g -> 64)
  const activeSaltCount = chosenSalt === '5' ? 28 : chosenSalt === '7.5' ? 46 : 64;

  // Salt crystal positions for InstancedMesh (max 64)
  const saltSeeds = useMemo(() => {
    return Array.from({ length: 64 }, (_, i) => ({
      x: Math.sin(i * 12.9898) * 0.34,
      z: Math.cos(i * 78.233) * 0.28,
      offset: (i / 64) * 1.4,
      scale: 0.72 + ((i * 19) % 10) * 0.055,
    }));
  }, []);

  // Water drops for washing / osmosis / draining
  const dropSeeds = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => ({
      x: Math.sin(i * 41.3) * 0.31,
      z: Math.cos(i * 27.9) * 0.25,
      offset: i / 32,
    }));
  }, []);

  useEffect(() => {
    dragActiveRef.current = null;
    dragOffsetXRef.current = 0;
    dragClockDeltaRef.current = 0;
    setDraggingClock(false);
    onDragStateChange(false);
    if (step !== 3) {
      clockAngleRef.current = 0;
    }
  }, [step, onDragStateChange]);

  const handleFishPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if ((step === 1 || step === 4) && !actionDone) {
      e.stopPropagation();
      dragActiveRef.current = 'fish';
      dragStartClientXRef.current = e.clientX;
      dragOffsetXRef.current = 0;
      onDragStateChange(true);
      (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
    }
  };

  const handleFishPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (dragActiveRef.current !== 'fish') return;
    e.stopPropagation();
    const dx = (e.clientX - dragStartClientXRef.current) / 140;
    dragOffsetXRef.current = THREE.MathUtils.clamp(dx, -1.1, 1.1);
  };

  const handleFishPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (dragActiveRef.current !== 'fish') return;
    e.stopPropagation();
    const dx = dragOffsetXRef.current;
    dragActiveRef.current = null;
    dragOffsetXRef.current = 0;
    onDragStateChange(false);
    if (step === 1 && (dx < -0.22 || Math.abs(dx) < 0.04)) {
      onPerformStepAction();
    } else if (step === 4 && (dx > 0.22 || Math.abs(dx) < 0.04)) {
      onPerformStepAction();
    }
  };

  const handleClockPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (step === 3 && !actionDone) {
      e.stopPropagation();
      dragActiveRef.current = 'clock';
      dragStartClientXRef.current = e.clientX;
      dragStartClientYRef.current = e.clientY;
      dragClockDeltaRef.current = 0;
      setDraggingClock(true);
      onDragStateChange(true);
    }
  };

  const handleClockPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (dragActiveRef.current !== 'clock') return;
    e.stopPropagation();
    const delta =
      Math.hypot(e.clientX - dragStartClientXRef.current, e.clientY - dragStartClientYRef.current) / 55;
    dragClockDeltaRef.current = delta;
    clockAngleRef.current = delta * 1.4;
  };

  const handleClockPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (dragActiveRef.current !== 'clock') return;
    e.stopPropagation();
    const delta = dragClockDeltaRef.current;
    dragActiveRef.current = null;
    setDraggingClock(false);
    onDragStateChange(false);
    if (delta > 0.35 || delta < 0.08) {
      onPerformStepAction();
    }
  };

  // Exact rest coordinates per step so fish NEVER clips through basin walls or draining rack
  const getFishTarget = (): [number, number] => {
    if (step === 1) {
      return actionDone ? [-0.45, 0.22] : [0.42, 0.072];
    }
    if (step === 4) {
      return actionDone ? [0.35, 0.258] : [-0.65, 0.22];
    }
    if (step === 6) {
      return actionDone ? [0.72, 0.25] : [-0.15, 0.068];
    }
    return [0, 0.068];
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (fishGroupRef.current) {
      const [baseX, baseY] = getFishTarget();
      const dragging = dragActiveRef.current === 'fish';
      const targetX = dragging ? baseX + dragOffsetXRef.current : baseX;
      const liftY = dragging ? Math.max(baseY, 0.32) : baseY;
      const bob = reducedMotion || actionDone || dragging ? 0 : Math.sin(t * 2.1) * 0.008;
      fishGroupRef.current.position.x = THREE.MathUtils.lerp(fishGroupRef.current.position.x, targetX, dt * 8);
      fishGroupRef.current.position.y = THREE.MathUtils.lerp(fishGroupRef.current.position.y, liftY + bob, dt * 8);
    }

    // Salt InstancedMesh: HIDDEN before actionDone in Step 2! Count scales with saltGrams.
    if (saltMeshRef.current) {
      const showSalt = (step === 2 && actionDone) || step === 3;
      saltMeshRef.current.visible = showSalt;
      if (showSalt) {
        for (let i = 0; i < saltSeeds.length; i++) {
          if (i < activeSaltCount) {
            const s = saltSeeds[i];
            let y = 0.21;
            if (step === 2 && actionDone && !reducedMotion) {
              const p = (t * 0.78 + s.offset) % 1;
              y = p < 0.72 ? 1.02 - p * 1.12 : 0.21;
            }
            _dummy.position.set(s.x, y, s.z);
            _dummy.scale.setScalar(0.022 * s.scale);
            _dummy.rotation.set(i, i * 0.5, 0);
          } else {
            _dummy.position.set(0, -10, 0);
            _dummy.scale.setScalar(0.0001);
          }
          _dummy.updateMatrix();
          saltMeshRef.current.setMatrixAt(i, _dummy.matrix);
        }
        saltMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Water / osmosis drops InstancedMesh (Steps 1, 3, 4)
    if (waterMeshRef.current) {
      const showDrops = (step === 1 && actionDone) || (step === 3 && actionDone) || (step === 4 && actionDone);
      waterMeshRef.current.visible = showDrops;
      if (showDrops) {
        for (let i = 0; i < dropSeeds.length; i++) {
          const d = dropSeeds[i];
          const phase = reducedMotion ? 0.5 : (t * (step === 3 ? 0.45 : 1.35) + d.offset) % 1;
          let x = d.x;
          let y = 0.4;
          let z = d.z;
          if (step === 1) {
            // Pouring water onto fish inside left basin (-0.45, 0.22)
            x = -0.45 + d.x * 0.6;
            y = 1.15 - phase * 0.88;
            z = 0.08 + d.z * 0.6;
          } else if (step === 3) {
            // Osmosis beads emerging and pooling outward on tray
            x = d.x * (0.65 + phase * 0.75);
            y = 0.20 - phase * 0.14;
            z = 0.12 + d.z * (0.65 + phase * 0.75);
          } else {
            // Draining water dripping downward beneath woven rack (+0.35)
            x = 0.35 + d.x * 0.65;
            y = 0.24 - phase * 0.22;
            z = 0.1 + d.z * 0.65;
          }
          _dummy.position.set(x, y, z);
          _dummy.scale.setScalar(step === 3 ? 0.026 : 0.021);
          _dummy.updateMatrix();
          waterMeshRef.current.setMatrixAt(i, _dummy.matrix);
        }
        waterMeshRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    // Clock turns on step 3
    if (step === 3 && actionDone && !reducedMotion && !draggingClock) {
      clockAngleRef.current += dt * 2.2;
    }
  });

  const labelTex = useMemo(
    () => textures.makeJarLabel(`${chosenSalt.replace('.', ',')}%`, true),
    [textures, chosenSalt],
  );
  const samu50Tex = useMemo(
    () => textures.makeSmallTag('50 g', 'SAMU', true),
    [textures],
  );

  return (
    <group>
      <SungaiDuskBackdrop textures={textures} showWater reducedMotion={reducedMotion} />

      {/* Central prep stage depending on step */}
      {step === 1 && (
        <group>
          {/* Wooden cutting board (right) */}
          <mesh position={[0.42, 0.041, 0.12]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.05, 0.62]} />
            <meshStandardMaterial color="#8A613C" map={textures.woodMap} roughness={0.78} />
          </mesh>
          {/* Clay washing basin resting cleanly on table surface (y = 0.016 + 0.11 = 0.126) */}
          <group position={[-0.45, 0.126, 0.08]} onClick={onPerformStepAction}>
            <ContactShadow textures={textures} position={[0, -0.105, 0]} scale={[1.18, 1.18]} opacity={0.5} />
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.48, 0.38, 0.22, 24]} />
              <meshStandardMaterial color="#7C5642" map={textures.clayMap} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.085, 0]}>
              <cylinderGeometry args={[0.43, 0.43, 0.03, 24]} />
              <meshStandardMaterial color="#5A8C99" roughness={0.14} metalness={0.2} transparent opacity={0.84} />
            </mesh>
          </group>
        </group>
      )}

      {(step === 2 || step === 3) && (
        <group>
          {/* Tray under fish */}
          <mesh position={[0, 0.043, 0.12]} castShadow receiveShadow>
            <boxGeometry args={[1.16, 0.055, 0.78]} />
            <meshStandardMaterial color="#7A5234" map={textures.woodMap} roughness={0.78} />
          </mesh>
          {step === 2 && (
            <TimbanganGaram
              textures={textures}
              position={[-1.08, 0.016, 0.08]}
              saltGrams={saltGrams}
              onClick={onPerformStepAction}
            />
          )}
          {step === 3 && (
            <group
              onPointerDown={handleClockPointerDown}
              onPointerMove={handleClockPointerMove}
              onPointerUp={handleClockPointerUp}
              onPointerLeave={handleClockPointerUp}
            >
              <Jam24Jam
                textures={textures}
                position={[-1.05, 0.016, -0.02]}
                angle={actionDone ? Math.PI * 2 + clockAngleRef.current : 0.4 + clockAngleRef.current}
                onClick={onPerformStepAction}
              />
              {/* Visible osmotic water pool around fish */}
              {actionDone && (
                <mesh position={[0, 0.074, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.44, 24]} />
                  <meshStandardMaterial color="#68A4B3" roughness={0.12} transparent opacity={0.62} />
                </mesh>
              )}
            </group>
          )}
        </group>
      )}

      {step === 4 && (
        <group>
          {/* Left rinse basin resting on mat (bottom y = 0.016) */}
          <mesh position={[-0.65, 0.116, 0.08]} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.34, 0.2, 24]} />
            <meshStandardMaterial color="#7C5642" map={textures.clayMap} roughness={0.8} />
          </mesh>
          <mesh position={[-0.65, 0.206, 0.08]}>
            <cylinderGeometry args={[0.37, 0.37, 0.02, 24]} />
            <meshStandardMaterial color="#5E9AA8" roughness={0.12} transparent opacity={0.82} />
          </mesh>
          {/* Right woven draining rack (top surface y = 0.016 + 0.22 + 0.02 = 0.256) */}
          <group position={[0.35, 0.016, 0.1]} onClick={onPerformStepAction}>
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.46, 0.42, 0.04, 20]} />
              <meshStandardMaterial map={textures.rattanMap} bumpMap={textures.rattanBump} roughness={0.9} />
            </mesh>
            {[[-0.28, -0.22], [0.28, -0.22], [-0.28, 0.22], [0.28, 0.22]].map(([lx, lz], i) => (
              <mesh key={i} position={[lx, 0.1, lz]} castShadow>
                <cylinderGeometry args={[0.028, 0.028, 0.22, 8]} />
                <meshStandardMaterial color="#6A452A" roughness={0.85} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {step === 5 && (
        <group>
          <WajanSangrai
            textures={textures}
            position={[-0.65, 0.016, 0.05]}
            stage={samuStage === 'raw' ? 'raw' : 'roasted'}
            isStirring={samuStage === 'roasted' && !reducedMotion}
            onClick={onRoastRice}
          />
          <LumpangAlu
            textures={textures}
            position={[0.68, 0.016, 0.08]}
            ground={samuStage === 'ground'}
            isGrinding={samuStage === 'ground' && !reducedMotion}
            onClick={onGrindSamu}
          />
        </group>
      )}

      {step === 6 && (
        <group>
          <MangkukSamu
            textures={textures}
            position={[-1.08, 0.016, 0.2]}
            scale={0.92}
            stage="ground"
            labelTexture={samu50Tex}
            onClick={onPerformStepAction}
          />
          <ToplesKaca
            textures={textures}
            position={[0.72, 0.016, 0]}
            height={1.14}
            radius={0.38}
            lidClosed={actionDone}
            lidProgress={actionDone ? 1 : 0}
            labelTexture={labelTex}
            labelPlacement="table"
            highlighted
            innerColor="#C99244"
            innerOpacity={actionDone ? 0.36 : 0.08}
            onClick={onPerformStepAction}
          >
            {actionDone && (
              <>
                <PotonganPatin
                  textures={textures}
                  position={[0, 0.18, 0]}
                  rotation={[0.2, 0.3, 0]}
                  scale={0.88}
                  coatedSamu
                />
                <PotonganPatin
                  textures={textures}
                  position={[0.02, 0.44, 0]}
                  rotation={[-0.15, -0.5, 0.1]}
                  scale={0.82}
                  coatedSamu
                />
              </>
            )}
          </ToplesKaca>
        </group>
      )}

      {/* Active fish steaks (steps 1..4 and step 6 before closing) */}
      {(step <= 4 || (step === 6 && !actionDone)) && (
        <group
          ref={fishGroupRef}
          position={[step === 1 ? 0.42 : step === 4 ? -0.65 : step === 6 ? -0.15 : 0, step === 4 ? 0.22 : 0.072, 0.12]}
          onPointerDown={handleFishPointerDown}
          onPointerMove={handleFishPointerMove}
          onPointerUp={handleFishPointerUp}
          onPointerLeave={handleFishPointerUp}
          onClick={(e) => {
            e.stopPropagation();
            if (step !== 1 && step !== 4) onPerformStepAction();
          }}
        >
          <PotonganPatin
            textures={textures}
            position={[-0.18, 0.01, 0]}
            rotation={[0, 0.25, 0]}
            scale={0.78}
            coatedSalt={step === 2 || step === 3}
            coatedSamu={step === 6}
          />
          <PotonganPatin
            textures={textures}
            position={[0.19, 0.01, 0.06]}
            rotation={[0, -0.35, 0]}
            scale={0.74}
            coatedSalt={step === 2 || step === 3}
            coatedSamu={step === 6}
          />
        </group>
      )}

      {/* Instanced salt crystals */}
      <instancedMesh ref={saltMeshRef} args={[undefined, undefined, saltSeeds.length]} visible={false}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.18} metalness={0.1} />
      </instancedMesh>

      {/* Instanced water / osmosis drops */}
      <instancedMesh ref={waterMeshRef} args={[undefined, undefined, dropSeeds.length]} visible={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#7AD1E4" roughness={0.12} transparent opacity={0.84} />
      </instancedMesh>
    </group>
  );
}
