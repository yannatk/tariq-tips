import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  const { matchId } = await params;
  const id = parseInt(matchId, 10);

  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid match ID' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from('pronostics')
    .select('*')
    .eq('match_id', id)
    .maybeSingle();

  return NextResponse.json(data ?? null);
}
