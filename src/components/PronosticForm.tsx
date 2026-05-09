'use client';

import { useState } from 'react';
import type { Pronostic } from '@/lib/types';

interface PronosticFormProps {
  matchId: number;
  initialPronostic?: Pronostic | null;
}

export default function PronosticForm({ matchId, initialPronostic }: PronosticFormProps) {
  const [comment, setComment] = useState(initialPronostic?.comment ?? '');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saved, setSaved] = useState<Pronostic | null>(initialPronostic ?? null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;

    setStatus('saving');
    try {
      const res = await fetch('/api/pronostics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ match_id: matchId, comment: comment.trim() }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Erreur serveur');
      }

      const data: Pronostic = await res.json();
      setSaved(data);
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 2500);
    } catch {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-violet-400 text-lg">📝</span>
        <h2 className="text-sm font-bold uppercase tracking-widest text-violet-400">
          Mon pronostic
        </h2>
        {saved && (
          <span className="ml-auto text-[10px] font-semibold text-violet-500 bg-violet-500/10 px-2 py-0.5 rounded-full">
            Enregistré
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ton analyse, ton feeling, ton pick... (ex: Real Madrid dominant, cote @1.85 ✅)"
          rows={4}
          maxLength={1000}
          className="w-full bg-gray-800 border border-gray-700 focus:border-violet-600 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-500 outline-none resize-none transition-colors"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-gray-600">{comment.length}/1000</span>

          <button
            type="submit"
            disabled={!comment.trim() || status === 'saving'}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-150 ${
              status === 'saved'
                ? 'bg-green-600 text-white'
                : status === 'error'
                ? 'bg-red-600/80 text-white'
                : 'bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40 disabled:cursor-not-allowed'
            }`}
          >
            {status === 'saving'
              ? 'Enregistrement…'
              : status === 'saved'
              ? '✓ Sauvegardé !'
              : status === 'error'
              ? 'Erreur — réessayer'
              : saved
              ? 'Mettre à jour'
              : 'Sauvegarder'}
          </button>
        </div>
      </form>
    </div>
  );
}
