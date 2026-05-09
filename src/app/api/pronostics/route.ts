import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  let body: { match_id?: unknown; comment?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { match_id, comment } = body;

  if (!match_id || typeof match_id !== 'number') {
    return NextResponse.json({ error: 'match_id (number) is required' }, { status: 400 });
  }
  if (!comment || typeof comment !== 'string' || !comment.trim()) {
    return NextResponse.json({ error: 'comment (string) is required' }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from('pronostics')
    .select('id')
    .eq('match_id', match_id)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('pronostics')
      .update({ comment: comment.trim() })
      .eq('match_id', match_id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  const { data, error } = await supabase
    .from('pronostics')
    .insert({ match_id, comment: comment.trim() })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
