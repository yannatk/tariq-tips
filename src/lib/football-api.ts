const API_BASE = 'https://api.football-data.org/v4';

function getApiKey(): string {
  const key = process.env.FOOTBALL_DATA_API_KEY;
  if (!key) throw new Error('FOOTBALL_DATA_API_KEY is not set');
  return key;
}

function getTrackedCompetitions(): string {
  return process.env.TRACKED_COMPETITIONS || 'CL,FL1,PL,BL1,SA,PD';
}

export interface FDTeam {
  id: number;
  name: string;
  shortName: string;
  crest: string;
}

export interface FDScore {
  winner: string | null;
  fullTime: { home: number | null; away: number | null };
}

export interface FDMatch {
  id: number;
  utcDate: string;
  status: string;
  homeTeam: FDTeam;
  awayTeam: FDTeam;
  score: FDScore;
  competition: {
    id: number;
    name: string;
    code: string;
    emblem: string;
  };
}

interface FDMatchesResponse {
  matches: FDMatch[];
}

export async function fetchMatchesByDate(date: string, noCache = false): Promise<FDMatch[]> {
  const competitions = getTrackedCompetitions();
  const url = `${API_BASE}/matches?date=${date}&competitions=${competitions}`;

  const res = await fetch(url, {
    headers: { 'X-Auth-Token': getApiKey() },
    ...(noCache ? { cache: 'no-store' } : { next: { revalidate: 300 } }),
  });

  if (!res.ok) {
    throw new Error(`Football API error ${res.status}: ${await res.text()}`);
  }

  const data: FDMatchesResponse = await res.json();
  return data.matches || [];
}

export async function fetchMatchesByCompetition(
  competitionCode: string,
  dateFrom: string,
  dateTo: string
): Promise<FDMatch[]> {
  const url = `${API_BASE}/matches?competitions=${competitionCode}&dateFrom=${dateFrom}&dateTo=${dateTo}`;

  const res = await fetch(url, {
    headers: { 'X-Auth-Token': getApiKey() },
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`Football API error ${res.status}: ${await res.text()}`);
  }

  const data: FDMatchesResponse = await res.json();
  return data.matches || [];
}

export function transformMatch(fdMatch: FDMatch) {
  return {
    id: fdMatch.id,
    competition_id: fdMatch.competition.id,
    competition_name: fdMatch.competition.name,
    competition_code: fdMatch.competition.code,
    home_team: fdMatch.homeTeam.name,
    away_team: fdMatch.awayTeam.name,
    home_logo: fdMatch.homeTeam.crest || null,
    away_logo: fdMatch.awayTeam.crest || null,
    match_date: fdMatch.utcDate,
    status: fdMatch.status,
    home_score: fdMatch.score.fullTime.home,
    away_score: fdMatch.score.fullTime.away,
    cached_at: new Date().toISOString(),
  };
}
