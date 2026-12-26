import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FlaskConical,
  Hand,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ALASAN_KEPUTUSAN,
  CATATAN_PH_WAJIB,
  DATA_WADI_RESMI,
  LABEL_ILUSTRASI_MIKRO,
  LANGKAH_DAPUR,
  METRIK_GRAFIK_3D,
  PERINGATAN_SIMULASI,
  SALT_LEVELS,
  SOAL_KUIS,
  TEKS_HARI_8_10,
  type GlossaryEntry,
  type QuizOptionKey,
  type ResearchChartMetric,
  type SaltLevel,
} from '../data/wadiData';
import {
  canAccessKitchenStep,
  evaluateMicroSwitches,
  formatIdNumber,
  formatSaltCalculation,
  getDayDescriptionLabel,
  getQuizScore,
  getResearchDayData,
  hasEarnedPeneliti,
  hasEarnedPeracik,
  isEarliestSpoiledSample,
  isSpoiledSample,
  type MicroSwitches,
  type WadiProgressState,
} from '../data/wadiRules';
import { GlossaryText, StatusLabel } from './GlossaryText';

/* ---------------- Babak 0 ---------------- */
export function OpeningPanel({
  onStart,
  onOpenCulture,
  onSelectTerm,
}: {
  onStart: () => void;
  onOpenCulture: () => void;
  onSelectTerm: (entry: GlossaryEntry) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold leading-snug text-[#2A1A12]">
        <GlossaryText
          text="Tanpa kulkas, ikan ini bisa awet. Siapa yang bekerja di dalam guci?"
          onSelectTerm={onSelectTerm}
        />
      </p>
      <p className="text-base text-[#5C4336] leading-relaxed">
        <GlossaryText
          text="Wadi adalah ikan fermentasi dari Kalimantan. Pembuatannya termasuk bioteknologi konvensional karena memakai mikroba alami tanpa mengubah gennya."
          onSelectTerm={onSelectTerm}
        />
      </p>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={onStart}
          className="flex-1 min-h-[52px] px-5 py-3 rounded-lg bg-[#D9A441] hover:bg-[#E5B454] text-[#2A1A12] font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <span>Mulai menyelidiki</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onOpenCulture}
          className="min-h-[48px] px-4 py-2.5 rounded-lg bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold text-base cursor-pointer"
        >
          Tentang wadi
        </button>
      </div>
    </div>
  );
}

/* ---------------- Babak 1 ---------------- */
export function KitchenPanel({
  step,
  chosenSalt,
  samuStage,
  actionDone,
  completedSteps,
  teacherMode,
  onChooseSalt,
  onPerformAction,
  onSelectStep,
  onNext,
  onSelectTerm,
}: {
  step: number;
  chosenSalt: SaltLevel;
  samuStage: 'raw' | 'roasted' | 'ground';
  actionDone: boolean;
  completedSteps: number[];
  teacherMode: boolean;
  onChooseSalt: (salt: SaltLevel) => void;
  onPerformAction: () => void;
  onSelectStep: (s: number) => void;
  onNext: () => void;
  onSelectTerm: (entry: GlossaryEntry) => void;
}) {
  const info = LANGKAH_DAPUR[step - 1];
  const earnedPeracik = hasEarnedPeracik(completedSteps);
  const canProceed = step < 6 ? actionDone || completedSteps.includes(step) : earnedPeracik || teacherMode;

  const actionLabel =
    step === 5
      ? samuStage === 'raw'
        ? 'Ketuk wajan (sangrai beras)'
        : samuStage === 'roasted'
          ? 'Ketuk lumpang (tumbuk samu)'
          : 'Samu siap dipakai'
      : info.actionLabel;

  return (
    <div className="space-y-3">
      {/* Compact step indicator with full 48x48 px touch targets */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#A8512F] tabular-nums">
            Langkah {step} dari 6
          </span>
          <span className="text-xs font-semibold text-[#5C4336] tabular-nums">
            {completedSteps.length}/6 selesai
          </span>
        </div>
        <div className="grid grid-cols-6 gap-1" role="tablist" aria-label="Pilih langkah Dapur Wadi">
          {LANGKAH_DAPUR.map((item) => {
            const done = completedSteps.includes(item.step);
            const active = item.step === step;
            const accessible = canAccessKitchenStep(item.step, completedSteps, teacherMode);
            return (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={!accessible}
                aria-label={`Langkah ${item.step}: ${item.title}${!accessible ? ' (terkunci)' : ''}`}
                onClick={() => onSelectStep(item.step)}
                className={`min-w-[44px] min-h-[48px] rounded-md text-sm font-bold tabular-nums flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-[#2A1A12] text-[#FBF3E4] cursor-pointer'
                    : done
                      ? 'bg-[#3F6B45] text-[#FBF3E4] cursor-pointer'
                      : accessible
                        ? 'bg-[#EFE2CA] text-[#2A1A12] cursor-pointer'
                        : 'bg-[#EDE5D7] text-[#9E8B7A] cursor-not-allowed'
                }`}
              >
                {!accessible ? <Lock className="w-3.5 h-3.5" aria-hidden="true" /> : item.step}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-[#2A1A12] leading-tight">{info.title}</h2>
        <p className="text-base text-[#5C4336] mt-1 leading-snug">
          <GlossaryText text={info.dragHint} onSelectTerm={onSelectTerm} />
        </p>
      </div>

      {/* Step 2: salt picker with explicit calculation */}
      {step === 2 && (
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {SALT_LEVELS.map((salt) => {
              const selected = chosenSalt === salt;
              const grams = salt === '5' ? '25 g' : salt === '7.5' ? '37,5 g' : '50 g';
              return (
                <button
                  key={salt}
                  type="button"
                  onClick={() => onChooseSalt(salt)}
                  aria-pressed={selected}
                  className={`min-h-[52px] px-2 py-2 rounded-lg border text-center cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#D9A441] text-[#2A1A12] border-[#A8791E] font-bold'
                      : 'bg-[#F5E8D2] text-[#2A1A12] border-[#D3BE9E] hover:bg-[#EFE2CA] font-semibold'
                  }`}
                >
                  <div className="text-base tabular-nums">{grams}</div>
                  <div className="text-xs opacity-85 tabular-nums">{salt.replace('.', ',')}%</div>
                </button>
              );
            })}
          </div>
          <p className="text-base font-semibold text-[#2A1A12] bg-[#EFE2CA] rounded-lg px-3 py-2 text-center tabular-nums">
            {formatSaltCalculation(chosenSalt)}
          </p>
        </div>
      )}

      {/* Main action button (accessible tap alternative for every drag action) */}
      <button
        type="button"
        onClick={onPerformAction}
        disabled={step === 5 && samuStage === 'ground' && actionDone}
        className={`w-full min-h-[50px] px-4 py-3 rounded-lg font-bold text-base flex items-center justify-center gap-2 cursor-pointer transition-colors ${
          actionDone
            ? 'bg-[#EFE2CA] text-[#2A4D30] border border-[#3F6B45]/40'
            : 'bg-[#D9A441] hover:bg-[#E5B454] text-[#2A1A12]'
        }`}
      >
        {actionDone ? (
          <>
            <CheckCircle2 className="w-5 h-5 shrink-0 text-[#3F6B45]" />
            <span>Selesai: {info.title}</span>
          </>
        ) : (
          <>
            <Hand className="w-5 h-5 shrink-0" />
            <span>{actionLabel}</span>
          </>
        )}
      </button>

      {/* Scientific explanation sentence after action */}
      {actionDone && (
        <div className="rounded-lg bg-[#EFE2CA] px-3.5 py-2.5 text-base text-[#2A1A12] leading-snug">
          <GlossaryText text={info.science} onSelectTerm={onSelectTerm} />
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center gap-2 pt-1">
        {step > 1 && (
          <button
            type="button"
            onClick={() => onSelectStep(step - 1)}
            className="min-h-[48px] px-4 py-2 rounded-lg bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Kembali</span>
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          disabled={!canProceed}
          className={`flex-1 min-h-[48px] px-3.5 py-2 rounded-lg font-bold text-sm sm:text-base flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
            canProceed
              ? 'bg-[#2A1A12] hover:bg-[#3F291E] text-[#FBF3E4] cursor-pointer'
              : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
          }`}
        >
          <span>{step < 6 ? 'Langkah berikut' : 'Masuk ke toples'}</span>
          <ChevronRight className="w-5 h-5 shrink-0" />
        </button>
      </div>

      {/* Mandatory safety disclaimer for Babak 1 */}
      <p className="text-xs leading-snug text-[#5C4336] border-t border-[#DCC9AB] pt-2">
        {PERINGATAN_SIMULASI}
      </p>
    </div>
  );
}

/* ---------------- Babak 2 ---------------- */
export function MicroPanel({
  switches,
  samuTapped,
  testedSwitch,
  teacherMode,
  onTapSamu,
  onToggleSwitch,
  onNextBabak,
  onSelectTerm,
}: {
  switches: MicroSwitches;
  samuTapped: boolean;
  testedSwitch: boolean;
  teacherMode: boolean;
  onTapSamu: () => void;
  onToggleSwitch: (key: keyof MicroSwitches) => void;
  onNextBabak: () => void;
  onSelectTerm: (entry: GlossaryEntry) => void;
}) {
  const outcome = evaluateMicroSwitches(switches);
  const readyForNext = (samuTapped && testedSwitch) || teacherMode;

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-xl font-bold text-[#2A1A12] leading-tight">
          Dunia Mikro
        </h2>
        <span className="text-xs font-semibold text-[#5C4336] text-right leading-tight max-w-[165px]">
          {LABEL_ILUSTRASI_MIKRO}
        </span>
      </div>

      <p className="text-sm sm:text-base text-[#5C4336] leading-snug">
        <GlossaryText
          text="Ketuk butir samu emas. Ini contoh bioteknologi konvensional."
          onSelectTerm={onSelectTerm}
        />
      </p>

      {/* Main tap-samu interaction */}
      <button
        type="button"
        onClick={onTapSamu}
        className="w-full min-h-[50px] px-4 py-2.5 rounded-lg bg-[#D9A441] hover:bg-[#E5B454] text-[#2A1A12] font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
      >
        <Sparkles className="w-5 h-5 shrink-0" />
        <span>{samuTapped ? 'Ketuk lagi butir samu' : 'Ketuk butir samu'}</span>
      </button>

      {/* Equation shown after tapping samu */}
      {samuTapped && (
        <div className="rounded-lg bg-[#EFE2CA] px-3.5 py-2.5 text-center">
          <p className="text-base font-bold text-[#2A1A12] tabular-nums">
            C₆H₁₂O₆ → 2 C₃H₆O₃ + energi
          </p>
          <p className="text-xs sm:text-sm text-[#5C4336] mt-0.5">
            1 glukosa (segi enam) dimakan bakteri menjadi 2 asam laktat (tetes kuning).
          </p>
        </div>
      )}

      {/* Complete legend matching all distinct 3D shapes */}
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5 text-xs sm:text-sm text-[#2A1A12] bg-[#F5E8D2] rounded-lg px-2.5 py-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-4 h-2.5 rounded-full bg-[#3A9B8F] shrink-0" aria-hidden="true" />
          <span>Bakteri baik (kapsul)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rotate-45 bg-[#A32E43] shrink-0" aria-hidden="true" />
          <span>Pembusuk (berduri)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3.5 h-3 rounded-sm bg-[#D9A441] shrink-0" aria-hidden="true" />
          <span>Butir samu (emas)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 bg-[#E9D193] border border-[#8F6A1B] shrink-0" aria-hidden="true" />
          <span>Glukosa (segi enam)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-3.5 rounded-full bg-[#F2C84B] shrink-0" aria-hidden="true" />
          <span>Asam laktat (kuning)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-[#CDE5EC] border border-[#5E9AA8] shrink-0" aria-hidden="true" />
          <span>Udara (tutup mati)</span>
        </div>
      </div>

      {/* 3 interactive switches */}
      <div className="space-y-1.5">
        <p className="text-sm font-bold text-[#2A1A12]">Coba ubah kondisinya:</p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'garam', label: 'Garam' },
              { key: 'samu', label: 'Samu' },
              { key: 'tutup', label: 'Tutup rapat' },
            ] as { key: keyof MicroSwitches; label: string }[]
          ).map((sw) => {
            const on = switches[sw.key];
            return (
              <button
                key={sw.key}
                type="button"
                aria-pressed={on}
                onClick={() => onToggleSwitch(sw.key)}
                className={`min-h-[50px] px-2 py-2 rounded-lg border font-bold text-sm flex flex-col items-center justify-center cursor-pointer transition-colors ${
                  on
                    ? 'bg-[#3F6B45] text-[#FBF3E4] border-[#2E5033]'
                    : 'bg-[#F5E8D2] text-[#8A1E32] border-[#A32E43]/50'
                }`}
              >
                <span className="leading-tight text-center">{sw.label}</span>
                <span className="text-xs font-semibold opacity-90">{on ? 'Hidup' : 'Mati'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Outcome message strictly matching priority rules */}
      <div
        className={`rounded-lg px-3.5 py-2.5 text-sm sm:text-base leading-snug ${
          outcome.dominantState === 'healthy'
            ? 'bg-[#E1ECE1] text-[#1E3B23]'
            : outcome.dominantState === 'spoilage'
              ? 'bg-[#F4DDE1] text-[#6E1727]'
              : 'bg-[#EFE2CA] text-[#2A1A12]'
        }`}
      >
        <p className="font-semibold">
          <GlossaryText text={outcome.message} onSelectTerm={onSelectTerm} />
        </p>
        {outcome.offSwitches.length > 1 && (
          <p className="text-sm mt-1">
            Sakelar mati: <strong>{outcome.offSwitches.join(', ')}</strong>.
          </p>
        )}
      </div>

      {/* Qualitative acid level bar (NO numbers!) */}
      <div>
        <div className="flex items-center justify-between text-sm font-semibold text-[#5C4336] mb-1">
          <span>Tingkat asam</span>
          <span>rendah — tinggi</span>
        </div>
        <div className="h-3.5 w-full rounded-full bg-[#DCC9AB] overflow-hidden" aria-label={`Tingkat asam ${outcome.acidLevel}`}>
          <div
            className="h-full rounded-full bg-[#D9A441] transition-all duration-300"
            style={{ width: `${Math.round(outcome.acidFill * 100)}%` }}
          />
        </div>
      </div>

      {!readyForNext && (
        <p className="text-xs text-[#5C4336]">
          Syarat lencana Penjelajah Mikro: {!samuTapped ? 'ketuk butir samu' : ''}{!samuTapped && !testedSwitch ? ' dan ' : ''}{!testedSwitch ? 'matikan minimal 1 sakelar' : ''}.
        </p>
      )}

      <button
        type="button"
        onClick={onNextBabak}
        disabled={!readyForNext}
        className={`w-full min-h-[50px] px-4 py-3 rounded-lg font-bold text-base flex items-center justify-center gap-2 transition-colors ${
          readyForNext
            ? 'bg-[#2A1A12] hover:bg-[#3F291E] text-[#FBF3E4] cursor-pointer'
            : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
        }`}
      >
        <span>Lanjut ke Ruang Riset</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

/* ---------------- Babak 3 ---------------- */
function DecisionColumn({
  title,
  accentClass,
  salt,
  day,
}: {
  title: string;
  accentClass: string;
  salt: SaltLevel;
  day: number;
}) {
  const aroma = DATA_WADI_RESMI.ujiAromaRasa[salt][String(day)];
  const lab = day === 7 ? DATA_WADI_RESMI.laboratoriumHari7[salt] : null;
  return (
    <div className="space-y-1 bg-[#FBF3E4] border border-[#DCC9AB] rounded-md p-2">
      <p className={`font-bold ${accentClass}`}>{title}</p>
      <p>Garam <strong>{salt.replace('.', ',')}%</strong> · Hari <strong>{day}</strong></p>
      <p>Aroma: {aroma.aroma}</p>
      <p>Rasa: {aroma.rasa}</p>
      <StatusLabel status={aroma.status} />
      {lab ? (
        <div className="pt-1 mt-1 border-t border-[#E6D7BE] text-[11px] space-y-0.5 tabular-nums">
          <p>pH: <strong>{formatIdNumber(lab.pH, 2)}</strong></p>
          <p>Air: <strong>{formatIdNumber(lab.airPersen, 2)}%</strong></p>
          <p>Protein: <strong>{formatIdNumber(lab.proteinPersen, 2)}%</strong></p>
          <p>Lemak: <strong>{formatIdNumber(lab.lemakPersen, 2)}%</strong></p>
          <p>Garam ukur: <strong>{formatIdNumber(lab.garamPersen, 2)}%</strong></p>
          <p>Bakteri/g: <strong>{lab.bakteriAsamLaktatPerGram}</strong></p>
        </div>
      ) : (
        <p className="pt-1 mt-1 border-t border-[#E6D7BE] text-[11px] text-[#5C4336]">
          {TEKS_HARI_8_10}
        </p>
      )}
    </div>
  );
}

export function ResearchPanel({
  chosenSalt,
  day,
  selectedJar,
  showChart3D,
  chartMetric,
  progress,
  onChangeDay,
  onSelectJar,
  onPredict,
  onTrackSpoil,
  onSubmitDecision,
  onToggleChart3D,
  onChangeMetric,
  onOpenLog,
  onNextBabak,
  onSelectTerm,
}: {
  chosenSalt: SaltLevel;
  day: number;
  selectedJar: SaltLevel;
  showChart3D: boolean;
  chartMetric: ResearchChartMetric['key'];
  progress: WadiProgressState;
  onChangeDay: (d: number) => void;
  onSelectJar: (salt: SaltLevel) => void;
  onPredict: (salt: SaltLevel) => void;
  onTrackSpoil: (salt: SaltLevel, day: number) => void;
  onSubmitDecision: (salt: SaltLevel, day: number, reasons: string[]) => void;
  onToggleChart3D: () => void;
  onChangeMetric: (m: ResearchChartMetric['key']) => void;
  onOpenLog: () => void;
  onNextBabak: () => void;
  onSelectTerm: (entry: GlossaryEntry) => void;
}) {
  const [missionTab, setMissionTab] = useState<'data' | 'misi'>('data');
  const [decSalt, setDecSalt] = useState<SaltLevel>(chosenSalt);
  const [decDay, setDecDay] = useState<number>(7);
  const [decReasons, setDecReasons] = useState<string[]>([]);
  const [spoilHint, setSpoilHint] = useState<string | null>(null);

  const jarData = getResearchDayData(selectedJar, day);
  const activeMetric = METRIK_GRAFIK_3D.find((m) => m.key === chartMetric) ?? METRIK_GRAFIK_3D[0];
  const penelitiDone = hasEarnedPeneliti(progress);
  const canGoQuiz = penelitiDone || progress.teacherMode;
  const predictionLocked = Boolean(progress.researchPrediction) || progress.researchSawDay7;

  const toggleReason = (reason: string) => {
    setDecReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason],
    );
  };

  const handleMarkSpoil = () => {
    if (day < 7) {
      setSpoilHint('Belum ada data pada hari 1–6. Geser ke hari 7–10 terlebih dulu.');
      return;
    }
    if (!isSpoiledSample(selectedJar, day)) {
      setSpoilHint(`Toples ${selectedJar.replace('.', ',')}% hari ke-${day} belum berstatus Busuk.`);
      return;
    }
    if (!isEarliestSpoiledSample(selectedJar, day)) {
      setSpoilHint(`Toples ${selectedJar.replace('.', ',')}% hari ke-${day} memang Busuk, tetapi ada toples lain yang lebih dulu Busuk.`);
      return;
    }
    setSpoilHint(null);
    onTrackSpoil(selectedJar, day);
  };

  if (showChart3D) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-[#2A1A12]">Grafik 3D Hari ke-7</h2>
          <button
            type="button"
            onClick={onToggleChart3D}
            className="min-h-[48px] px-3 py-1.5 rounded-lg bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold text-sm cursor-pointer"
          >
            Kembali ke toples
          </button>
        </div>

        <p className="text-sm text-[#5C4336]">
          Skala sumbu Y berubah sesuai besaran. Putar grafik 3D untuk melihat semua sisi.
        </p>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih besaran grafik">
          {METRIK_GRAFIK_3D.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => onChangeMetric(m.key)}
              aria-pressed={chartMetric === m.key}
              className={`min-h-[48px] min-w-[48px] px-3 py-1.5 rounded-lg text-sm font-bold border cursor-pointer ${
                chartMetric === m.key
                  ? 'bg-[#D9A441] text-[#2A1A12] border-[#A8791E]'
                  : 'bg-[#F5E8D2] text-[#2A1A12] border-[#D3BE9E]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse tabular-nums">
            <thead>
              <tr className="border-b-2 border-[#B89E7A] text-left">
                <th className="py-1.5 pr-2 font-bold">Sampel</th>
                <th className="py-1.5 pl-2 font-bold text-right">
                  {activeMetric.label} {activeMetric.unit ? `(${activeMetric.unit})` : ''}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCC9AB]">
              {(['segar', '5', '7.5', '10'] as const).map((k) => (
                <tr key={k}>
                  <td className="py-1.5 pr-2 font-semibold">
                    {k === 'segar' ? 'Ikan segar (pembanding)' : `Garam ${k.replace('.', ',')}%`}
                  </td>
                  <td className="py-1.5 pl-2 text-right font-bold">
                    {formatIdNumber(DATA_WADI_RESMI.laboratoriumHari7[k][chartMetric], 2)}
                    {activeMetric.unit}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {chartMetric === 'pH' && (
          <p className="text-sm text-[#2A1A12] bg-[#EFE2CA] rounded-lg px-3 py-2 leading-snug">
            <GlossaryText text={CATATAN_PH_WAJIB} onSelectTerm={onSelectTerm} />
          </p>
        )}

        <button
          type="button"
          onClick={onNextBabak}
          disabled={!canGoQuiz}
          className={`w-full min-h-[48px] px-4 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 ${
            canGoQuiz
              ? 'bg-[#2A1A12] hover:bg-[#3F291E] text-[#FBF3E4] cursor-pointer'
              : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
          }`}
        >
          <span>Lanjut ke Kuis</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#2A1A12] leading-tight whitespace-nowrap">
          Ruang Riset
        </h2>
        <div className="flex gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleChart3D}
            className="min-h-[48px] px-3 py-1.5 rounded-lg bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Lihat grafik 3D</span>
          </button>
          <button
            type="button"
            onClick={onOpenLog}
            aria-label="Buka Buku Riset"
            className="min-h-[48px] min-w-[48px] rounded-lg bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold text-sm flex items-center justify-center cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode tabs inside Babak 3: Data vs Misi */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#EFE2CA]" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={missionTab === 'data'}
          onClick={() => setMissionTab('data')}
          className={`min-h-[48px] rounded-md font-bold text-sm cursor-pointer transition-colors ${
            missionTab === 'data' ? 'bg-[#FBF3E4] text-[#2A1A12] shadow-sm' : 'text-[#5C4336]'
          }`}
        >
          Data & Toples
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={missionTab === 'misi'}
          onClick={() => setMissionTab('misi')}
          className={`min-h-[48px] rounded-md font-bold text-sm cursor-pointer transition-colors ${
            missionTab === 'misi' ? 'bg-[#FBF3E4] text-[#2A1A12] shadow-sm' : 'text-[#5C4336]'
          }`}
        >
          3 Misi Riset
        </button>
      </div>

      {missionTab === 'data' ? (
        <div className="space-y-3">
          {/* Day selector slider 1..10 with clean spacing around focus ring */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-base font-bold text-[#2A1A12]">
              <label htmlFor="research-day-slider" className="tabular-nums">
                Hari ke-{day}
              </label>
              <span className="text-xs font-semibold text-[#5C4336]">1 sampai 10</span>
            </div>
            <div className="py-1.5">
              <input
                id="research-day-slider"
                type="range"
                min={1}
                max={10}
                step={1}
                value={day}
                onChange={(e) => onChangeDay(Number(e.target.value))}
                className="wadi-slider"
              />
            </div>
            <p className="text-sm text-[#5C4336] leading-snug">
              {getDayDescriptionLabel(day)}
            </p>
          </div>

          {/* Jar selector */}
          <div className="grid grid-cols-3 gap-2">
            {SALT_LEVELS.map((salt) => {
              const isMine = salt === chosenSalt;
              const isSelected = salt === selectedJar;
              return (
                <button
                  key={salt}
                  type="button"
                  onClick={() => onSelectJar(salt)}
                  aria-pressed={isSelected}
                  className={`min-h-[50px] px-2 py-1.5 rounded-lg border text-center cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#D9A441] text-[#2A1A12] border-[#A8791E] font-bold'
                      : 'bg-[#F5E8D2] text-[#2A1A12] border-[#D3BE9E] font-semibold'
                  }`}
                >
                  <div className="text-base tabular-nums">{salt.replace('.', ',')}%</div>
                  {isMine && <div className="text-xs text-[#7D2F13] font-bold">Toplesmu</div>}
                </button>
              );
            })}
          </div>

          {/* Mission 1 prompt automatically visible before day 7 if not predicted */}
          {day < 7 && !progress.researchPrediction && !progress.researchSawDay7 && (
            <div className="rounded-lg bg-[#FBEBC4] border border-[#D9A441] p-3 space-y-2">
              <p className="text-sm font-bold text-[#2A1A12]">
                Misi 1 (Prediksi): Toples mana yang paling banyak bakterinya di hari ke-7?
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {SALT_LEVELS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onPredict(s)}
                    className="min-h-[48px] rounded-md bg-[#FBF3E4] border border-[#B89E7A] font-bold text-sm hover:bg-[#D9A441] cursor-pointer tabular-nums"
                  >
                    {s.replace('.', ',')}%
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STRICT DATA OUTPUT PER DAY */}
          {jarData.kind === 'no-measurement' ? (
            <div className="rounded-lg bg-[#EFE2CA] p-3.5 text-base font-semibold text-[#2A1A12]">
              {jarData.notice}
            </div>
          ) : (
            <div className="rounded-lg bg-[#EFE2CA] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#2A1A12] tabular-nums">
                  Toples {selectedJar.replace('.', ',')}% · Hari ke-{day}
                </span>
                <StatusLabel status={jarData.aromaRasa.status} />
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-[#5C4336]">Aroma</dt>
                  <dd className="font-semibold text-[#2A1A12]">{jarData.aromaRasa.aroma}</dd>
                </div>
                <div>
                  <dt className="text-[#5C4336]">Rasa</dt>
                  <dd className="font-semibold text-[#2A1A12]">{jarData.aromaRasa.rasa}</dd>
                </div>
              </dl>

              {jarData.kind === 'day-7-full' ? (
                <div className="space-y-2 pt-2 border-t border-[#D3BE9E]">
                  <p className="text-sm font-bold text-[#2A4D30] tabular-nums">
                    Kapsul bakteri di toples: {jarData.capsules} (1 kapsul = 1 juta/g)
                  </p>
                  {progress.researchPrediction && (
                    <p className="text-xs text-[#2A1A12] bg-[#FBF3E4] rounded px-2.5 py-1.5">
                      Prediksimu: <strong>{progress.researchPrediction.replace('.', ',')}%</strong>. Data terbanyak: <strong>5%</strong> (112 kapsul).
                    </p>
                  )}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse tabular-nums">
                      <thead>
                        <tr className="border-b border-[#B89E7A] text-left">
                          <th className="py-1 pr-1 font-bold">Sampel</th>
                          <th className="py-1 px-1 font-bold">pH</th>
                          <th className="py-1 px-1 font-bold">Air</th>
                          <th className="py-1 px-1 font-bold">Prot.</th>
                          <th className="py-1 px-1 font-bold">Lemak</th>
                          <th className="py-1 pl-1 font-bold">Garam</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#D3BE9E]">
                        {(['segar', '5', '7.5', '10'] as const).map((k) => {
                          const r = DATA_WADI_RESMI.laboratoriumHari7[k];
                          const highlight = k === selectedJar;
                          return (
                            <tr key={k} className={highlight ? 'bg-[#FBEBC4] font-bold' : ''}>
                              <td className="py-1 pr-1 whitespace-nowrap">
                                {k === 'segar' ? 'Segar' : `${k.replace('.', ',')}%`}
                              </td>
                              <td className="py-1 px-1">{formatIdNumber(r.pH, 2)}</td>
                              <td className="py-1 px-1">{formatIdNumber(r.airPersen, 2)}%</td>
                              <td className="py-1 px-1">{formatIdNumber(r.proteinPersen, 2)}%</td>
                              <td className="py-1 px-1">{formatIdNumber(r.lemakPersen, 2)}%</td>
                              <td className="py-1 pl-1">{formatIdNumber(r.garamPersen, 2)}%</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-[#5C4336] leading-snug">
                    <strong>Segar</strong> = ikan segar tanpa garam dan tanpa fermentasi (pembanding).
                  </p>
                  <p className="text-xs text-[#2A1A12] leading-snug">
                    Bakteri/g: segar sekitar 12 ribu; 5% sekitar 112 juta; 7,5% sekitar 54 juta; 10% sekitar 13 juta.
                  </p>
                  <p className="text-xs text-[#5C4336] leading-snug border-t border-[#D3BE9E] pt-1.5">
                    <GlossaryText text={CATATAN_PH_WAJIB} onSelectTerm={onSelectTerm} />
                  </p>
                </div>
              ) : (
                <p className="text-sm font-semibold text-[#5C4336] pt-2 border-t border-[#D3BE9E]">
                  {jarData.notice}
                </p>
              )}
            </div>
          )}

          {/* Quick spoil tracking action when student spots earliest busuk */}
          {jarData.kind !== 'no-measurement' && jarData.aromaRasa.status === 'Busuk' && !progress.researchTrackedSpoil && (
            <button
              type="button"
              onClick={handleMarkSpoil}
              className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-[#D9A441] text-[#2A1A12] font-bold text-sm cursor-pointer"
            >
              Catat temuan Misi 2: {selectedJar.replace('.', ',')}% busuk hari ke-{day}
            </button>
          )}
          {spoilHint && missionTab === 'data' && (
            <p className="text-xs font-semibold text-[#8A1E32] bg-[#F4DDE1] rounded-lg px-3 py-2">
              {spoilHint}
            </p>
          )}
        </div>
      ) : (
        /* -------- 3 Misi Riset -------- */
        <div className="space-y-3 text-sm">
          {/* Misi 1 */}
          <div className="rounded-lg bg-[#EFE2CA] p-3 space-y-2">
            <p className="font-bold text-[#2A1A12]">1. Prediksi bakteri terbanyak</p>
            {predictionLocked && !progress.researchPrediction ? (
              <p className="text-xs text-[#5C4336]">
                Prediksi ditutup karena data hari ke-7 sudah dibuka. Pilih tetap untuk lanjut belajar:
              </p>
            ) : null}
            <div className="grid grid-cols-3 gap-1.5">
              {SALT_LEVELS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={Boolean(progress.researchPrediction)}
                  onClick={() => onPredict(s)}
                  className={`min-h-[48px] rounded-md font-bold border tabular-nums ${
                    progress.researchPrediction === s
                      ? 'bg-[#D9A441] border-[#A8791E]'
                      : progress.researchPrediction
                        ? 'bg-[#F5E8D2] border-[#C9B393] opacity-60 cursor-not-allowed'
                        : 'bg-[#FBF3E4] border-[#C9B393] hover:bg-[#D9A441] cursor-pointer'
                  }`}
                >
                  {s.replace('.', ',')}%
                </button>
              ))}
            </div>
            {progress.researchPrediction && progress.researchSawDay7 && (
              <p className="text-xs text-[#2A1A12]">
                Prediksimu: <strong>{progress.researchPrediction.replace('.', ',')}%</strong>. Jawaban data: <strong>toples 5%</strong> (112 kapsul).
              </p>
            )}
          </div>

          {/* Misi 2 */}
          <div className="rounded-lg bg-[#EFE2CA] p-3 space-y-2">
            <p className="font-bold text-[#2A1A12]">2. Lacak yang paling dulu busuk</p>
            <p className="text-xs text-[#5C4336]">
              Geser slider ke hari 7–10, pilih toples paling awal berstatus Busuk, lalu tandai.
            </p>
            <button
              type="button"
              disabled={day < 7 || Boolean(progress.researchTrackedSpoil)}
              onClick={handleMarkSpoil}
              className={`w-full min-h-[48px] px-3 py-2 rounded-md border font-bold ${
                progress.researchTrackedSpoil
                  ? 'bg-[#E1ECE1] border-[#3F6B45] text-[#1E3B23]'
                  : day < 7
                    ? 'bg-[#E5DAC8] border-[#C9B393] text-[#7A685A] cursor-not-allowed'
                    : 'bg-[#FBF3E4] border-[#C9B393] hover:bg-[#D9A441] cursor-pointer'
              }`}
            >
              {progress.researchTrackedSpoil
                ? `Tercatat: ${progress.researchTrackedSpoil.salt.replace('.', ',')}% hari ke-${progress.researchTrackedSpoil.day}`
                : day < 7
                  ? 'Buka hari 7–10 dulu untuk menandai'
                  : `Tandai pilihan aktif: ${selectedJar.replace('.', ',')}% · Hari ${day}`}
            </button>
            {spoilHint && (
              <p className="text-xs font-semibold text-[#8A1E32] bg-[#F4DDE1] rounded px-2.5 py-1.5">
                {spoilHint}
              </p>
            )}
            {progress.researchTrackedSpoil && (
              <p className="text-xs text-[#1E3B23]">
                Benar. Data menunjukkan <strong>toples 5% paling dulu Busuk pada hari ke-9</strong>.
              </p>
            )}
          </div>

          {/* Misi 3 */}
          <div className="rounded-lg bg-[#EFE2CA] p-3 space-y-2">
            <p className="font-bold text-[#2A1A12]">3. Putuskan kombinasi terbaik</p>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Pilih kadar garam keputusan"
                value={decSalt}
                onChange={(e) => setDecSalt(e.target.value as SaltLevel)}
                className="min-h-[48px] px-2 rounded-md bg-[#FBF3E4] border border-[#C9B393] font-semibold"
              >
                <option value="5">Garam 5%</option>
                <option value="7.5">Garam 7,5%</option>
                <option value="10">Garam 10%</option>
              </select>
              <select
                aria-label="Pilih hari keputusan"
                value={decDay}
                onChange={(e) => setDecDay(Number(e.target.value))}
                className="min-h-[48px] px-2 rounded-md bg-[#FBF3E4] border border-[#C9B393] font-semibold"
              >
                {[7, 8, 9, 10].map((d) => (
                  <option key={d} value={d}>Hari ke-{d}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              {ALASAN_KEPUTUSAN.map((alasan) => {
                const checked = decReasons.includes(alasan);
                return (
                  <button
                    key={alasan}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleReason(alasan)}
                    className={`w-full min-h-[48px] px-3 py-1.5 rounded-md border text-left flex items-center gap-2 cursor-pointer ${
                      checked
                        ? 'bg-[#D9A441]/40 border-[#A8791E] font-semibold'
                        : 'bg-[#FBF3E4] border-[#C9B393]'
                    }`}
                  >
                    <Check className={`w-4 h-4 shrink-0 ${checked ? 'opacity-100' : 'opacity-20'}`} />
                    <span>{alasan}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onSubmitDecision(decSalt, decDay, decReasons)}
              disabled={decReasons.length === 0}
              className={`w-full min-h-[48px] px-3 py-2 rounded-md font-bold ${
                decReasons.length > 0
                  ? 'bg-[#D9A441] text-[#2A1A12] cursor-pointer'
                  : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
              }`}
            >
              Simpan keputusan
            </button>

            {progress.researchDecision && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold text-[#2A1A12]">
                  Perbandingan lengkap pilihanmu dan peneliti:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <DecisionColumn
                    title="Pilihanmu"
                    accentClass="text-[#A8512F]"
                    salt={progress.researchDecision.salt}
                    day={progress.researchDecision.day}
                  />
                  <DecisionColumn
                    title="Peneliti"
                    accentClass="text-[#3F6B45]"
                    salt="7.5"
                    day={7}
                  />
                </div>
                <p className="text-xs text-[#2A1A12] leading-snug bg-[#FBF3E4] rounded p-2">
                  {progress.researchDecision.salt === '7.5' && progress.researchDecision.day === 7
                    ? 'Pilihanmu sama dengan peneliti. '
                    : 'Setiap pilihan punya pertimbangan sendiri. '}
                  Peneliti memilih garam <strong>7,5% hari ke-7</strong> karena proteinnya tertinggi (<strong>17,27%</strong>), tidak seasin 10%, dan lebih lambat busuk daripada garam 5%.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {!canGoQuiz && (
        <p className="text-xs text-[#5C4336]">
          Syarat lencana Peneliti:
          {!progress.researchSawDay7 ? ' buka hari ke-7,' : ''}
          {!progress.researchPrediction ? ' Misi 1,' : ''}
          {!progress.researchTrackedSpoil ? ' Misi 2,' : ''}
          {!progress.researchDecision ? ' Misi 3.' : ''}
        </p>
      )}

      <button
        type="button"
        onClick={onNextBabak}
        disabled={!canGoQuiz}
        className={`w-full min-h-[48px] px-4 py-2.5 rounded-lg font-bold flex items-center justify-center gap-2 ${
          canGoQuiz
            ? 'bg-[#2A1A12] hover:bg-[#3F291E] text-[#FBF3E4] cursor-pointer'
            : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
        }`}
      >
        <span>Lanjut ke Kuis</span>
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

/* ---------------- Babak 4 ---------------- */
export function QuizPanel({
  answers,
  index,
  revealedIds,
  finished,
  badges,
  teacherMode,
  onChangeIndex,
  onReveal,
  onAnswer,
  onFinish,
  onRestartQuiz,
  onGoToBabak,
  onPreviewQuestion,
  onOpenSources,
}: {
  answers: Record<number, QuizOptionKey>;
  index: number;
  revealedIds: number[];
  finished: boolean;
  badges: WadiProgressState['badges'];
  teacherMode: boolean;
  onChangeIndex: (i: number) => void;
  onReveal: (qId: number) => void;
  onAnswer: (questionId: number, key: QuizOptionKey) => void;
  onFinish: () => void;
  onRestartQuiz: () => void;
  onGoToBabak: (b: 1 | 2 | 3) => void;
  onPreviewQuestion: (qId: number) => void;
  onOpenSources: () => void;
}) {
  const safeIndex = Math.max(0, Math.min(SOAL_KUIS.length - 1, index));
  const q = SOAL_KUIS[safeIndex];
  const chosen = answers[q.id];
  const showExplanation = Boolean(chosen) && (!teacherMode || revealedIds.includes(q.id));
  const score = getQuizScore(answers);

  if (finished) {
    return (
      <div className="space-y-4">
        <div className="text-center rounded-lg bg-[#EFE2CA] p-4">
          <p className="text-sm font-semibold text-[#5C4336]">Skor akhir</p>
          <p className="text-4xl font-bold text-[#2A1A12] tabular-nums mt-1">
            {score.correct} / {score.total}
          </p>
        </div>

        {/* 3 Badges */}
        <div className="space-y-1.5">
          <p className="text-sm font-bold text-[#2A1A12]">Lencana yang diraih</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { name: 'Peracik', sub: 'Babak 1', earned: badges.peracik },
              { name: 'Penjelajah Mikro', sub: 'Babak 2', earned: badges.penjelajahMikro },
              { name: 'Peneliti', sub: 'Babak 3', earned: badges.peneliti },
            ].map((b) => (
              <div
                key={b.name}
                className={`rounded-lg p-2 text-center border ${
                  b.earned
                    ? 'bg-[#FBEBC4] border-[#D9A441] text-[#2A1A12]'
                    : 'bg-[#F2E9DB] border-[#D3BE9E] text-[#7D6C5E] opacity-70'
                }`}
              >
                <Award className={`w-6 h-6 mx-auto ${b.earned ? 'text-[#A8512F]' : 'text-[#8C7A6B]'}`} />
                <p className="text-xs font-bold leading-tight mt-1">{b.name}</p>
                <p className="text-[11px]">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Questions to review */}
        {score.wrongIds.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#2A1A12]">Perlu dipelajari lagi:</p>
            <div className="space-y-2">
              {score.wrongIds.map((wid) => {
                const wq = SOAL_KUIS.find((item) => item.id === wid)!;
                return (
                  <div key={wid} className="rounded-lg bg-[#F5E8D2] border border-[#D3BE9E] p-2.5 text-sm space-y-1.5">
                    <p className="font-semibold text-[#2A1A12]">
                      Soal {wq.id}: kunci {wq.correctKey}
                    </p>
                    <p className="text-xs text-[#5C4336]">{wq.explanation}</p>
                    <button
                      type="button"
                      onClick={() => onGoToBabak(wq.relatedBabak)}
                      className="min-h-[48px] px-3.5 py-2 rounded bg-[#EFE2CA] hover:bg-[#D9A441] text-[#2A1A12] font-semibold text-sm cursor-pointer"
                    >
                      Buka {wq.relatedLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-[#E1ECE1] text-[#1E3B23] p-3 text-base font-semibold">
            Luar biasa. Semua 8 soal berhasil dijawab benar.
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRestartQuiz}
            className="flex-1 min-h-[48px] px-3 py-2 rounded-lg bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi kuis</span>
          </button>
          <button
            type="button"
            onClick={onOpenSources}
            className="min-h-[48px] px-4 py-2 rounded-lg bg-[#2A1A12] text-[#FBF3E4] font-bold cursor-pointer"
          >
            Sumber
          </button>
        </div>

        <p className="text-xs leading-snug text-[#5C4336] border-t border-[#DCC9AB] pt-2">
          {PERINGATAN_SIMULASI}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-[#A8512F] tabular-nums">
          Soal {q.id} dari {SOAL_KUIS.length}
        </span>
        <span className="text-xs text-[#5C4336]">{q.relatedLabel}</span>
      </div>

      <h2 className="text-base sm:text-lg font-bold text-[#2A1A12] leading-snug">
        {q.question}
      </h2>

      <div className="space-y-2">
        {q.options.map((opt) => {
          const isPicked = chosen === opt.key;
          const isRight = opt.key === q.correctKey;
          let style = 'bg-[#F5E8D2] border-[#D3BE9E] text-[#2A1A12] hover:bg-[#EFE2CA]';
          if (chosen) {
            if (showExplanation && isRight) {
              style = 'bg-[#E1ECE1] border-[#3F6B45] text-[#1E3B23] font-bold';
            } else if (isPicked && !isRight && showExplanation) {
              style = 'bg-[#F4DDE1] border-[#A32E43] text-[#6E1727] font-semibold';
            } else if (isPicked) {
              style = 'bg-[#D9A441] border-[#A8791E] text-[#2A1A12] font-bold';
            }
          }
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                onAnswer(q.id, opt.key);
                onPreviewQuestion(q.id);
              }}
              className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-lg border text-left text-base flex items-start gap-2.5 cursor-pointer transition-colors ${style}`}
            >
              <span className="font-bold shrink-0">{opt.key}.</span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Guru hide/reveal discussion */}
      {chosen && teacherMode && !revealedIds.includes(q.id) && (
        <button
          type="button"
          onClick={() => onReveal(q.id)}
          className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-[#2A1A12] text-[#FBF3E4] font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Eye className="w-5 h-5" />
          <span>Tampilkan</span>
        </button>
      )}

      {showExplanation && (
        <div
          className={`rounded-lg p-3 text-sm leading-snug flex items-start gap-2 ${
            chosen === q.correctKey
              ? 'bg-[#E1ECE1] text-[#1E3B23]'
              : 'bg-[#F4DDE1] text-[#6E1727]'
          }`}
        >
          {chosen === q.correctKey ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-[#3F6B45] mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 shrink-0 text-[#A32E43] mt-0.5" />
          )}
          <div>
            <p className="font-bold">
              {chosen === q.correctKey ? 'Benar.' : `Belum tepat. Kunci: ${q.correctKey}.`}
            </p>
            <p className="mt-0.5">{q.explanation}</p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        {safeIndex > 0 && (
          <button
            type="button"
            onClick={() => {
              const nextIdx = safeIndex - 1;
              onChangeIndex(nextIdx);
              onPreviewQuestion(SOAL_KUIS[nextIdx].id);
            }}
            className="min-h-[48px] px-3.5 py-2 rounded-lg bg-[#EFE2CA] text-[#2A1A12] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Sebelum</span>
          </button>
        )}
        {safeIndex < SOAL_KUIS.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              const nextIdx = safeIndex + 1;
              onChangeIndex(nextIdx);
              onPreviewQuestion(SOAL_KUIS[nextIdx].id);
            }}
            disabled={!chosen}
            className={`flex-1 min-h-[48px] px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 ${
              chosen
                ? 'bg-[#D9A441] hover:bg-[#E5B454] text-[#2A1A12] cursor-pointer'
                : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
            }`}
          >
            <span>Soal berikut</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFinish}
            disabled={!chosen}
            className={`flex-1 min-h-[48px] px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 ${
              chosen
                ? 'bg-[#D9A441] hover:bg-[#E5B454] text-[#2A1A12] cursor-pointer'
                : 'bg-[#D8CBB8] text-[#7A685A] cursor-not-allowed'
            }`}
          >
            <FlaskConical className="w-5 h-5" />
            <span>Lihat hasil</span>
          </button>
        )}
      </div>
    </div>
  );
}
