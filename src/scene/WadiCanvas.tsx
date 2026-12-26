import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, PerformanceMonitor } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { createProceduralTexturePack } from './textures';
import { KitchenScene, OpeningScene } from './KitchenScene';
import { MicroWorldScene } from './MicroWorldScene';
import { ResearchScene } from './ResearchScene';
import type { MicroSwitches } from '../data/wadiRules';
import type { ResearchChartMetric, SaltLevel } from '../data/wadiData';

export interface CameraTargetSpec {
  pos: [number, number, number];
  look: [number, number, number];
}

function getCameraSpec(
  babak: 0 | 1 | 2 | 3 | 4,
  quizPreviewBabak: 1 | 2 | 3 | null,
  showChart3D: boolean,
  aspect: number,
): CameraTargetSpec {
  const active = babak === 4 ? (quizPreviewBabak ?? 3) : babak;
  const isWide = aspect >= 1.25;
  const isPortrait = aspect < 0.85;
  const xShift = isWide ? 0.78 : 0;
  // Pull back cleanly on portrait phones (360x640) so outer jars and all 4 bars fit with margin
  const zMult = isPortrait ? 1.88 : aspect < 1.15 ? 1.28 : 1.04;
  // Shift look target down on portrait so hero subjects & table/chart labels sit in upper clear half
  const yShift = isPortrait ? -0.58 : 0;

  if (active === 0) {
    return {
      pos: [0.32 + xShift, 1.48, 4.15 * zMult],
      look: [xShift, 0.68 + yShift, -0.05],
    };
  }
  if (active === 1) {
    return {
      pos: [0.15 + xShift, 2.08, 3.7 * zMult],
      look: [xShift, 0.28 + yShift, 0.05],
    };
  }
  if (active === 2) {
    return {
      pos: [xShift * 0.6, isPortrait ? 0.85 : 0.62, isPortrait ? 7.9 : 4.15 * zMult],
      look: [xShift * 0.8, isPortrait ? -0.82 : 0.14, 0],
    };
  }
  if (showChart3D) {
    return {
      pos: [isPortrait ? 0 : 1.15 + xShift, isPortrait ? 2.65 : 2.1, isPortrait ? 11.4 : 4.85 * zMult],
      look: [isPortrait ? -0.15 : xShift * 1.15, isPortrait ? -0.78 : 0.64, 0],
    };
  }
  return {
    pos: [xShift * 0.95, isPortrait ? 1.92 : 1.42, isPortrait ? 8.85 : 4.45 * zMult],
    look: [xShift * 0.98, isPortrait ? -0.56 : 0.48, 0],
  };
}

