import Image from 'next/image';
import Link from 'next/link';
import MatchCard from '@/components/MatchCard';
import type { Match, PronosticsByMatchId } from '@/lib/types';

interface MatchListProps {
  matches: Match[];
  pronostics: PronosticsByMatchId;
}

function groupByCompetition(matches: Match[]) {
  const map = new Map<string, { name: string; code: string; logoUrl: string | null; matches: Match[] }>();
  for (const m of matches) {
    const key = m.competition_code;
    if (!map.has(key)) {
      map.set(key, {
        name: m.competition_name,
        code: m.competition_code,
        logoUrl: null,
        matches: [],
      });
    }
    map.get(key)!.matches.push(m);
  }
  return [...map.values()];
}

const COMPETITION_EMOJIS: Record<string, string> = {
  CL: '🏆',
  FL1: '🇫🇷',
  PL: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  BL1: '🇩🇪',
  SA: '🇮🇹',
  PD: '🇪🇸',
};

export default function MatchList({ matches, pronostics }: MatchListProps) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="text-5xl mb-4">⚽</div>
        <p className="text-gray-400 text-base font-medium">Aucun match ce jour-là</p>
        <p className="text-gray-600 text-sm mt-1">Sélectionnez une autre date</p>
      </div>
    );
  }

  const groups = groupByCompetition(matches);

  return (
    <div className="space-y-6 px-4 mt-4">
      {groups.map((group) => {
        const pronosticCount = group.matches.filter((m) => pronostics[m.id]).length;
        return (
          <section key={group.code}>
            {/* Competition header */}
            <Link
              href={`/competition/${group.code}`}
              className="flex items-center gap-2 mb-3 group"
            >
              <span className="text-lg">{COMPETITION_EMOJIS[group.code] || '🌍'}</span>
              <span className="text-xs font-bold uppercase tracking-widest text-violet-400 group-hover:text-violet-300 transition-colors">
                {group.name}
              </span>
              {pronosticCount > 0 && (
                <span className="ml-auto text-[10px] font-semibold text-violet-500 bg-violet-500/10 px-2 py-0.5 rounded-full">
                  {pronosticCount}/{group.matches.length} pronostiqués
                </span>
              )}
              <span className="ml-auto text-gray-600 group-hover:text-gray-400 transition-colors text-sm">
                →
              </span>
            </Link>

            {/* Matches */}
            <div className="space-y-2">
              {group.matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  pronostic={pronostics[match.id] ?? null}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
