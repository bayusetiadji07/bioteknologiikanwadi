import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  createDropGeometry,
  createHexagonGeometry,
  createSamuRockGeometry,
  createSpikyMicrobeGeometry,
} from './geometries';
import { evaluateMicroSwitches, type MicroSwitches } from '../data/wadiRules';

const _dummy = new THREE.Object3D();

const SAMU_COUNT = 8;
const LAB_MAX = 28;
const SPOIL_MAX = 22;
const GLUCOSE_MAX = 12;
const ACID_MAX = 24; // Exactly 2 yellow acid drops per glucose hexagon reaction!
const AIR_MAX = 22;

function seeded(i: number, mult: number): number {
  const x = Math.sin(i * mult + 1.37) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Babak 2: Masuk ke Dalam Toples — Microscopic world inside the fermenting jar.
 * Before tapping samu: 0 glucose hexagons and minimal acid drops so the reaction feels clear.
 * After tapping samu: glucose breaks directly off samu rocks, LAB capsules gather toward it,
 * and each consumed glucose emits 2 paired yellow lactic acid drops.
 */
export function MicroWorldScene({
  switches,
  samuTapped,
  reducedMotion,
  onTapSamu,
}: {
  switches: MicroSwitches;
  samuTapped: boolean;
  reducedMotion: boolean;
  onTapSamu: () => void;
}) {
  const outcome = evaluateMicroSwitches(switches);

  const samuRef = useRef<THREE.InstancedMesh>(null);
  const labRef = useRef<THREE.InstancedMesh>(null);
  const spoilRef = useRef<THREE.InstancedMesh>(null);
  const glucoseRef = useRef<THREE.InstancedMesh>(null);
  const acidRef = useRef<THREE.InstancedMesh>(null);
  const airRef = useRef<THREE.InstancedMesh>(null);

  const samuGeo = useMemo(() => createSamuRockGeometry(0.32), []);
  const spikyGeo = useMemo(() => createSpikyMicrobeGeometry(0.15), []);
  const hexGeo = useMemo(() => createHexagonGeometry(0.11, 0.05), []);
  const dropGeo = useMemo(() => createDropGeometry(0.082), []);

  // Compact layout centered above fish muscle fibers so portrait 360x640 frames everything cleanly
  const samuPos = useMemo(
    () =>
      Array.from({ length: SAMU_COUNT }, (_, i) => ({
        x: (seeded(i, 12.9) - 0.5) * 3.1,
        y: -0.66 + seeded(i, 31.1) * 0.48,
        z: (seeded(i, 47.7) - 0.5) * 1.9 - 0.15,
        s: 0.72 + seeded(i, 19.3) * 0.52,
        r: seeded(i, 73.2) * Math.PI,
      })),
    [],
  );

  const labSeeds = useMemo(
    () =>
      Array.from({ length: LAB_MAX }, (_, i) => ({
        bx: (seeded(i, 17.3) - 0.5) * 3.2,
        by: -0.02 + seeded(i, 29.5) * 1.35,
        bz: (seeded(i, 41.9) - 0.5) * 1.9,
        sp: 0.42 + seeded(i, 53.1) * 0.62,
        ph: seeded(i, 67.3) * Math.PI * 2,
      })),
    [],
  );

  const spoilSeeds = useMemo(
    () =>
      Array.from({ length: SPOIL_MAX }, (_, i) => ({
        bx: (seeded(i, 23.7) - 0.5) * 3.4,
        by: 0.12 + seeded(i, 37.9) * 1.25,
        bz: (seeded(i, 59.3) - 0.5) * 2.0,
        sp: 0.35 + seeded(i, 71.1) * 0.62,
        ph: seeded(i, 83.7) * Math.PI * 2,
      })),
    [],
  );

  useFrame((state) => {
    const t = reducedMotion ? 1.2 : state.clock.elapsedTime;

    const labVisibleCount =
      outcome.dominantState === 'healthy'
        ? 26
        : outcome.dominantState === 'low-samu'
          ? 7
          : outcome.dominantState === 'open-air'
            ? 14
            : 5;

    const spoilVisibleCount =
      outcome.dominantState === 'spoilage'
        ? 22
        : outcome.dominantState === 'open-air'
          ? 12
          : outcome.dominantState === 'low-samu'
            ? 8
            : 3;

    // Glucose ONLY spawns once student taps samu (and samu switch is ON)
    const showGlucose = switches.samu && samuTapped;
    const glucoseCount = showGlucose ? (outcome.dominantState === 'spoilage' ? 4 : GLUCOSE_MAX) : 0;

    // Acid drops stay minimal (3) before samu is tapped; explode into pairs (2 per glucose) after tapping
    const acidVisibleCount = !samuTapped
      ? outcome.dominantState === 'healthy'
        ? 3
        : 2
      : outcome.dominantState === 'healthy'
        ? ACID_MAX
        : outcome.dominantState === 'open-air'
          ? 10
          : outcome.dominantState === 'low-samu'
            ? 4
            : 2;

    // 1. Samu rocks
    if (samuRef.current) {
      samuRef.current.visible = switches.samu;
      for (let i = 0; i < SAMU_COUNT; i++) {
        const p = samuPos[i];
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(p.r * 0.4, p.r + t * 0.05, 0);
        _dummy.scale.setScalar(switches.samu ? p.s : 0.0001);
        _dummy.updateMatrix();
        samuRef.current.setMatrixAt(i, _dummy.matrix);
      }
      samuRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Smooth teal-green LAB capsules — visibly swim toward samu/glucose chain when tapped
    if (labRef.current) {
      const speedMult = outcome.dominantState === 'low-samu' ? 0.3 : 1.0;
      for (let i = 0; i < LAB_MAX; i++) {
        if (i < labVisibleCount) {
          const s = labSeeds[i];
          const targetSamu = samuPos[i % SAMU_COUNT];
          const pull = samuTapped && switches.samu ? 0.45 : 0;
          const baseX = THREE.MathUtils.lerp(s.bx, targetSamu.x, pull);
          const baseY = THREE.MathUtils.lerp(s.by, targetSamu.y + 0.58, pull);
          const baseZ = THREE.MathUtils.lerp(s.bz, targetSamu.z, pull);
          const x = baseX + Math.sin(t * s.sp * speedMult + s.ph) * 0.28;
          const y = baseY + Math.cos(t * s.sp * 0.9 * speedMult + s.ph) * 0.2;
          const z = baseZ + Math.sin(t * 0.6 * speedMult + s.ph) * 0.22;
          _dummy.position.set(x, y, z);
          _dummy.rotation.set(t * 0.3 * speedMult + s.ph, t * 0.4 * speedMult, s.ph);
          _dummy.scale.setScalar(samuTapped && switches.samu ? 1.05 : 0.94);
        } else {
          _dummy.position.set(0, -10, 0);
          _dummy.scale.setScalar(0.0001);
        }
        _dummy.updateMatrix();
        labRef.current.setMatrixAt(i, _dummy.matrix);
      }
      labRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Dark-red spiky spoilage microbes
    if (spoilRef.current) {
      for (let i = 0; i < SPOIL_MAX; i++) {
        if (i < spoilVisibleCount) {
          const s = spoilSeeds[i];
          const activeMult = outcome.dominantState === 'spoilage' ? 1.3 : 0.7;
          const x = s.bx + Math.cos(t * s.sp * activeMult + s.ph) * 0.3;
          const y = s.by + Math.sin(t * s.sp * activeMult + s.ph * 1.2) * 0.22;
          const z = s.bz + Math.cos(t * 0.5 * activeMult + s.ph) * 0.22;
          _dummy.position.set(x, y, z);
          _dummy.rotation.set(t * 0.5 + s.ph, t * 0.7, 0);
          _dummy.scale.setScalar(outcome.dominantState === 'spoilage' ? 1.15 : 0.85);
        } else {
          _dummy.position.set(0, -10, 0);
          _dummy.scale.setScalar(0.0001);
        }
        _dummy.updateMatrix();
        spoilRef.current.setMatrixAt(i, _dummy.matrix);
      }
      spoilRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Glucose hexagons: break off samu rock -> rise to reaction point (cycle 0..0.55) -> consumed
    // 5. Paired yellow lactic acid drops: spawn as 2 drops right from the consumed glucose point (cycle 0.5..1.0)!
    const reactionCount = Math.max(glucoseCount, Math.ceil(acidVisibleCount / 2));

    for (let i = 0; i < GLUCOSE_MAX; i++) {
      const origin = samuPos[i % SAMU_COUNT];
      const cycle = (t * 0.38 + i / GLUCOSE_MAX) % 1;
      const rx = origin.x + Math.sin(i * 3.1) * 0.28;
      const ryBase = origin.y + 0.16;
      const rz = origin.z + Math.cos(i * 2.4) * 0.2;

      if (glucoseRef.current) {
        if (i < glucoseCount && cycle < 0.58) {
          const p = cycle / 0.58;
          _dummy.position.set(rx, ryBase + p * 0.68, rz);
          _dummy.rotation.set(t * 0.9 + i, t * 0.5, i);
          const scale = p < 0.85 ? 0.95 : (1 - p) / 0.15 * 0.95;
          _dummy.scale.setScalar(Math.max(0.05, scale));
        } else {
          _dummy.position.set(0, -10, 0);
          _dummy.scale.setScalar(0.0001);
        }
        _dummy.updateMatrix();
        glucoseRef.current.setMatrixAt(i, _dummy.matrix);
      }

      if (acidRef.current) {
        for (let pair = 0; pair < 2; pair++) {
          const acidIdx = i * 2 + pair;
          if (acidIdx < ACID_MAX) {
            if (acidIdx < acidVisibleCount) {
              const showReactionPair = samuTapped && switches.samu && i < reactionCount;
              if (showReactionPair) {
                if (cycle >= 0.48) {
                  const p = (cycle - 0.48) / 0.52;
                  const side = pair === 0 ? -0.16 : 0.16;
                  _dummy.position.set(
                    rx + side * (0.6 + p * 0.9),
                    ryBase + 0.62 + p * 0.82,
                    rz + (pair === 0 ? -0.05 : 0.05),
                  );
                  _dummy.rotation.set(0, t + acidIdx, side * 0.6);
                  _dummy.scale.setScalar(Math.sin(p * Math.PI) * 0.95 + 0.35);
                } else {
                  _dummy.position.set(0, -10, 0);
                  _dummy.scale.setScalar(0.0001);
                }
              } else {
                // Minimal idle ambient drops when samu off or before tap
                const x = (seeded(acidIdx, 39.2) - 0.5) * 2.8;
                const y = 0.1 + ((t * 0.25 + acidIdx * 0.3) % 1) * 1.1;
                const z = (seeded(acidIdx, 51.8) - 0.5) * 1.6;
                _dummy.position.set(x, y, z);
                _dummy.rotation.set(0, t, 0);
                _dummy.scale.setScalar(0.75);
              }
            } else {
              _dummy.position.set(0, -10, 0);
              _dummy.scale.setScalar(0.0001);
            }
            _dummy.updateMatrix();
            acidRef.current.setMatrixAt(acidIdx, _dummy.matrix);
          }
        }
      }
    }
    if (glucoseRef.current) {
      glucoseRef.current.visible = glucoseCount > 0;
      glucoseRef.current.instanceMatrix.needsUpdate = true;
    }
    if (acidRef.current) {
      acidRef.current.instanceMatrix.needsUpdate = true;
    }

    // 6. Air bubbles entering from above when lid ("Tutup rapat") is OFF
    if (airRef.current) {
      airRef.current.visible = !switches.tutup;
      if (!switches.tutup) {
        for (let i = 0; i < AIR_MAX; i++) {
          const cycle = (t * 0.5 + i / AIR_MAX) % 1;
          const x = (seeded(i, 61.1) - 0.5) * 3.4;
          const y = 2.0 - cycle * 2.6;
          const z = (seeded(i, 79.3) - 0.5) * 2.0;
          _dummy.position.set(x, y, z);
          _dummy.scale.setScalar(0.065 + seeded(i, 89.1) * 0.055);
          _dummy.updateMatrix();
          airRef.current.setMatrixAt(i, _dummy.matrix);
        }
        airRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const liquidBackdrop =
    outcome.dominantState === 'spoilage'
      ? '#32161A'
      : outcome.dominantState === 'open-air'
        ? '#2B251F'
        : '#1D2926';

  return (
    <group>
      <mesh position={[0, 0.4, -3.6]}>
        <planeGeometry args={[18, 12]} />
        <meshBasicMaterial color={liquidBackdrop} />
      </mesh>

      {/* Fish muscle fiber landscape terrain clearly visible under samu rocks */}
      <group position={[0, -0.98, -0.25]}>
        {[-2.0, -1.1, -0.25, 0.6, 1.45, 2.25].map((zOff, i) => (
          <mesh
            key={i}
            position={[0, i % 2 === 0 ? 0.08 : -0.02, zOff * 0.68]}
            rotation={[0, 0.06 * (i - 2.5), Math.PI / 2]}
            receiveShadow
          >
            <cylinderGeometry args={[0.36, 0.42, 8.2, 14]} />
            <meshStandardMaterial
              color={outcome.dominantState === 'spoilage' ? '#9C5E61' : '#C98A82'}
              roughness={0.42}
              metalness={0.04}
            />
          </mesh>
        ))}
      </group>

      {/* Interactive golden samu grain rocks */}
      <instancedMesh
        ref={samuRef}
        args={[samuGeo, undefined, SAMU_COUNT]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onTapSamu();
        }}
      >
        <meshStandardMaterial
          color="#D9A441"
          emissive={samuTapped ? '#69470C' : '#322004'}
          emissiveIntensity={0.35}
          roughness={0.78}
          metalness={0.05}
        />
      </instancedMesh>

      {/* Smooth teal-green capsule LAB */}
      <instancedMesh ref={labRef} args={[undefined, undefined, LAB_MAX]} castShadow>
        <capsuleGeometry args={[0.072, 0.22, 6, 12]} />
        <meshStandardMaterial
          color="#3A9B8F"
          emissive="#14453E"
          emissiveIntensity={0.28}
          roughness={0.24}
          metalness={0.08}
        />
      </instancedMesh>

      {/* Dark-red spiky spoilage microbes */}
      <instancedMesh ref={spoilRef} args={[spikyGeo, undefined, SPOIL_MAX]} castShadow>
        <meshStandardMaterial
          color="#A32E43"
          emissive="#470F1B"
          emissiveIntensity={0.25}
          roughness={0.55}
          metalness={0.08}
        />
      </instancedMesh>

      {/* Glucose hexagons (segi enam) */}
      <instancedMesh ref={glucoseRef} args={[hexGeo, undefined, GLUCOSE_MAX]}>
        <meshStandardMaterial
          color="#F5E5B8"
          emissive="#8F6A1B"
          emissiveIntensity={0.34}
          roughness={0.35}
        />
      </instancedMesh>

      {/* Yellow lactic acid teardrops (2 emitted per glucose consumed) */}
      <instancedMesh ref={acidRef} args={[dropGeo, undefined, ACID_MAX]}>
        <meshStandardMaterial
          color="#F2C84B"
          emissive="#8C6208"
          emissiveIntensity={0.32}
          roughness={0.2}
          metalness={0.1}
        />
      </instancedMesh>

      {/* Foreign air bubbles entering when Tutup rapat is OFF */}
      <instancedMesh ref={airRef} args={[undefined, undefined, AIR_MAX]} visible={false}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial color="#CDE5EC" transparent opacity={0.52} roughness={0.08} />
      </instancedMesh>
    </group>
  );
}
