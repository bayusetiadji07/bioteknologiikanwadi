import React, { useState } from 'react';
import { BookOpen, Info, RotateCcw, Volume2, VolumeX, Waves, X, Eye, Accessibility, Landmark, FileText } from 'lucide-react';
import {
  CATATAN_PH_WAJIB,
  DAFTAR_SUMBER,
  DATA_WADI_RESMI,
  FAKTA_BUDAYA,
  GLOSARIUM,
  PERINGATAN_SIMULASI,
  SALT_LEVELS,
  SOAL_KUIS,
  type GlossaryEntry,
  type QuizOptionKey,
  type SaltLevel,
} from '../data/wadiData';
import {
  formatIdNumber,
  getQuizScore,
  getResearchDayData,
  type ResearchLogEntry,
} from '../data/wadiRules';
import { StatusLabel } from './GlossaryText';

function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="paper-panel w-full max-w-lg max-h-[88vh] flex flex-col rounded-xl bg-[#FBF3E4] text-[#2A1A12] border border-[#D3BE9E] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-[#DCC9AB]">
          <h2 className="text-xl font-bold leading-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title}`}
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg hover:bg-[#EFE2CA] text-[#2A1A12] cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="wadi-scroll overflow-y-auto px-5 py-4 space-y-4 text-base leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  );
}

export function MenuModal({
  onClose,
  teacherMode,
  onToggleTeacherMode,
  soundEnabled,
  onToggleSound,
  ambientEnabled,
  onToggleAmbient,
  reducedMotion,
  onToggleReducedMotion,
  onOpenSources,
  onOpenGlossary,
  onOpenCulture,
  onOpenLog,
  onResetProgress,
}: {
  onClose: () => void;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  ambientEnabled: boolean;
  onToggleAmbient: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onOpenSources: () => void;
  onOpenGlossary: () => void;
  onOpenCulture: () => void;
  onOpenLog: () => void;
  onResetProgress: () => void;
}) {
  return (
    <ModalFrame title="Menu" onClose={onClose}>
      <div className="space-y-3">
        <button
          type="button"
          onClick={onToggleTeacherMode}
          aria-pressed={teacherMode}
          className={`w-full min-h-[52px] px-4 py-3 rounded-lg flex items-center justify-between border text-left font-semibold cursor-pointer transition-colors ${
            teacherMode
              ? 'bg-[#D9A441] text-[#2A1A12] border-[#B68425]'
              : 'bg-[#F5E8D2] text-[#2A1A12] border-[#D3BE9E] hover:bg-[#EFE2CA]'
          }`}
        >
          <span className="flex items-center gap-3">
            <Eye className="w-5 h-5 shrink-0" />
            <span>Mode Guru</span>
          </span>
          <span className="text-sm font-bold">{teacherMode ? 'Aktif' : 'Mati'}</span>
        </button>
        <p className="text-sm text-[#5C4336] px-1">
          Membuka semua babak, memperbesar teks 125%, dan menyembunyikan pembahasan kuis sampai ditampilkan.
        </p>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          className="w-full min-h-[52px] px-4 py-3 rounded-lg flex items-center justify-between bg-[#F5E8D2] text-[#2A1A12] border border-[#D3BE9E] hover:bg-[#EFE2CA] font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            {soundEnabled ? <Volume2 className="w-5 h-5 shrink-0" /> : <VolumeX className="w-5 h-5 shrink-0" />}
            <span>Suara efek</span>
          </span>
          <span className="text-sm font-bold">{soundEnabled ? 'Aktif' : 'Mati'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleAmbient}
          aria-pressed={ambientEnabled}
          className="w-full min-h-[52px] px-4 py-3 rounded-lg flex items-center justify-between bg-[#F5E8D2] text-[#2A1A12] border border-[#D3BE9E] hover:bg-[#EFE2CA] font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Waves className={`w-5 h-5 shrink-0 ${ambientEnabled ? 'text-[#2A7C7E]' : 'text-[#5C4336]'}`} />
            <span>Suara latar</span>
          </span>
          <span className="text-sm font-bold">{ambientEnabled ? 'Aktif' : 'Mati'}</span>
        </button>
        <p className="text-sm text-[#5C4336] px-1">
          Efek perlakuan tiap langkah dan alunan sungai senja sesuai babak.
        </p>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          aria-pressed={reducedMotion}
          className="w-full min-h-[52px] px-4 py-3 rounded-lg flex items-center justify-between bg-[#F5E8D2] text-[#2A1A12] border border-[#D3BE9E] hover:bg-[#EFE2CA] font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Accessibility className="w-5 h-5 shrink-0" />
            <span>Kurangi gerakan</span>
          </span>
          <span className="text-sm font-bold">{reducedMotion ? 'Aktif' : 'Mati'}</span>
        </button>

        <hr className="border-[#DCC9AB]" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenCulture}
            className="min-h-[48px] px-4 py-2.5 rounded-lg flex items-center gap-2.5 bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold cursor-pointer"
          >
            <Landmark className="w-5 h-5 shrink-0 text-[#A8512F]" />
            <span>Fakta budaya</span>
          </button>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="min-h-[48px] px-4 py-2.5 rounded-lg flex items-center gap-2.5 bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold cursor-pointer"
          >
            <BookOpen className="w-5 h-5 shrink-0 text-[#A8512F]" />
            <span>Arti istilah</span>
          </button>
          <button
            type="button"
            onClick={onOpenLog}
            className="min-h-[48px] px-4 py-2.5 rounded-lg flex items-center gap-2.5 bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold cursor-pointer"
          >
            <FileText className="w-5 h-5 shrink-0 text-[#A8512F]" />
            <span>Buku Riset</span>
          </button>
          <button
            type="button"
            onClick={onOpenSources}
            className="min-h-[48px] px-4 py-2.5 rounded-lg flex items-center gap-2.5 bg-[#EFE2CA] hover:bg-[#E4D3B5] text-[#2A1A12] font-semibold cursor-pointer"
          >
            <Info className="w-5 h-5 shrink-0 text-[#A8512F]" />
            <span>Sumber</span>
          </button>
        </div>

        <hr className="border-[#DCC9AB]" />

        <button
          type="button"
          onClick={onResetProgress}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 border border-[#A32E43]/40 text-[#8A1E32] hover:bg-[#A32E43]/10 font-semibold cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Ulangi dari awal</span>
        </button>
      </div>
    </ModalFrame>
  );
}

