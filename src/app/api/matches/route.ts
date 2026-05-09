import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchMatchesByDate, transformMatch } from '@/lib/football-api';

const CACHE_TTL_MS = 60 * 60 * 1000;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

  // Validate date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'Invalid date format. Use YYYY-MM-DD.' }, { status: 400 });
  }

  const supabase = await createClient();
  const oneHourAgo = new Date(Date.now() - CACHE_TTL_MS).toISOString();

  const { data: cached } = await supabase
    .from('matches')
    .select('*')
    .gte('match_date', `${date}T00:00:00Z`)
    .lte('match_date', `${date}T23:59:59Z`)
    .gt('cached_at', oneHourAgo)
    .order('match_date');

  if (cached && cached.length > 0) {
    return NextResponse.json(cached);
  }

  try {
    const apiMatches = await fetchMatchesByDate(date);
    const transformed = apiMatches.map(transformMatch);

    if (transformed.length > 0) {
      const competitions = [
        ...new Map(
          apiMatches.map((m) => [
            m.competition.id,
            { id: m.competition.id, name: m.competition.name, code: m.competition.code, logo_url: m.competition.emblem || null },
          ])
        ).values(),
      ];
      await supabase.from('competitions').upsert(competitions, { onConflict: 'id' });
      await supabase.from('matches').upsert(transformed, { onConflict: 'id' });
    }

    return NextResponse.json(transformed);
  } catch {
    const { data: stale } = await supabase
      .from('matches')
      .select('*')
      .gte('match_date', `${date}T00:00:00Z`)
      .lte('match_date', `${date}T23:59:59Z`)
      .order('match_date');
    return NextResponse.json(stale || []);
  }
}
