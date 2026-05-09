import { format, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MatchCard from '@/components/MatchCard';
import { getMatchesByCompetition, getPronosticsByMatchIds } from '@/lib/data';
import type { Match } from '@/lib/types';

interface CompetitionPageProps {
  params: Promise<{ code: string }>;
}

const COMPETITION_NAMES: Record<string, string> = {
  CL: '🏆 UEFA Champions League',
  FL1: '🇫🇷 Ligue 1',
  PL: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League',
  BL1: '🇩🇪 Bundesliga',
  SA: '🇮🇹 Serie A',
  PD: '🇪🇸 La Liga',
};

function groupByDate(matches: Match[]) {
  const map = new Map<string, Match[]>();
  for (const m of matches) {
    const day = m.match_date.split('T')[0];
    if (!map.has(day)) map.set(day, []);
    map.get(day)!.push(m);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export default async function CompetitionPage({ params }: CompetitionPageProps) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  if (!COMPETITION_NAMES[upperCode]) notFound();

  const today = format(new Date(), 'yyyy-MM-dd');
  const in14days = format(addDays(new Date(), 14), 'yyyy-MM-dd');

  const matches = await getMatchesByCompetition(upperCode, today, in14days);
  const pronostics = await getPronosticsByMatchIds(matches.map((m) => m.id));
  const grouped = groupByDate(matches);

  const pronosticCount = matches.filter((m) => pronostics[m.id]).length;

  return (
    <div className="px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <Link href="/" className="text-xs text-gray-500 hover:text-gray-300 transition-colors mb-3 inline-flex items-center gap-1">
          ← Retour
        </Link>
        <h1 className="text-xl font-black text-white mt-1">
          {COMPETITION_NAMES[upperCode]}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Prochains matchs — 14 jours
          {pronosticCount > 0 && (
            <span className="ml-2 text-violet-400">
              · {pronosticCount} pronostiqué{pronosticCount > 1 ? 's' : ''}
            </span>
          )}
        </p>
      </div>

      {/* Match list grouped by date */}
      {grouped.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">📅</div>
          <p className="text-gray-400">Aucun match programmé dans les 14 prochains jours</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([day, dayMatches]) => {
            const date = new Date(day + 'T12:00:00');
            return (
              <section key={day}>
                <Link
                  href={`/?date=${day}`}
                  className="text-xs font-bold uppercase tracking-widest text-violet-400 hover:text-violet-300 transition-colors mb-3 inline-block"
                >
                  {format(date, 'EEEE d MMMM', { locale: fr })}
                </Link>
                <div className="space-y-2">
                  {dayMatches.map((match) => (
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
      )}
    </div>
  );
}