export function GlossaryModal({
  selectedTerm,
  onClose,
}: {
  selectedTerm: GlossaryEntry | null;
  onClose: () => void;
}) {
  return (
    <ModalFrame
      title={selectedTerm ? selectedTerm.term : 'Arti istilah'}
      onClose={onClose}
    >
      {selectedTerm ? (
        <p className="text-base leading-relaxed">{selectedTerm.definition}</p>
      ) : (
        <dl className="divide-y divide-[#DCC9AB]">
          {GLOSARIUM.map((item) => (
            <div key={item.term} className="py-3 first:pt-0 last:pb-0">
              <dt className="font-bold text-[#A8512F]">{item.term}</dt>
              <dd className="mt-1 text-[#2A1A12]">{item.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </ModalFrame>
  );
}

export function CultureModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalFrame title="Wadi dari Kalimantan" onClose={onClose}>
      <ul className="space-y-3 list-disc pl-5">
        {FAKTA_BUDAYA.map((fact, idx) => (
          <li key={idx}>{fact}</li>
        ))}
      </ul>
    </ModalFrame>
  );
}

export function SumberModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalFrame title="Sumber" onClose={onClose}>
      <ol className="space-y-4">
        {DAFTAR_SUMBER.map((item) => (
          <li key={item.nomor} className="pb-3 border-b border-[#DCC9AB] last:border-b-0">
            <p className="font-semibold text-[#2A1A12]">
              ({item.nomor}) {item.sitasi}
            </p>
            {item.doi && <p className="text-sm text-[#5C4336] mt-0.5 tabular-nums">{item.doi}</p>}
            <p className="text-sm text-[#5C4336] mt-0.5">Keterangan: {item.keterangan}.</p>
          </li>
        ))}
      </ol>
      <p className="pt-2 border-t border-[#DCC9AB] text-sm text-[#5C4336]">
        Sumber data dan penjelasan disusun untuk pembelajaran IPA SMP kelas 9.
      </p>
    </ModalFrame>
  );
}

export function ResearchLogModal({
  logs,
  onClose,
}: {
  logs: ResearchLogEntry[];
  onClose: () => void;
}) {
  return (
    <ModalFrame title="Buku Riset" onClose={onClose}>
      {logs.length === 0 ? (
        <p className="text-[#5C4336]">
          Belum ada catatan. Buka hari ke-7 sampai ke-10 di Ruang Riset untuk mencatat data otomatis.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse tabular-nums">
            <thead>
              <tr className="border-b-2 border-[#B89E7A] text-left">
                <th className="py-2 pr-2 font-bold">Garam</th>
                <th className="py-2 px-2 font-bold">Hari</th>
                <th className="py-2 px-2 font-bold">Aroma</th>
                <th className="py-2 px-2 font-bold">Rasa</th>
                <th className="py-2 pl-2 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCC9AB]">
              {logs.map((row) => (
                <tr key={row.key}>
                  <td className="py-2 pr-2 whitespace-nowrap font-semibold">
                    {row.salt.replace('.', ',')}%
                  </td>
                  <td className="py-2 px-2 whitespace-nowrap">{row.day}</td>
                  <td className="py-2 px-2">{row.aroma}</td>
                  <td className="py-2 px-2">{row.rasa}</td>
                  <td className="py-2 pl-2 whitespace-nowrap">
                    <StatusLabel status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ModalFrame>
  );
}

/**
 * Full 2D accessible fallback when WebGL is unavailable or context is lost.
 * Keeps experiments, official data table, and full 8-question quiz functional.
 */
export function Fallback2DView({
  onOpenSources,
}: {
  onOpenSources: () => void;
}) {
  const [salt, setSalt] = useState<SaltLevel>('7.5');
  const [day, setDay] = useState(7);
  const [answers, setAnswers] = useState<Record<number, QuizOptionKey>>({});
  const dayData = getResearchDayData(salt, day);
  const score = getQuizScore(answers);

  return (
    <div className="h-screen w-full overflow-y-auto bg-[#FBF3E4] text-[#2A1A12] p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6 pb-16">
        <header className="border-b border-[#D3BE9E] pb-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Rahasia Wadi 3D (Versi 2D)</h1>
            <p className="text-base text-[#5C4336] mt-1">
              Grafik 3D tidak tersedia di perangkat ini. Kamu tetap bisa melihat data percobaan dan mengerjakan kuis.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSources}
            className="min-h-[48px] px-4 py-2 rounded-lg bg-[#EFE2CA] font-semibold cursor-pointer"
          >
            Sumber
          </button>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Percobaan Wadi</h2>
          <div className="flex flex-wrap gap-2">
            {SALT_LEVELS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSalt(s)}
                className={`min-h-[48px] px-4 rounded-lg font-semibold border cursor-pointer ${
                  salt === s
                    ? 'bg-[#D9A441] text-[#2A1A12] border-[#B68425]'
                    : 'bg-[#F5E8D2] border-[#D3BE9E]'
                }`}
              >
                Garam {s.replace('.', ',')}%
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="fallback-day" className="block font-semibold mb-1 tabular-nums">
              Hari ke-{day}
            </label>
            <input
              id="fallback-day"
              type="range"
              min={1}
              max={10}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="wadi-slider"
            />
          </div>
          <div className="p-4 rounded-lg bg-[#EFE2CA] space-y-2">
            {dayData.kind === 'no-measurement' ? (
              <p className="font-semibold">{dayData.notice}</p>
            ) : (
              <>
                <p>Aroma: <strong>{dayData.aromaRasa.aroma}</strong></p>
                <p>Rasa: <strong>{dayData.aromaRasa.rasa}</strong></p>
                <p className="flex items-center gap-2">Status: <StatusLabel status={dayData.aromaRasa.status} /></p>
                {dayData.kind === 'aroma-only' && (
                  <p className="text-sm text-[#5C4336]">{dayData.notice}</p>
                )}
              </>
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold">Data Laboratorium Hari ke-7</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse tabular-nums">
              <thead>
                <tr className="border-b-2 border-[#B89E7A] text-left">
                  <th className="py-2 pr-2">Sampel</th>
                  <th className="py-2 px-2">pH</th>
                  <th className="py-2 px-2">Air (%)</th>
                  <th className="py-2 px-2">Protein (%)</th>
                  <th className="py-2 px-2">Lemak (%)</th>
                  <th className="py-2 px-2">Garam (%)</th>
                  <th className="py-2 pl-2">Bakteri / g</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCC9AB]">
                {(['segar', '5', '7.5', '10'] as const).map((k) => {
                  const row = DATA_WADI_RESMI.laboratoriumHari7[k];
                  return (
                    <tr key={k}>
                      <td className="py-2 pr-2 font-semibold whitespace-nowrap">
                        {k === 'segar' ? 'Ikan segar' : `${k.replace('.', ',')}%`}
                      </td>
                      <td className="py-2 px-2">{formatIdNumber(row.pH, 2)}</td>
                      <td className="py-2 px-2">{formatIdNumber(row.airPersen, 2)}</td>
                      <td className="py-2 px-2">{formatIdNumber(row.proteinPersen, 2)}</td>
                      <td className="py-2 px-2">{formatIdNumber(row.lemakPersen, 2)}</td>
                      <td className="py-2 px-2">{formatIdNumber(row.garamPersen, 2)}</td>
                      <td className="py-2 pl-2 whitespace-nowrap">{row.bakteriAsamLaktatPerGram}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-[#5C4336]">
            <strong>Ikan segar</strong> adalah pembanding tanpa garam dan tanpa fermentasi. {CATATAN_PH_WAJIB}
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Kuis ({score.correct} / {score.total})</h2>
          {SOAL_KUIS.map((q) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="p-4 rounded-lg bg-[#F5E8D2] border border-[#D3BE9E] space-y-2">
                <p className="font-semibold">
                  {q.id}. {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                      className={`w-full min-h-[48px] text-left px-3 py-2 rounded-lg border cursor-pointer ${
                        chosen === opt.key
                          ? 'bg-[#D9A441] border-[#B68425] font-semibold'
                          : 'bg-[#FBF3E4] border-[#D3BE9E]'
                      }`}
                    >
                      {opt.key}. {opt.text}
                    </button>
                  ))}
                </div>
                {chosen && (
                  <p className="text-sm pt-1">
                    <strong>{chosen === q.correctKey ? 'Benar.' : `Kunci: ${q.correctKey}.`}</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </section>

        <p className="text-sm text-[#5C4336] border-t border-[#D3BE9E] pt-4">
          {PERINGATAN_SIMULASI}
        </p>
      </div>
    </div>
  );
}
