export type MatchStatus =
  | 'SCHEDULED'
  | 'TIMED'
  | 'IN_PLAY'
  | 'PAUSED'
  | 'FINISHED'
  | 'POSTPONED'
  | 'CANCELLED'
  | 'SUSPENDED';

export interface Competition {
  id: number;
  name: string;
  code: string;
  logo_url: string | null;
}

export interface Match {
  id: number;
  competition_id: number;
  competition_name: string;
  competition_code: string;
  home_team: string;
  away_team: string;
  home_logo: string | null;
  away_logo: string | null;
  match_date: string;
  status: MatchStatus;
  home_score: number | null;
  away_score: number | null;
  cached_at: string;
}

export interface Pronostic {
  id: number;
  match_id: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface MatchWithPronostic extends Match {
  pronostic?: Pronostic | null;
}

export type PronosticsByMatchId = Record<number, Pronostic>;
