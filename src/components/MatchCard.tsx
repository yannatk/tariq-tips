'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Match, Pronostic } from '@/lib/types';

interface MatchCardProps {
  match: Match;
  pronostic?: Pronostic | null;
}

function TeamLogo({ src, alt }: { src: string | null; alt: string }) {
  if (!src) {
    return (
      <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-sm font-black text-gray-300">
        {alt.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <div className="relative w-12 h-12">
      <Image src={src} alt={alt} fill className="object-contain drop-shadow-md" unoptimized />
    </div>
  );
}

function MatchInfo({
  status,
  homeScore,
  awayScore,
  date,
}: {
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  date: string;
}) {
  const matchDate = parseISO(date);

  if (status === 'FINISHED') {
    return (
      <span className="text-[11px] text-gray-500">
        Terminé · <span className="font-semibold text-gray-400">{homeScore ?? '?'}–{awayScore ?? '?'}</span>
      </span>
    );
  }
  if (status === 'IN_PLAY' || status === 'PAUSED') {
    return (
      <span className="text-[11px] font-semibold text-green-400 animate-pulse">
        ● En direct · {homeScore ?? 0}–{awayScore ?? 0}
      </span>
    );
  }
  if (status === 'POSTPONED') {
    return <span className="text-[11px] text-yellow-500 font-medium">Reporté</span>;
  }
  if (status === 'CANCELLED') {
    return <span className="text-[11px] text-red-500 font-medium">Annulé</span>;
  }
  return (
    <span className="text-[11px] text-gray-400 font-medium">
      {format(matchDate, 'HH:mm', { locale: fr })}
    </span>
  );
}

const LOCKED_STATUSES = new Set(['IN_PLAY', 'PAUSED', 'FINISHED', 'CANCELLED', 'SUSPENDED']);

export default function MatchCard({ match, pronostic: initialPronostic }: MatchCardProps) {
  const router = useRouter();
  const isLocked = LOCKED_STATUSES.has(match.status);
  const [pronostic, setPronostic] = useState<Pronostic | null>(initialPronostic ?? null);
  const [editing, setEditing] = useState(false);
  const [comment, setComment] = useState(initialPronostic?.comment ?? '');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function handleSave() {
    const trimmed = comment.trim();
    if (!trimmed) {
      setEditing(false);
      return;
    }
    setSaving(true);
    setSaveError(false);
    try {
      const res = await fetch('/api/pronostics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ match_id: match.id, comment: trimmed }),
      });
      if (res.ok) {
        const data: Pronostic = await res.json();
        setPronostic(data);
        setComment(data.comment);
        setEditing(false);
        router.refresh();
      } else {
        setSaveError(true);
      }
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  function handleStartEdit() {
    setEditing(true);
    setTimeout(() => textareaRef.current?.focus(), 30);
  }

  function handleCancel() {
    setComment(pronostic?.comment ?? '');
    setSaveError(false);
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  }

  function handleCardClick() {
    if (!isLocked && !editing) handleStartEdit();
  }

  return (
    <div
      className={`bg-gray-900 border rounded-xl overflow-hidden transition-colors ${!isLocked
        ? 'border-gray-800 cursor-pointer hover:border-violet-800/60'
        : 'border-gray-800'
        }`}
      onClick={handleCardClick}
    >
      {/* Main row: home | prono | away */}
      <div className="flex items-stretch min-h-[96px]">

        {/* Home team */}
        <div className="flex flex-col items-center justify-center gap-2 flex-1 min-w-0 px-3 py-4">
          <TeamLogo src={match.home_logo} alt={match.home_team} />
          <span className="text-[11px] font-semibold text-gray-200 text-center leading-tight line-clamp-2 px-1">
            {match.home_team}
          </span>
        </div>

        {/* CENTER: Pronostic zone — stopPropagation to prevent card onClick from firing on mouseup after save */}
        <div
          className="flex flex-col items-center justify-center w-[144px] flex-shrink-0 border-x border-gray-800 px-2 py-3"
          onClick={(e) => e.stopPropagation()}
        >
          {isLocked ? (
            /* ── Match en cours ou terminé : lecture seule ── */
            <div className="w-full text-center">
              <MatchInfo
                status={match.status}
                homeScore={match.home_score}
                awayScore={match.away_score}
                date={match.match_date}
              />
              {pronostic && (
                <div className="mt-2 bg-violet-600/10 border border-violet-800/40 rounded-lg px-2 py-1.5">
                  <p className="text-[10px] text-violet-300 leading-relaxed line-clamp-3 text-left">
                    {pronostic.comment}
                  </p>
                </div>
              )}
            </div>
          ) : editing ? (
            /* ── Edit mode ── */
            <div className="w-full flex flex-col gap-1.5">
              <textarea
                ref={textareaRef}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={handleKeyDown}
                placeholder="Ton pronostic…"
                rows={3}
                maxLength={300}
                className="w-full bg-gray-800 border border-violet-600 rounded-lg px-2 py-1.5 text-[11px] text-gray-100 placeholder-gray-600 outline-none resize-none leading-relaxed"
              />
              <div className="flex gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); handleCancel(); }}
                  className="flex-1 py-1 rounded text-[10px] text-gray-500 hover:text-gray-300 transition-colors"
                >
                  ✕ Annuler
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleSave(); }}
                  disabled={saving || !comment.trim()}
                  className="flex-1 py-1 rounded bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-bold disabled:opacity-40 transition-colors"
                >
                  {saving ? '…' : '✓ OK'}
                </button>
              </div>
              <p className="text-[9px] text-gray-700 text-center">⌘↵ pour sauver · Échap pour annuler</p>
              {saveError && (
                <p className="text-[9px] text-red-400 text-center">Erreur lors de la sauvegarde</p>
              )}
            </div>
          ) : pronostic ? (
            /* ── Pronostic affiché ── */
            <button onClick={handleStartEdit} className="w-full group text-center">
              <div className="bg-violet-600/10 border border-violet-700/50 rounded-lg px-2 py-2 group-hover:border-violet-500/80 group-hover:bg-violet-600/15 transition-all">
                <p className="text-[11px] text-violet-100 leading-relaxed line-clamp-4 text-left">
                  {pronostic.comment}
                </p>
              </div>
              <span className="text-[9px] text-gray-700 group-hover:text-violet-400 transition-colors mt-1 block">
                ✏ Modifier
              </span>
            </button>
          ) : (
            /* ── Pas encore de pronostic ── */
            <button onClick={handleStartEdit} className="w-full flex flex-col items-center gap-2 group">
              <MatchInfo
                status={match.status}
                homeScore={match.home_score}
                awayScore={match.away_score}
                date={match.match_date}
              />
              <div className="w-full border border-dashed border-gray-700 group-hover:border-violet-600 rounded-lg py-2.5 px-1 transition-colors">
                <span className="text-[10px] text-gray-600 group-hover:text-violet-400 transition-colors block text-center">
                  + Pronostic
                </span>
              </div>
            </button>
          )}
        </div>

        {/* Away team */}
        <div className="flex flex-col items-center justify-center gap-2 flex-1 min-w-0 px-3 py-4">
          <TeamLogo src={match.away_logo} alt={match.away_team} />
          <span className="text-[11px] font-semibold text-gray-200 text-center leading-tight line-clamp-2 px-1">
            {match.away_team}
          </span>
        </div>
      </div>

      {/* Bottom info bar */}
      <div className="border-t border-gray-800 px-3 py-1.5 flex items-center justify-between">
        <MatchInfo
          status={match.status}
          homeScore={match.home_score}
          awayScore={match.away_score}
          date={match.match_date}
        />
        <Link
          href={`/match/${match.id}`}
          className="text-[10px] text-gray-700 hover:text-violet-400 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          Détail →
        </Link>
      </div>
    </div>
  );
}