function CameraRig({
  spec,
  openingGlide,
  skipOpeningSeq,
  diveToMicroSeq,
  dragActive,
  reducedMotion,
  isSoftwareGl,
  onGlideDone,
}: {
  spec: CameraTargetSpec;
  openingGlide: boolean;
  skipOpeningSeq: number;
  diveToMicroSeq: number;
  dragActive: boolean;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  onGlideDone: () => void;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const transitioningRef = useRef(true);
  const glideElapsedRef = useRef(0);
  const diveModeRef = useRef(false);
  const lastSpecKeyRef = useRef('');
  const lastSkipSeqRef = useRef(skipOpeningSeq);
  const lastDiveSeqRef = useRef(diveToMicroSeq);

  const specKey = `${spec.pos.join(',')}|${spec.look.join(',')}|${openingGlide}`;

  // Snap immediately when user taps canvas during Babak 0 opening glide
  useEffect(() => {
    if (skipOpeningSeq !== lastSkipSeqRef.current) {
      lastSkipSeqRef.current = skipOpeningSeq;
      camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      if (controlsRef.current) {
        controlsRef.current.target.set(spec.look[0], spec.look[1], spec.look[2]);
        controlsRef.current.update();
      }
      transitioningRef.current = false;
    }
  }, [skipOpeningSeq, camera, spec]);

  // Dramatic dive-in when entering Babak 2 from Babak 1 (skipped on reduced motion / software GL)
  useEffect(() => {
    if (diveToMicroSeq !== lastDiveSeqRef.current) {
      lastDiveSeqRef.current = diveToMicroSeq;
      if (!reducedMotion && !isSoftwareGl) {
        camera.position.set(0, 0.5, 1.35);
        diveModeRef.current = true;
        transitioningRef.current = true;
      }
    }
  }, [diveToMicroSeq, camera, reducedMotion, isSoftwareGl]);

  useEffect(() => {
    if (lastSpecKeyRef.current !== specKey) {
      lastSpecKeyRef.current = specKey;
      transitioningRef.current = true;
      glideElapsedRef.current = 0;
      if (openingGlide && !reducedMotion && !isSoftwareGl) {
        camera.position.set(1.25, 2.05, 5.4);
      } else if (reducedMotion || isSoftwareGl) {
        camera.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
        if (controlsRef.current) {
          controlsRef.current.target.set(spec.look[0], spec.look[1], spec.look[2]);
          controlsRef.current.update();
        }
        transitioningRef.current = false;
      }
    }
  }, [specKey, camera, spec, openingGlide, reducedMotion, isSoftwareGl]);

  useFrame((_, delta) => {
    if (!transitioningRef.current || !controlsRef.current) return;
    const dt = Math.min(delta, 0.05);
    desiredPos.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    desiredLook.set(spec.look[0], spec.look[1], spec.look[2]);

    const speed = openingGlide ? 1.4 : diveModeRef.current ? 1.85 : 4.2;
    const alpha = 1 - Math.exp(-speed * dt);
    camera.position.lerp(desiredPos, alpha);
    controlsRef.current.target.lerp(desiredLook, alpha);
    controlsRef.current.update();

    if (openingGlide) {
      glideElapsedRef.current += dt;
      if (glideElapsedRef.current >= 3.0 || camera.position.distanceTo(desiredPos) < 0.04) {
        transitioningRef.current = false;
      }
    } else if (camera.position.distanceTo(desiredPos) < 0.03) {
      transitioningRef.current = false;
      diveModeRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!dragActive}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.08}
      enablePan={false}
      minDistance={1.8}
      maxDistance={13.5}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI * 0.49}
      onStart={() => {
        transitioningRef.current = false;
        diveModeRef.current = false;
      }}
    />
  );
}

/**
 * Software-WebGL friendly invalidation pacer: never starves main thread on SwiftShader
 * while keeping smooth gentle motion alive on GPU devices.
 */
function SoftwareFramePacer({ isSoftwareGl, isHidden }: { isSoftwareGl: boolean; isHidden: boolean }) {
  const { invalidate, gl } = useThree();

  useEffect(() => {
    if (!isSoftwareGl || isHidden) return;
    let alive = true;
    let timer = 0;

    const schedule = () => {
      if (!alive) return;
      const ctx = gl.getContext() as WebGL2RenderingContext;
      const sync = typeof ctx.fenceSync === 'function' ? ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) ctx.flush();

      const poll = () => {
        if (!alive) return;
        if (sync && ctx.getSyncParameter(sync, ctx.SYNC_STATUS) === ctx.UNSIGNALED) {
          timer = window.setTimeout(poll, 10);
        } else {
          if (sync) ctx.deleteSync(sync);
          timer = window.setTimeout(() => {
            if (!alive) return;
            invalidate();
            schedule();
          }, 160);
        }
      };
      timer = window.setTimeout(poll, 10);
    };

    invalidate();
    schedule();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [isSoftwareGl, isHidden, gl, invalidate]);

  return null;
}

