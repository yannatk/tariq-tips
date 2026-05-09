import { Suspense } from 'react';
import { format } from 'date-fns';
import DayPicker from '@/components/DayPicker';
import MatchList from '@/components/MatchList';
import { getMatchesByDate, getPronosticsByMatchIds } from '@/lib/data';


interface HomeProps {
  searchParams: Promise<{ date?: string }>;
}

async function MatchesSection({ date }: { date: string }) {
  const matches = await getMatchesByDate(date);
  const pronostics = await getPronosticsByMatchIds(matches.map((m) => m.id));

  return <MatchList matches={matches} pronostics={pronostics} />;
}

function MatchesSkeleton() {
  return (
    <div className="space-y-6 px-4 mt-4">
      {[1, 2].map((g) => (
        <div key={g} className="space-y-2">
          <div className="h-4 w-32 bg-gray-800 rounded animate-pulse" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-900 border border-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ))}
    </div>
  );
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const date = params.date || format(new Date(), 'yyyy-MM-dd');

  return (
    <div>
      <DayPicker selectedDate={date} />
      <Suspense key={date} fallback={<MatchesSkeleton />}>
        <MatchesSection date={date} />
      </Suspense>
    </div>
  );
}
