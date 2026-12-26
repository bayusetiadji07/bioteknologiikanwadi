/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Menu, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import {
  SOAL_KUIS,
  type GlossaryEntry,
  type QuizOptionKey,
  type ResearchChartMetric,
  type SaltLevel,
} from './data/wadiData';
import {
  appendResearchLog,
  canAccessKitchenStep,
  createInitialProgress,
  getQuizPreviewSpec,
  getQuizScore,
  hasEarnedPeneliti,
  hasEarnedPenjelajahMikro,
  hasEarnedPeracik,
  loadProgress,
  saveProgress,
  type MicroSwitches,
  type WadiProgressState,
} from './data/wadiRules';
import { WadiCanvas } from './scene/WadiCanvas';
import {
  KitchenPanel,
  MicroPanel,
  OpeningPanel,
  QuizPanel,
  ResearchPanel,
} from './components/BabakPanels';
import {
  CultureModal,
  Fallback2DView,
  GlossaryModal,
  MenuModal,
  ResearchLogModal,
  SumberModal,
} from './components/Overlays';
import { wadiAudio } from './utils/audio';
import { prefersReducedMotion, probeWebGL } from './utils/webgl';

const BABAK_LABELS = [
  { id: 0 as const, short: 'Pembuka' },
  { id: 1 as const, short: 'Dapur' },
  { id: 2 as const, short: 'Mikro' },
  { id: 3 as const, short: 'Riset' },
  { id: 4 as const, short: 'Kuis' },
];

