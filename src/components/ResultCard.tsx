import Image from 'next/image';
import Link from 'next/link';
import { parseISO, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Match, Pronostic } from '@/lib/types';

interface ResultCardProps {
    match: Match;
    pronostic?: Pronostic | null;
}

function TeamLogo({ src, alt }: { src: string | null; alt: string }) {
    if (!src) {
        return (
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-black text-gray-300 flex-shrink-0">
                {alt.slice(0, 2).toUpperCase()}
            </div>
        );
    }
    return (
        <div className="relative w-8 h-8 flex-shrink-0">
            <Image src={src} alt={alt} fill className="object-contain drop-shadow-md" unoptimized />
        </div>
    );
}

export default function ResultCard({ match, pronostic }: ResultCardProps) {
    const isLive = match.status === 'IN_PLAY' || match.status === 'PAUSED';
    const isFinished = match.status === 'FINISHED';
    const matchDate = parseISO(match.match_date);

    return (
        <Link href={`/match/${match.id}`} className="block">
            <div className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl overflow-hidden transition-colors">

                {/* Top row: home | score | away */}
                <div className="flex items-center gap-3 px-4 py-3">

                    {/* Home team */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        <TeamLogo src={match.home_logo} alt={match.home_team} />
                        <span className="text-sm font-bold text-gray-100 truncate">
                            {match.home_team}
                        </span>
                    </div>

                    {/* Score center */}
                    <div className="flex flex-col items-center flex-shrink-0 px-1">
                        {isLive ? (
                            <>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                    <span className="text-2xl font-black text-green-400 tabular-nums tracking-tight">
                                        {match.home_score ?? 0} : {match.away_score ?? 0}
                                    </span>
                                </div>
                                <span className="text-[10px] font-semibold text-green-500 uppercase tracking-wider mt-0.5">
                                    {match.status === 'PAUSED' ? 'Mi-temps' : 'En direct'}
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="text-2xl font-black text-white tabular-nums tracking-tight">
                                    {match.home_score ?? '?'} : {match.away_score ?? '?'}
                                </span>
                                <span className="text-[10px] text-gray-500 mt-0.5">
                                    {format(matchDate, 'HH:mm', { locale: fr })}
                                </span>
                            </>
                        )}
                    </div>

                    {/* Away team */}
                    <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                        <span className="text-sm font-bold text-gray-100 truncate text-right">
                            {match.away_team}
                        </span>
                        <TeamLogo src={match.away_logo} alt={match.away_team} />
                    </div>
                </div>

                {/* Bottom: pronostic bar */}
                <div className="border-t border-gray-800 px-4 py-2 flex items-center gap-3 min-h-[36px]">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-600 flex-shrink-0">
                        Mon prono
                    </span>
                    {pronostic ? (
                        <span className="text-[12px] text-violet-300 font-medium truncate">
                            {pronostic.comment}
                        </span>
                    ) : (
                        <span className="text-[11px] text-gray-700 italic">—</span>
                    )}
                </div>
            </div>
        </Link>
    );
}
