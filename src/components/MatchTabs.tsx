'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MatchCard from '@/components/MatchCard';
import ResultCard from '@/components/ResultCard';
import type { Match, PronosticsByMatchId } from '@/lib/types';

interface MatchTabsProps {
    matches: Match[];
    pronostics: PronosticsByMatchId;
}

const RESULT_STATUSES = new Set(['IN_PLAY', 'PAUSED', 'FINISHED']);

const COMPETITION_EMOJIS: Record<string, string> = {
    CL: '🏆',
    FL1: '🇫🇷',
    PL: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    BL1: '🇩🇪',
    SA: '🇮🇹',
    PD: '🇪🇸',
};

function groupByCompetition(matches: Match[]) {
    const map = new Map<string, { name: string; code: string; matches: Match[] }>();
    for (const m of matches) {
        const key = m.competition_code;
        if (!map.has(key)) {
            map.set(key, { name: m.competition_name, code: m.competition_code, matches: [] });
        }
        map.get(key)!.matches.push(m);
    }
    return [...map.values()];
}

function EmptyState({ tab }: { tab: 'upcoming' | 'results' }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center px-4">
            <div className="text-4xl mb-3">{tab === 'upcoming' ? '📅' : '⏳'}</div>
            <p className="text-gray-400 text-sm font-medium">
                {tab === 'upcoming' ? 'Aucun match à venir ce jour-là' : 'Aucun résultat pour ce jour'}
            </p>
        </div>
    );
}

function CompetitionSection({
    group,
    tab,
    pronostics,
}: {
    group: ReturnType<typeof groupByCompetition>[number];
    tab: 'upcoming' | 'results';
    pronostics: PronosticsByMatchId;
}) {
    return (
        <section>
            <Link
                href={`/competition/${group.code}`}
                className="flex items-center gap-2 mb-3 group"
            >
                <span className="text-lg">{COMPETITION_EMOJIS[group.code] || '🌍'}</span>
                <span className="text-xs font-bold uppercase tracking-widest text-violet-400 group-hover:text-violet-300 transition-colors">
                    {group.name}
                </span>
                <span className="ml-auto text-gray-600 group-hover:text-gray-400 transition-colors text-sm">→</span>
            </Link>
            <div className="space-y-2">
                {group.matches.map((match) =>
                    tab === 'results' ? (
                        <ResultCard
                            key={match.id}
                            match={match}
                            pronostic={pronostics[match.id] ?? null}
                        />
                    ) : (
                        <MatchCard
                            key={match.id}
                            match={match}
                            pronostic={pronostics[match.id] ?? null}
                        />
                    )
                )}
            </div>
        </section>
    );
}

export default function MatchTabs({ matches, pronostics }: MatchTabsProps) {
    const upcoming = matches.filter((m) => !RESULT_STATUSES.has(m.status));
    const results = matches.filter((m) => RESULT_STATUSES.has(m.status));

    const defaultTab = results.length > 0 ? 'results' : 'upcoming';
    const [tab, setTab] = useState<'upcoming' | 'results'>(defaultTab);

    // Reset tab whenever the match data changes (new date selected)
    useEffect(() => {
        setTab(results.length > 0 ? 'results' : 'upcoming');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [matches]);

    const upcomingGroups = groupByCompetition(upcoming);
    const resultGroups = groupByCompetition(results);

    if (matches.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="text-5xl mb-4">⚽</div>
                <p className="text-gray-400 text-base font-medium">Aucun match ce jour-là</p>
                <p className="text-gray-600 text-sm mt-1">Sélectionnez une autre date</p>
            </div>
        );
    }

    return (
        <div>
            {/* Tabs */}
            <div className="flex gap-1 px-4 mt-4 mb-5">
                <button
                    onClick={() => setTab('upcoming')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === 'upcoming'
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/30'
                        : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
                        }`}
                >
                    À venir
                    {upcoming.length > 0 && (
                        <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${tab === 'upcoming' ? 'bg-white/20 text-white' : 'bg-gray-800 text-gray-500'
                            }`}>
                            {upcoming.length}
                        </span>
                    )}
                </button>

                <button
                    onClick={() => setTab('results')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === 'results'
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/30'
                        : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
                        }`}
                >
                    Résultats
                    {results.length > 0 && (
                        <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${tab === 'results' ? 'bg-white/20 text-white' : 'bg-gray-800 text-gray-500'
                            }`}>
                            {results.length}
                        </span>
                    )}
                </button>
            </div>

            {/* Content */}
            <div className="space-y-6 px-4">
                {tab === 'upcoming' ? (
                    upcomingGroups.length === 0 ? (
                        <EmptyState tab="upcoming" />
                    ) : (
                        upcomingGroups.map((group) => (
                            <CompetitionSection
                                key={group.code}
                                group={group}
                                tab="upcoming"
                                pronostics={pronostics}
                            />
                        ))
                    )
                ) : (
                    resultGroups.length === 0 ? (
                        <EmptyState tab="results" />
                    ) : (
                        resultGroups.map((group) => (
                            <CompetitionSection
                                key={group.code}
                                group={group}
                                tab="results"
                                pronostics={pronostics}
                            />
                        ))
                    )
                )}
            </div>
        </div>
    );
}