export default function App() {
  const webglProbe = useMemo(() => probeWebGL(), []);
  const [contextLost, setContextLost] = useState(false);

  const [loadPct, setLoadPct] = useState(12);
  const [ready, setReady] = useState(false);

  const [progress, setProgress] = useState<WadiProgressState>(() => {
    const loaded = loadProgress();
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return {
        ...loaded,
        currentBabak: loaded.currentBabak === 0 ? 1 : loaded.currentBabak,
        unlockedBabak: Math.max(loaded.unlockedBabak, 1),
      };
    }
    return loaded;
  });

  // UI transient states
  const [stepActionDone, setStepActionDone] = useState<boolean>(() =>
    progress.kitchenCompletedSteps.includes(progress.kitchenStep),
  );
  const [researchDay, setResearchDay] = useState<number>(1);
  const [selectedJar, setSelectedJar] = useState<SaltLevel>(progress.chosenSalt);
  const [showChart3D, setShowChart3D] = useState<boolean>(false);
  const [chartMetric, setChartMetric] = useState<ResearchChartMetric['key']>('pH');
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [openingSkipSeq, setOpeningSkipSeq] = useState(0);
  const [diveToMicroSeq, setDiveToMicroSeq] = useState(0);

  // Global toggles & modals
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const userMutedRef = useRef(false);
  const prevBadgesRef = useRef(progress.badges);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [menuOpen, setMenuOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [cultureOpen, setCultureOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [glossaryTerm, setGlossaryTerm] = useState<GlossaryEntry | null>(null);

  useEffect(() => {
    const t1 = window.setTimeout(() => setLoadPct(48), 90);
    const t2 = window.setTimeout(() => setLoadPct(84), 190);
    const t3 = window.setTimeout(() => {
      setLoadPct(100);
      setReady(true);
    }, 310);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    wadiAudio.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    wadiAudio.setAmbientEnabled(ambientEnabled);
  }, [ambientEnabled]);

  useEffect(() => {
    const mode =
      progress.currentBabak === 0
        ? 'opening'
        : progress.currentBabak === 1
          ? 'kitchen'
          : progress.currentBabak === 2
            ? 'micro'
            : progress.currentBabak === 3
              ? 'research'
              : 'quiz';
    wadiAudio.setSceneMode(mode);
  }, [progress.currentBabak]);

  useEffect(() => {
    const onVisibility = () => {
      wadiAudio.setPageHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Play celebratory badge chime slightly after the triggering action SFX
  useEffect(() => {
    const prev = prevBadgesRef.current;
    const earnedNew =
      (!prev.peracik && progress.badges.peracik) ||
      (!prev.penjelajahMikro && progress.badges.penjelajahMikro) ||
      (!prev.peneliti && progress.badges.peneliti);
    prevBadgesRef.current = progress.badges;
    if (!earnedNew) return;
    const timer = window.setTimeout(() => {
      wadiAudio.playBadge();
    }, 340);
    return () => window.clearTimeout(timer);
  }, [progress.badges]);

  useEffect(() => {
    if (progress.currentBabak === 3) {
      setSelectedJar(progress.chosenSalt);
    }
  }, [progress.currentBabak, progress.chosenSalt]);

  // Track when Day 7 has been viewed & debounce Buku Riset logging (450 ms) so slider drags don't spam rows
  useEffect(() => {
    if (progress.currentBabak !== 3 || researchDay < 7) return;
    if (researchDay === 7 && !progress.researchSawDay7) {
      setProgress((prev) => (prev.researchSawDay7 ? prev : { ...prev, researchSawDay7: true }));
    }
    const timer = window.setTimeout(() => {
      setProgress((prev) => {
        const nextLogs = appendResearchLog(prev.researchLogs, selectedJar, researchDay);
        if (nextLogs === prev.researchLogs) return prev;
        return { ...prev, researchLogs: nextLogs };
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [progress.currentBabak, progress.researchSawDay7, researchDay, selectedJar]);

  const openTerm = useCallback((entry: GlossaryEntry) => {
    wadiAudio.playTap();
    setGlossaryTerm(entry);
    setGlossaryOpen(true);
  }, []);

  const canAccessBabak = useCallback(
    (id: number) => progress.teacherMode || id <= progress.unlockedBabak,
    [progress.teacherMode, progress.unlockedBabak],
  );

  const goToBabak = useCallback(
    (id: 0 | 1 | 2 | 3 | 4) => {
      if (!canAccessBabak(id)) return;
      if (id === 2 && progress.currentBabak === 1) {
        wadiAudio.playDiveToMicro();
        setDiveToMicroSeq((n) => n + 1);
      } else {
        wadiAudio.playTap();
      }
      setShowChart3D(false);
      setPanelCollapsed(false);
      if (id === 1) {
        setStepActionDone(progress.kitchenCompletedSteps.includes(progress.kitchenStep));
      }
      setProgress((prev) => ({
        ...prev,
        currentBabak: id,
        unlockedBabak: Math.max(prev.unlockedBabak, id),
      }));
    },
    [canAccessBabak, progress.currentBabak, progress.kitchenCompletedSteps, progress.kitchenStep],
  );

  const handleStartFromOpening = useCallback(() => {
    if (!userMutedRef.current) {
      // Unlock Web Audio synchronously inside user gesture so ambient & SFX start immediately
      wadiAudio.setEnabled(true);
      setSfxEnabled(true);
      setAmbientEnabled(true);
    }
    wadiAudio.playTap();
    setStepActionDone(progress.kitchenCompletedSteps.includes(progress.kitchenStep));
    setProgress((prev) => ({
      ...prev,
      currentBabak: 1,
      unlockedBabak: Math.max(prev.unlockedBabak, 1),
    }));
  }, [progress.kitchenCompletedSteps, progress.kitchenStep]);

  const handleSkipOpening = useCallback(() => {
    setOpeningSkipSeq((n) => n + 1);
  }, []);

  const completeStep = useCallback((step: number) => {
    setStepActionDone(true);
    setProgress((prev) => {
      const nextDone = prev.kitchenCompletedSteps.includes(step)
        ? prev.kitchenCompletedSteps
        : [...prev.kitchenCompletedSteps, step];
      const earnedPeracik = hasEarnedPeracik(nextDone);
      return {
        ...prev,
        kitchenCompletedSteps: nextDone,
        badges: earnedPeracik ? { ...prev.badges, peracik: true } : prev.badges,
        unlockedBabak: earnedPeracik ? Math.max(prev.unlockedBabak, 2) : prev.unlockedBabak,
      };
    });
  }, []);

  const handleRoastRice = useCallback(() => {
    if (progress.kitchenStep !== 5) return;
    wadiAudio.playRoast();
    if (progress.samuStage === 'raw') {
      setProgress((prev) => ({ ...prev, samuStage: 'roasted' }));
    }
  }, [progress.kitchenStep, progress.samuStage]);

  const handleGrindSamu = useCallback(() => {
    if (progress.kitchenStep !== 5 || progress.samuStage !== 'roasted') return;
    wadiAudio.playGrind();
    setProgress((prev) => {
      const nextDone = prev.kitchenCompletedSteps.includes(5)
        ? prev.kitchenCompletedSteps
        : [...prev.kitchenCompletedSteps, 5];
      return {
        ...prev,
        samuStage: 'ground',
        kitchenCompletedSteps: nextDone,
      };
    });
    setStepActionDone(true);
  }, [progress.kitchenStep, progress.samuStage]);

  const handlePerformKitchenAction = useCallback(() => {
    const step = progress.kitchenStep;
    if (step === 1) wadiAudio.playWater();
    else if (step === 2) {
      wadiAudio.playSalt(progress.chosenSalt === '5' ? 1 : progress.chosenSalt === '7.5' ? 2 : 3);
    } else if (step === 3) wadiAudio.playClockOsmosis();
    else if (step === 4) wadiAudio.playDrain();
    else if (step === 5) {
      if (progress.samuStage === 'raw') handleRoastRice();
      else if (progress.samuStage === 'roasted') handleGrindSamu();
      return;
    } else if (step === 6) wadiAudio.playLidClose();
    else wadiAudio.playTap();

    completeStep(step);
  }, [
    progress.kitchenStep,
    progress.chosenSalt,
    progress.samuStage,
    handleRoastRice,
    handleGrindSamu,
    completeStep,
  ]);

  const handleKitchenSelectStep = useCallback(
    (s: number) => {
      if (!canAccessKitchenStep(s, progress.kitchenCompletedSteps, progress.teacherMode)) return;
      wadiAudio.playTap();
      setProgress((prev) => ({ ...prev, kitchenStep: s }));
      setStepActionDone(progress.kitchenCompletedSteps.includes(s));
    },
    [progress.kitchenCompletedSteps, progress.teacherMode],
  );

  const handleKitchenNext = useCallback(() => {
    if (progress.kitchenStep < 6) {
      handleKitchenSelectStep(progress.kitchenStep + 1);
    } else {
      wadiAudio.playDiveToMicro();
      setDiveToMicroSeq((n) => n + 1);
      setProgress((prev) => ({
        ...prev,
        currentBabak: 2,
        unlockedBabak: Math.max(prev.unlockedBabak, 2),
      }));
    }
  }, [progress.kitchenStep, handleKitchenSelectStep]);

  const handleChooseSalt = useCallback((salt: SaltLevel) => {
    wadiAudio.playSalt(salt === '5' ? 1 : salt === '7.5' ? 2 : 3);
    setProgress((prev) => ({ ...prev, chosenSalt: salt }));
    setSelectedJar(salt);
  }, []);

  const handleTapSamuMicro = useCallback(() => {
    wadiAudio.playSamuBreak();
    setProgress((prev) => {
      const earned = hasEarnedPenjelajahMikro(true, prev.microTestedSwitch);
      return {
        ...prev,
        microTappedSamu: true,
        badges: earned ? { ...prev.badges, penjelajahMikro: true } : prev.badges,
        unlockedBabak: earned ? Math.max(prev.unlockedBabak, 3) : prev.unlockedBabak,
      };
    });
  }, []);

  const handleToggleSwitch = useCallback(
    (key: keyof MicroSwitches) => {
      const nextVal = !progress.microSwitches[key];
      wadiAudio.playSwitch(key, nextVal);
      setProgress((prev) => {
        const earned = hasEarnedPenjelajahMikro(prev.microTappedSamu, true);
        return {
          ...prev,
          microTestedSwitch: true,
          microSwitches: {
            ...prev.microSwitches,
            [key]: !prev.microSwitches[key],
          },
          badges: earned ? { ...prev.badges, penjelajahMikro: true } : prev.badges,
          unlockedBabak: earned ? Math.max(prev.unlockedBabak, 3) : prev.unlockedBabak,
        };
      });
    },
    [progress.microSwitches],
  );

  const handleQuizAnswer = useCallback(
    (questionId: number, key: QuizOptionKey) => {
      const q = SOAL_KUIS.find((item) => item.id === questionId);
      // Do NOT leak correct answer via audio while Mode Guru hides explanations
      if (progress.teacherMode) wadiAudio.playTap();
      else if (q && q.correctKey === key) wadiAudio.playCorrect();
      else wadiAudio.playWrong();
      setProgress((prev) => ({
        ...prev,
        quizAnswers: { ...prev.quizAnswers, [questionId]: key },
      }));
    },
    [progress.teacherMode],
  );

  const handleRevealQuizExplanation = useCallback(
    (qId: number) => {
      const q = SOAL_KUIS.find((item) => item.id === qId);
      if (q && progress.quizAnswers[qId] === q.correctKey) wadiAudio.playCorrect();
      else wadiAudio.playWrong();
      setProgress((prev) =>
        prev.quizRevealedIds.includes(qId)
          ? prev
          : { ...prev, quizRevealedIds: [...prev.quizRevealedIds, qId] },
      );
    },
    [progress.quizAnswers],
  );

  const anySoundOn = sfxEnabled || ambientEnabled;

  const handleToggleMasterSound = useCallback(() => {
    if (anySoundOn) {
      userMutedRef.current = true;
      wadiAudio.setEnabled(false);
      setSfxEnabled(false);
      setAmbientEnabled(false);
    } else {
      userMutedRef.current = false;
      wadiAudio.setEnabled(true);
      setSfxEnabled(true);
      setAmbientEnabled(true);
      wadiAudio.playTap();
    }
  }, [anySoundOn]);

  const handleToggleSfx = useCallback(() => {
    const next = !sfxEnabled;
    wadiAudio.setSfxEnabled(next);
    if (next) {
      userMutedRef.current = false;
      wadiAudio.playTap();
    } else if (!ambientEnabled) {
      userMutedRef.current = true;
    }
    setSfxEnabled(next);
  }, [sfxEnabled, ambientEnabled]);

  const handleToggleAmbient = useCallback(() => {
    const next = !ambientEnabled;
    wadiAudio.setAmbientEnabled(next);
    if (next) {
      userMutedRef.current = false;
    } else if (!sfxEnabled) {
      userMutedRef.current = true;
    }
    setAmbientEnabled(next);
  }, [ambientEnabled, sfxEnabled]);

  const handleResetProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setStepActionDone(false);
    setResearchDay(1);
    setSelectedJar('7.5');
    setShowChart3D(false);
    setMenuOpen(false);
    try {
      window.localStorage.removeItem('rahasia-wadi-3d-progress-v1');
    } catch {
      // ignore
    }
  }, []);

  // Derive exact synchronized 3D preview state while in Babak 4 (Kuis)
  const activeQuizQ = SOAL_KUIS[Math.max(0, Math.min(SOAL_KUIS.length - 1, progress.quizIndex))];
  const quizSpec = progress.currentBabak === 4 ? getQuizPreviewSpec(activeQuizQ.id) : null;

  const canvasKitchenStep = quizSpec?.babak === 1 && quizSpec.kitchenStep ? quizSpec.kitchenStep : progress.kitchenStep;
  const canvasKitchenDone = quizSpec?.babak === 1 ? true : stepActionDone;
  const canvasResearchDay = quizSpec?.babak === 3 && quizSpec.researchDay ? quizSpec.researchDay : researchDay;
  const canvasSelectedJar = quizSpec?.babak === 3 && quizSpec.selectedJar ? quizSpec.selectedJar : selectedJar;
  const canvasShowChart3D = quizSpec?.babak === 3 ? Boolean(quizSpec.showChart3D) : showChart3D;
  const canvasChartMetric = quizSpec?.babak === 3 && quizSpec.chartMetric ? quizSpec.chartMetric : chartMetric;
  const canvasMicroSamuTapped = quizSpec?.babak === 2 ? true : progress.microTappedSamu;

  if (!webglProbe.available || contextLost) {
    return (
      <>
        <Fallback2DView onOpenSources={() => setSourcesOpen(true)} />
        {sourcesOpen && <SumberModal onClose={() => setSourcesOpen(false)} />}
      </>
    );
  }

  if (!ready) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1F1410] text-[#FBF3E4] p-6">
        <h1 className="text-3xl font-bold tracking-tight">Rahasia Wadi 3D</h1>
        <p className="mt-2 text-base text-[#D7C4AC]">Menyiapkan dapur tepi sungai</p>
        <div className="w-60 h-3 rounded-full bg-[#3A261D] overflow-hidden mt-5">
          <div
            className="h-full bg-[#D9A441] transition-all duration-150"
            style={{ width: `${loadPct}%` }}
          />
        </div>
        <p className="mt-2 text-base font-bold tabular-nums">{loadPct}%</p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-screen overflow-hidden bg-[#1F1410] ${
        progress.teacherMode ? 'teacher-scale' : ''
      }`}
      data-babak={progress.currentBabak}
    >
      {/* Single persistent full-viewport 3D Canvas */}
      <WadiCanvas
        babak={progress.currentBabak}
        quizPreviewBabak={quizSpec ? quizSpec.babak : null}
        kitchenStep={canvasKitchenStep}
        chosenSalt={quizSpec?.selectedJar && quizSpec.babak === 1 ? quizSpec.selectedJar : progress.chosenSalt}
        samuStage={progress.samuStage}
        actionDone={canvasKitchenDone}
        microSwitches={quizSpec?.babak === 2 ? { garam: true, samu: true, tutup: true } : progress.microSwitches}
        microSamuTapped={canvasMicroSamuTapped}
        researchDay={canvasResearchDay}
        selectedJar={canvasSelectedJar}
        showChart3D={canvasShowChart3D}
        chartMetric={canvasChartMetric}
        openingSkipSeq={openingSkipSeq}
        diveToMicroSeq={diveToMicroSeq}
        reducedMotion={reducedMotion}
        isSoftwareGl={webglProbe.isSoftwareGl}
        onSkipOpening={handleSkipOpening}
        onPerformKitchenAction={handlePerformKitchenAction}
        onRoastRice={handleRoastRice}
        onGrindSamu={handleGrindSamu}
        onTapSamuMicro={handleTapSamuMicro}
        onSelectJar={(s) => {
          wadiAudio.playJarSelect(s);
          setSelectedJar(s);
          if (progress.currentBabak === 3 && researchDay >= 7) {
            setProgress((prev) => ({
              ...prev,
              researchLogs: appendResearchLog(prev.researchLogs, s, researchDay),
            }));
          }
        }}
        onContextLost={() => setContextLost(true)}
      />

      {/* Solid top header so zero 3D micro geometry bleeds behind navigation */}
      <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-2 px-3 py-1.5 bg-[#1F1410] border-b border-[#4A3227]">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#FBF3E4] whitespace-nowrap shrink-0">
            Rahasia Wadi 3D
          </h1>
          <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi babak">
            {BABAK_LABELS.map((b) => {
              const active = progress.currentBabak === b.id;
              const unlocked = canAccessBabak(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => goToBabak(b.id)}
                  disabled={!unlocked}
                  aria-current={active ? 'step' : undefined}
                  className={`min-h-[48px] px-3 py-1 rounded-md text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#D9A441] text-[#2A1A12] cursor-pointer'
                      : unlocked
                        ? 'text-[#FBF3E4] hover:bg-[#3A261D] cursor-pointer'
                        : 'text-[#8C7362] cursor-not-allowed'
                  }`}
                >
                  {!unlocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{b.short}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleToggleMasterSound}
            aria-label={anySoundOn ? 'Matikan suara' : 'Nyalakan suara'}
            aria-pressed={anySoundOn}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[#FBF3E4] hover:bg-[#3A261D] cursor-pointer"
          >
            {anySoundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Buka menu"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg text-[#FBF3E4] hover:bg-[#3A261D] cursor-pointer"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile horizontal babak strip — solid background & 48 px height */}
      <nav
        className="md:hidden fixed top-[60px] left-0 right-0 z-20 flex items-center justify-between gap-1 px-1.5 py-1 bg-[#1F1410] border-b border-[#4A3227] overflow-x-auto"
        aria-label="Navigasi babak ponsel"
      >
        {BABAK_LABELS.map((b) => {
          const active = progress.currentBabak === b.id;
          const unlocked = canAccessBabak(b.id);
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => goToBabak(b.id)}
              disabled={!unlocked}
              className={`min-h-[48px] min-w-[52px] px-2 py-1 rounded text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#D9A441] text-[#2A1A12] cursor-pointer'
                  : unlocked
                    ? 'bg-[#2E1E17] text-[#FBF3E4] cursor-pointer'
                    : 'bg-[#241812] text-[#7D6656] cursor-not-allowed'
              }`}
            >
              {!unlocked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
              <span>{b.short}</span>
            </button>
          );
        })}
      </nav>

      {/* Learning Panel */}
      <aside
        className={`paper-panel fixed z-30 bg-[#FBF3E4] text-[#2A1A12] border-[#D3BE9E] shadow-2xl transition-transform duration-200 ${
          panelCollapsed
            ? 'bottom-0 left-0 right-0 lg:left-auto lg:right-4 lg:top-[76px] lg:bottom-auto lg:w-[390px] rounded-t-2xl lg:rounded-xl border'
            : 'bottom-0 left-0 right-0 max-h-[49vh] lg:max-h-[calc(100vh-92px)] lg:top-[76px] lg:bottom-auto lg:left-auto lg:right-4 lg:w-[395px] rounded-t-2xl lg:rounded-xl border flex flex-col'
        }`}
        aria-label="Panel materi dan kontrol"
      >
        <button
          type="button"
          onClick={() => setPanelCollapsed((v) => !v)}
          className="w-full min-h-[48px] px-4 py-1.5 flex items-center justify-between text-xs font-bold text-[#5C4336] border-b border-[#DCC9AB] cursor-pointer lg:rounded-t-xl rounded-t-2xl hover:bg-[#F3E7D1]"
          aria-expanded={!panelCollapsed}
        >
          <span>
            {progress.currentBabak === 0 && 'Pembuka'}
            {progress.currentBabak === 1 && 'Babak 1 · Dapur Wadi'}
            {progress.currentBabak === 2 && 'Babak 2 · Masuk ke Dalam Toples'}
            {progress.currentBabak === 3 && 'Babak 3 · Ruang Riset'}
            {progress.currentBabak === 4 && 'Babak 4 · Kuis'}
          </span>
          {panelCollapsed ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {!panelCollapsed && (
          <div className="wadi-scroll overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
            {progress.currentBabak === 0 && (
              <OpeningPanel
                onStart={handleStartFromOpening}
                onOpenCulture={() => setCultureOpen(true)}
                onSelectTerm={openTerm}
              />
            )}

            {progress.currentBabak === 1 && (
              <KitchenPanel
                step={progress.kitchenStep}
                chosenSalt={progress.chosenSalt}
                samuStage={progress.samuStage}
                actionDone={stepActionDone}
                completedSteps={progress.kitchenCompletedSteps}
                teacherMode={progress.teacherMode}
                onChooseSalt={handleChooseSalt}
                onPerformAction={handlePerformKitchenAction}
                onSelectStep={handleKitchenSelectStep}
                onNext={handleKitchenNext}
                onSelectTerm={openTerm}
              />
            )}

            {progress.currentBabak === 2 && (
              <MicroPanel
                switches={progress.microSwitches}
                samuTapped={progress.microTappedSamu}
                testedSwitch={progress.microTestedSwitch}
                teacherMode={progress.teacherMode}
                onTapSamu={handleTapSamuMicro}
                onToggleSwitch={handleToggleSwitch}
                onNextBabak={() => {
                  wadiAudio.playTap();
                  setProgress((prev) => ({
                    ...prev,
                    currentBabak: 3,
                    unlockedBabak: Math.max(prev.unlockedBabak, 3),
                    badges: hasEarnedPenjelajahMikro(prev.microTappedSamu, prev.microTestedSwitch)
                      ? { ...prev.badges, penjelajahMikro: true }
                      : prev.badges,
                  }));
                }}
                onSelectTerm={openTerm}
              />
            )}

            {progress.currentBabak === 3 && (
              <ResearchPanel
                chosenSalt={progress.chosenSalt}
                day={researchDay}
                selectedJar={selectedJar}
                showChart3D={showChart3D}
                chartMetric={chartMetric}
                progress={progress}
                onChangeDay={(d) => {
                  wadiAudio.playDayTick(d);
                  setResearchDay(d);
                }}
                onSelectJar={(s) => {
                  wadiAudio.playJarSelect(s);
                  setSelectedJar(s);
                }}
                onPredict={(s) => {
                  wadiAudio.playTap();
                  setProgress((prev) => {
                    const next = { ...prev, researchPrediction: s };
                    const done = hasEarnedPeneliti(next);
                    return {
                      ...next,
                      badges: done ? { ...next.badges, peneliti: true } : next.badges,
                      unlockedBabak: done ? Math.max(next.unlockedBabak, 4) : next.unlockedBabak,
                    };
                  });
                }}
                onTrackSpoil={(salt, day) => {
                  wadiAudio.playCorrect();
                  setProgress((prev) => {
                    const next = { ...prev, researchTrackedSpoil: { salt, day } };
                    const done = hasEarnedPeneliti(next);
                    return {
                      ...next,
                      badges: done ? { ...next.badges, peneliti: true } : next.badges,
                      unlockedBabak: done ? Math.max(next.unlockedBabak, 4) : next.unlockedBabak,
                    };
                  });
                }}
                onSubmitDecision={(salt, day, reasons) => {
                  wadiAudio.playCorrect();
                  setProgress((prev) => {
                    const next = { ...prev, researchDecision: { salt, day, reasons } };
                    const done = hasEarnedPeneliti(next);
                    return {
                      ...next,
                      badges: done ? { ...next.badges, peneliti: true } : next.badges,
                      unlockedBabak: done ? Math.max(next.unlockedBabak, 4) : next.unlockedBabak,
                    };
                  });
                }}
                onToggleChart3D={() => {
                  const next = !showChart3D;
                  wadiAudio.playChartToggle(next);
                  setShowChart3D(next);
                }}
                onChangeMetric={setChartMetric}
                onOpenLog={() => setLogOpen(true)}
                onNextBabak={() => {
                  wadiAudio.playTap();
                  setShowChart3D(false);
                  setProgress((prev) => ({
                    ...prev,
                    currentBabak: 4,
                    unlockedBabak: Math.max(prev.unlockedBabak, 4),
                    badges: hasEarnedPeneliti(prev)
                      ? { ...prev.badges, peneliti: true }
                      : prev.badges,
                  }));
                }}
                onSelectTerm={openTerm}
              />
            )}

            {progress.currentBabak === 4 && (
              <QuizPanel
                answers={progress.quizAnswers}
                index={progress.quizIndex}
                revealedIds={progress.quizRevealedIds}
                finished={progress.quizFinished}
                badges={progress.badges}
                teacherMode={progress.teacherMode}
                onChangeIndex={(i) => setProgress((prev) => ({ ...prev, quizIndex: i }))}
                onReveal={handleRevealQuizExplanation}
                onAnswer={handleQuizAnswer}
                onFinish={() => {
                  const score = getQuizScore(progress.quizAnswers);
                  wadiAudio.playFinishQuiz(score.correct === score.total);
                  setProgress((prev) => ({ ...prev, quizFinished: true }));
                }}
                onRestartQuiz={() => {
                  wadiAudio.playTap();
                  setProgress((prev) => ({
                    ...prev,
                    quizAnswers: {},
                    quizIndex: 0,
                    quizRevealedIds: [],
                    quizFinished: false,
                  }));
                }}
                onGoToBabak={(b) => goToBabak(b)}
                onPreviewQuestion={() => {
                  // Preview updates automatically from progress.quizIndex / activeQuizQ
                }}
                onOpenSources={() => setSourcesOpen(true)}
              />
            )}
          </div>
        )}
      </aside>

      {/* Modals & Drawers */}
      {menuOpen && (
        <MenuModal
          onClose={() => setMenuOpen(false)}
          teacherMode={progress.teacherMode}
          onToggleTeacherMode={() =>
            setProgress((prev) => ({ ...prev, teacherMode: !prev.teacherMode }))
          }
          soundEnabled={sfxEnabled}
          onToggleSound={handleToggleSfx}
          ambientEnabled={ambientEnabled}
          onToggleAmbient={handleToggleAmbient}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((v) => !v)}
          onOpenSources={() => {
            setMenuOpen(false);
            setSourcesOpen(true);
          }}
          onOpenGlossary={() => {
            setMenuOpen(false);
            setGlossaryTerm(null);
            setGlossaryOpen(true);
          }}
          onOpenCulture={() => {
            setMenuOpen(false);
            setCultureOpen(true);
          }}
          onOpenLog={() => {
            setMenuOpen(false);
            setLogOpen(true);
          }}
          onResetProgress={handleResetProgress}
        />
      )}

      {glossaryOpen && (
        <GlossaryModal
          selectedTerm={glossaryTerm}
          onClose={() => {
            setGlossaryOpen(false);
            setGlossaryTerm(null);
          }}
        />
      )}

      {cultureOpen && <CultureModal onClose={() => setCultureOpen(false)} />}

      {sourcesOpen && <SumberModal onClose={() => setSourcesOpen(false)} />}

      {logOpen && (
        <ResearchLogModal logs={progress.researchLogs} onClose={() => setLogOpen(false)} />
      )}
    </div>
  );
}