function SceneContent({
  babak,
  quizPreviewBabak,
  kitchenStep,
  chosenSalt,
  samuStage,
  actionDone,
  microSwitches,
  microSamuTapped,
  researchDay,
  selectedJar,
  showChart3D,
  chartMetric,
  openingSkipSeq,
  diveToMicroSeq,
  reducedMotion,
  isSoftwareGl,
  isHidden,
  aspect,
  onSkipOpening,
  onPerformKitchenAction,
  onRoastRice,
  onGrindSamu,
  onTapSamuMicro,
  onSelectJar,
}: {
  babak: 0 | 1 | 2 | 3 | 4;
  quizPreviewBabak: 1 | 2 | 3 | null;
  kitchenStep: number;
  chosenSalt: SaltLevel;
  samuStage: 'raw' | 'roasted' | 'ground';
  actionDone: boolean;
  microSwitches: MicroSwitches;
  microSamuTapped: boolean;
  researchDay: number;
  selectedJar: SaltLevel;
  showChart3D: boolean;
  chartMetric: ResearchChartMetric['key'];
  openingSkipSeq: number;
  diveToMicroSeq: number;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  isHidden: boolean;
  aspect: number;
  onSkipOpening: () => void;
  onPerformKitchenAction: () => void;
  onRoastRice: () => void;
  onGrindSamu: () => void;
  onTapSamuMicro: () => void;
  onSelectJar: (salt: SaltLevel) => void;
}) {
  const textures = useMemo(() => createProceduralTexturePack(), []);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const activeScene = babak === 4 ? (quizPreviewBabak ?? 3) : babak;
  const spec = getCameraSpec(babak, quizPreviewBabak, showChart3D, aspect);

  return (
    <>
      <color attach="background" args={['#1F1410']} />
      <fog attach="fog" args={['#241712', 9.5, 26]} />

      {/* Warm/cool balanced dusk studio lighting */}
      <hemisphereLight args={['#7B92B2', '#5A3420', 0.92]} />
      <directionalLight
        position={[4.2, 5.8, 3.6]}
        intensity={2.15}
        color="#FFCF99"
        castShadow={!isSoftwareGl}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-4.5, 4.5, 4.5, -4.5, 0.5, 16]} />
      </directionalLight>
      <directionalLight position={[-4.5, 3.2, -3.5]} intensity={0.85} color="#8FB4D8" />
      <pointLight position={[0, 2.2, 1.5]} intensity={0.65} color="#FFD8A8" distance={8} />

      <Environment resolution={128} frames={1} environmentIntensity={0.6}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFD6A0"
          scale={[6, 3, 1]}
          position={[4, 3, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#9AB9DA"
          scale={[6, 3, 1]}
          position={[-4, 2.5, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.0}
          color="#FBF3E4"
          scale={5}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      <CameraRig
        spec={spec}
        openingGlide={babak === 0}
        skipOpeningSeq={openingSkipSeq}
        diveToMicroSeq={diveToMicroSeq}
        dragActive={dragActive}
        reducedMotion={reducedMotion}
        isSoftwareGl={isSoftwareGl}
        onGlideDone={onSkipOpening}
      />
      <SoftwareFramePacer isSoftwareGl={isSoftwareGl} isHidden={isHidden} />

      {activeScene === 0 && (
        <OpeningScene
          textures={textures}
          reducedMotion={reducedMotion}
          onSkipOrSelect={onSkipOpening}
        />
      )}
      {activeScene === 1 && (
        <KitchenScene
          textures={textures}
          step={kitchenStep}
          chosenSalt={chosenSalt}
          samuStage={samuStage}
          actionDone={actionDone}
          reducedMotion={reducedMotion}
          onPerformStepAction={onPerformKitchenAction}
          onRoastRice={onRoastRice}
          onGrindSamu={onGrindSamu}
          onDragStateChange={setDragActive}
        />
      )}
      {activeScene === 2 && (
        <MicroWorldScene
          switches={microSwitches}
          samuTapped={microSamuTapped}
          reducedMotion={reducedMotion}
          onTapSamu={onTapSamuMicro}
        />
      )}
      {activeScene === 3 && (
        <ResearchScene
          textures={textures}
          day={researchDay}
          chosenSalt={chosenSalt}
          selectedJar={selectedJar}
          showChart3D={showChart3D}
          chartMetric={chartMetric}
          reducedMotion={reducedMotion}
          onSelectJar={onSelectJar}
        />
      )}
    </>
  );
}

export function WadiCanvas({
  babak,
  quizPreviewBabak,
  kitchenStep,
  chosenSalt,
  samuStage,
  actionDone,
  microSwitches,
  microSamuTapped,
  researchDay,
  selectedJar,
  showChart3D,
  chartMetric,
  openingSkipSeq,
  diveToMicroSeq,
  reducedMotion,
  isSoftwareGl,
  onSkipOpening,
  onPerformKitchenAction,
  onRoastRice,
  onGrindSamu,
  onTapSamuMicro,
  onSelectJar,
  onContextLost,
}: {
  babak: 0 | 1 | 2 | 3 | 4;
  quizPreviewBabak: 1 | 2 | 3 | null;
  kitchenStep: number;
  chosenSalt: SaltLevel;
  samuStage: 'raw' | 'roasted' | 'ground';
  actionDone: boolean;
  microSwitches: MicroSwitches;
  microSamuTapped: boolean;
  researchDay: number;
  selectedJar: SaltLevel;
  showChart3D: boolean;
  chartMetric: ResearchChartMetric['key'];
  openingSkipSeq: number;
  diveToMicroSeq: number;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  onSkipOpening: () => void;
  onPerformKitchenAction: () => void;
  onRoastRice: () => void;
  onGrindSamu: () => void;
  onTapSamuMicro: () => void;
  onSelectJar: (salt: SaltLevel) => void;
  onContextLost: () => void;
}) {
  const [dpr, setDpr] = useState(isSoftwareGl ? 1 : 1.25);
  const [isHidden, setIsHidden] = useState(false);
  const [aspect, setAspect] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth / Math.max(1, window.innerHeight) : 1.6,
  );

  useEffect(() => {
    const onVis = () => setIsHidden(document.hidden);
    const onResize = () => setAspect(window.innerWidth / Math.max(1, window.innerHeight));
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 w-full h-full"
      data-testid="wadi-canvas-container"
      aria-label="Adegan 3D interaktif Rahasia Wadi"
    >
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : dpr}
        frameloop={isHidden ? 'never' : isSoftwareGl ? 'demand' : 'always'}
        camera={{ fov: 42, near: 0.1, far: 48, position: [0.35, 1.45, 3.85] }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onContextLost();
          });
        }}
      >
        {!isSoftwareGl && (
          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(Math.min(1.5, window.devicePixelRatio || 1))}
          />
        )}
        <SceneContent
          babak={babak}
          quizPreviewBabak={quizPreviewBabak}
          kitchenStep={kitchenStep}
          chosenSalt={chosenSalt}
          samuStage={samuStage}
          actionDone={actionDone}
          microSwitches={microSwitches}
          microSamuTapped={microSamuTapped}
          researchDay={researchDay}
          selectedJar={selectedJar}
          showChart3D={showChart3D}
          chartMetric={chartMetric}
          openingSkipSeq={openingSkipSeq}
          diveToMicroSeq={diveToMicroSeq}
          reducedMotion={reducedMotion}
          isSoftwareGl={isSoftwareGl}
          isHidden={isHidden}
          aspect={aspect}
          onSkipOpening={onSkipOpening}
          onPerformKitchenAction={onPerformKitchenAction}
          onRoastRice={onRoastRice}
          onGrindSamu={onGrindSamu}
          onTapSamuMicro={onTapSamuMicro}
          onSelectJar={onSelectJar}
        />
      </Canvas>
    </div>
  );
}
