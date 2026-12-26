import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { GLOSARIUM, type AromaStatus, type GlossaryEntry } from '../data/wadiData';

const ALL_PATTERNS = GLOSARIUM.flatMap((entry) =>
  entry.patterns.map((p) => ({ pattern: p, entry })),
).sort((a, b) => b.pattern.length - a.pattern.length);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const TERM_REGEX = new RegExp(
  `\\b(${ALL_PATTERNS.map((p) => escapeRegex(p.pattern)).join('|')})\\b`,
  'gi',
);

/**
 * Renders Indonesian prose where glossary terms from "Arti istilah"
 * can be tapped/clicked to inspect their exact definition.
 */
export function GlossaryText({
  text,
  onSelectTerm,
  className = '',
}: {
  text: string;
  onSelectTerm: (entry: GlossaryEntry) => void;
  className?: string;
}) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  TERM_REGEX.lastIndex = 0;
  while ((match = TERM_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const matchedStr = match[0];
    const found = ALL_PATTERNS.find(
      (p) => p.pattern.toLowerCase() === matchedStr.toLowerCase(),
    );
    if (found) {
      parts.push(
        <button
          key={`${match.index}-${matchedStr}`}
          type="button"
          onClick={() => onSelectTerm(found.entry)}
          className="inline font-semibold underline decoration-[#A8512F] decoration-2 underline-offset-2 text-[#2A1A12] hover:bg-[#D9A441]/30 rounded px-0.5 cursor-pointer"
          aria-label={`Lihat arti istilah ${found.entry.term}`}
        >
          {matchedStr}
        </button>,
      );
    } else {
      parts.push(matchedStr);
    }
    lastIndex = match.index + matchedStr.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <span className={className}>{parts}</span>;
}

/**
 * Dual-coded status indicator (always icon + word, never color alone).
 */
export function StatusLabel({ status }: { status: AromaStatus | string }) {
  if (status === 'Khas') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-[#2A4D30]">
        <CheckCircle2 className="w-4 h-4 shrink-0 text-[#3F6B45]" aria-hidden="true" />
        <span>Khas</span>
      </span>
    );
  }
  if (status === 'Menyengat') {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-[#6E4D08]">
        <AlertTriangle className="w-4 h-4 shrink-0 text-[#C28A1E]" aria-hidden="true" />
        <span>Menyengat</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A1E32]">
      <XCircle className="w-4 h-4 shrink-0 text-[#A32E43]" aria-hidden="true" />
      <span>Busuk</span>
    </span>
  );
}
