import MatchTabs from '@/components/MatchTabs';
import type { Match, PronosticsByMatchId } from '@/lib/types';

interface MatchListProps {
  matches: Match[];
  pronostics: PronosticsByMatchId;
}

export default function MatchList({ matches, pronostics }: MatchListProps) {
  return <MatchTabs matches={matches} pronostics={pronostics} />;
}
