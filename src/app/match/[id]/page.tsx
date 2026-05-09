import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import PronosticForm from '@/components/PronosticForm';
import { getMatchById, getPronosticByMatchId } from '@/lib/data';

interface MatchPageProps {
  params: Promise<{ id: string }>;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  SCHEDULED: { label: 'Programmé', color: 'text-gray-400' },
  TIMED: { label: 'Programmé', color: 'text-gray-400' },
  IN_PLAY: { label: 'En direct', color: 'text-green-400' },
  PAUSED: { label: 'Mi-temps', color: 'text-yellow-400' },
  FINISHED: { label: 'Terminé', color: 'text-gray-500' },
  POSTPONED: { label: 'Reporté', color: 'text-yellow-500' },
  CANCELLED: { label: 'Annulé', color: 'text-red-500' },
  SUSPENDED: { label: 'Suspendu', color: 'text-red-400' },
};

function TeamDisplay({ name, logo }: { name: string; logo: string | null }) {
  return (
    <div className="flex flex-col items-center gap-3 flex-1">
      {logo ? (
        <div className="relative w-16 h-16">
          <Image src={logo} alt={name} fill className="object-contain drop-shadow-lg" unoptimized />
        </div>
      ) : (
        <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-xl font-black text-gray-300">
          {name.slice(0, 2).toUpperCase()}
        </div>
      )}
      <span className="text-sm font-bold text-white text-center leading-tight px-2">{name}</span>
    </div>
  );
}

export default async function MatchPage({ params }: MatchPageProps) {
  const { id } = await params;
  const matchId = parseInt(id, 10);

  if (isNaN(matchId)) notFound();

  const [match, pronostic] = await Promise.all([
    getMatchById(matchId),
    getPronosticByMatchId(matchId),
  ]);

  if (!match) notFound();

  const matchDate = parseISO(match.match_date);
  const statusInfo = STATUS_LABELS[match.status] || { label: match.status, color: 'text-gray-400' };
  const isLive = match.status === 'IN_PLAY' || match.status === 'PAUSED';
  const isFinished = match.status === 'FINISHED';
  const hasScore = match.home_score !== null && match.away_score !== null;

  return (
    <div className="px-4 py-6">
      {/* Back */}
      <Link
        href="/"
        className="text-xs text-gray-500 hover:text-gray-300 transition-colors inline-flex items-center gap-1 mb-4"
      >
        ← Retour
      </Link>

      {/* Competition badge */}
      <div className="flex items-center gap-2 mb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full">
          {match.competition_name}
        </span>
      </div>

      {/* Match card */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-5">
        {/* Status */}
        <div className="text-center mb-4">
          <span className={`text-xs font-semibold uppercase tracking-widest ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        {/* Teams */}
        <div className="flex items-center gap-4">
          <TeamDisplay name={match.home_team} logo={match.home_logo} />

          {/* Score / Time */}
          <div className="flex flex-col items-center flex-shrink-0 px-2">
            {(isFinished || isLive) && hasScore ? (
              <div className={`text-4xl font-black tracking-tighter ${isLive ? 'text-violet-400' : 'text-white'}`}>
                {match.home_score} – {match.away_score}
              </div>
            ) : (
              <div className="text-2xl font-black text-white">
                {format(matchDate, 'HH:mm')}
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1 text-center">
              {format(matchDate, 'EEEE d MMMM yyyy', { locale: fr })}
            </div>
          </div>

          <TeamDisplay name={match.away_team} logo={match.away_logo} />
        </div>
      </div>

      {/* Pronostic form */}
      <PronosticForm matchId={matchId} initialPronostic={pronostic} />

      {/* Previous pronostic display */}
      {pronostic && (
        <div className="mt-4 bg-gray-900/50 border border-violet-800/30 rounded-xl px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-500 mb-1">
            Dernier pronostic — {format(parseISO(pronostic.updated_at), 'd MMM yyyy à HH:mm', { locale: fr })}
          </p>
          <p className="text-sm text-gray-300 whitespace-pre-wrap">{pronostic.comment}</p>
        </div>
      )}
    </div>
  );
}
