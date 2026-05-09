import { createClient } from '@/lib/supabase/server';
import { fetchMatchesByDate, fetchMatchesByCompetition, transformMatch } from '@/lib/football-api';
import type { Match, Pronostic, PronosticsByMatchId } from '@/lib/types';
import { format } from 'date-fns';

const CACHE_TTL_MS = 60 * 60 * 1000;       // 1 hour for past/future dates
const TODAY_CACHE_TTL_MS = 5 * 60 * 1000;  // 5 minutes for today (statuses change)

async function upsertMatchesAndCompetitions(apiMatches: ReturnType<typeof transformMatch>[]) {
  const supabase = await createClient();

  const competitions = [
    ...new Map(
      apiMatches.map((m) => [
        m.competition_id,
        {
          id: m.competition_id,
          name: m.competition_name,
          code: m.competition_code,
          logo_url: null as string | null,
        },
      ])
    ).values(),
  ];

  if (competitions.length > 0) {
    await supabase.from('competitions').upsert(competitions, { onConflict: 'id' });
  }

  if (apiMatches.length > 0) {
    await supabase.from('matches').upsert(apiMatches, { onConflict: 'id' });
  }
}

export async function getMatchesByDate(date: string): Promise<Match[]> {
  const supabase = await createClient();
  const today = format(new Date(), 'yyyy-MM-dd');
  const isToday = date === today;
  const ttl = isToday ? TODAY_CACHE_TTL_MS : CACHE_TTL_MS;
  const cacheThreshold = new Date(Date.now() - ttl).toISOString();

  const { data: cached } = await supabase
    .from('matches')
    .select('*')
    .gte('match_date', `${date}T00:00:00Z`)
    .lte('match_date', `${date}T23:59:59Z`)
    .gt('cached_at', cacheThreshold)
    .order('match_date');

  if (cached && cached.length > 0) return cached as Match[];

  try {
    const apiMatches = await fetchMatchesByDate(date, isToday);
    const transformed = apiMatches.map(transformMatch);
    await upsertMatchesAndCompetitions(transformed);
    return transformed as Match[];
  } catch {
    // Fall back to stale cache
    const { data: stale } = await supabase
      .from('matches')
      .select('*')
      .gte('match_date', `${date}T00:00:00Z`)
      .lte('match_date', `${date}T23:59:59Z`)
      .order('match_date');
    return (stale || []) as Match[];
  }
}

export async function getMatchesByCompetition(
  competitionCode: string,
  dateFrom: string,
  dateTo: string
): Promise<Match[]> {
  const supabase = await createClient();
  const oneHourAgo = new Date(Date.now() - CACHE_TTL_MS).toISOString();

  const { data: cached } = await supabase
    .from('matches')
    .select('*')
    .eq('competition_code', competitionCode)
    .gte('match_date', `${dateFrom}T00:00:00Z`)
    .lte('match_date', `${dateTo}T23:59:59Z`)
    .gt('cached_at', oneHourAgo)
    .order('match_date');

  if (cached && cached.length > 0) return cached as Match[];

  try {
    const apiMatches = await fetchMatchesByCompetition(competitionCode, dateFrom, dateTo);
    const transformed = apiMatches.map(transformMatch);
    await upsertMatchesAndCompetitions(transformed);
    return transformed as Match[];
  } catch {
    const { data: stale } = await supabase
      .from('matches')
      .select('*')
      .eq('competition_code', competitionCode)
      .gte('match_date', `${dateFrom}T00:00:00Z`)
      .lte('match_date', `${dateTo}T23:59:59Z`)
      .order('match_date');
    return (stale || []) as Match[];
  }
}

export async function getMatchById(id: number): Promise<Match | null> {
  const supabase = await createClient();
  const { data } = await supabase.from('matches').select('*').eq('id', id).maybeSingle();
  return data as Match | null;
}

export async function getPronosticsByMatchIds(matchIds: number[]): Promise<PronosticsByMatchId> {
  if (!matchIds.length) return {};
  const supabase = await createClient();
  const { data } = await supabase.from('pronostics').select('*').in('match_id', matchIds);
  const map: PronosticsByMatchId = {};
  (data || []).forEach((p: Pronostic) => {
    map[p.match_id] = p;
  });
  return map;
}

export async function getPronosticByMatchId(matchId: number): Promise<Pronostic | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('pronostics')
    .select('*')
    .eq('match_id', matchId)
    .maybeSingle();
  return data as Pronostic | null;
}

export async function getCompetitions() {
  const supabase = await createClient();
  const { data } = await supabase.from('competitions').select('*').order('name');
  return data || [];
}
