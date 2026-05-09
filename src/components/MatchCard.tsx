import Link from 'next/link';
import Image from 'next/image';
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
      <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-400 flex-shrink-0">
        {alt.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <div className="relative w-8 h-8 flex-shrink-0">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-contain"
        unoptimized
      />
    </div>
  );
}

function MatchStatus({ status, homeScore, awayScore, date }: {
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  date: string;
}) {
  const matchDate = parseISO(date);

  if (status === 'FINISHED') {
    return (
      <div className="text-center flex-shrink-0">
        <div className="text-white font-black text-xl leading-none">
          {homeScore ?? '?'} – {awayScore ?? '?'}
        </div>
        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mt-1 block">
          Terminé
        </span>
      </div>
    );
  }

  if (status === 'IN_PLAY' || status === 'PAUSED') {
    return (
      <div className="text-center flex-shrink-0">
        <div className="text-violet-400 font-black text-xl leading-none animate-pulse">
          {homeScore ?? 0} – {awayScore ?? 0}
        </div>
        <span className="text-[10px] font-semibold text-violet-500 uppercase tracking-wider mt-1 block">
          En direct
        </span>
      </div>
    );
  }

  if (status === 'POSTPONED') {
    return (
      <div className="text-center flex-shrink-0">
        <span className="text-[11px] font-semibold text-yellow-500 uppercase tracking-wider">
          Reporté
        </span>
      </div>
    );
  }

  return (
    <div className="text-center flex-shrink-0">
      <div className="text-white font-bold text-base leading-none">
        {format(matchDate, 'HH:mm')}
      </div>
      <span className="text-[10px] font-medium text-gray-500 mt-1 block">
        {format(matchDate, 'z', { locale: fr })}
      </span>
    </div>
  );
}

export default function MatchCard({ match, pronostic }: MatchCardProps) {
  return (
    <Link
      href={`/match/${match.id}`}
      className="group flex items-center gap-3 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-violet-800/50 rounded-xl px-4 py-3 transition-all duration-150 cursor-pointer"
    >
      {/* Home team */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <TeamLogo src={match.home_logo} alt={match.home_team} />
        <span className="text-sm font-semibold text-gray-100 truncate group-hover:text-white transition-colors">
          {match.home_team}
        </span>
      </div>

      {/* Score / Time */}
      <MatchStatus
        status={match.status}
        homeScore={match.home_score}
        awayScore={match.away_score}
        date={match.match_date}
      />

      {/* Away team */}
      <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
        <span className="text-sm font-semibold text-gray-100 truncate text-right group-hover:text-white transition-colors">
          {match.away_team}
        </span>
        <TeamLogo src={match.away_logo} alt={match.away_team} />
      </div>

      {/* Pronostic indicator */}
      {pronostic && (
        <div className="ml-1 flex-shrink-0">
          <div
            className="w-2 h-2 rounded-full bg-violet-500"
            title="Pronostic enregistré"
          />
        </div>
      )}
    </Link>
  );
}
