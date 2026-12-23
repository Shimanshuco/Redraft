import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MonthGrid } from '../components/publishing/MonthGrid';
import { Alert, Button, LoadError, PageHeader, PageLoader } from '../components/ui';
import { useFetch } from '../hooks/useFetch';
import { reviewService } from '../services';

const monthName = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });
const addMonths = (date, count) => new Date(date.getFullYear(), date.getMonth() + count, 1);

export default function CalendarPage() {
  const [month, setMonth] = useState(() => addMonths(new Date(), 0));
  const { data, error, reload } = useFetch(() => reviewService.calendar(month, addMonths(month, 1)), [month]);

  return (
    <>
      <PageHeader title="Calendar" description="Approved posts with a planned time. They are published automatically.">
        <Button variant="secondary" icon={ChevronLeft} onClick={() => setMonth(addMonths(month, -1))}>Previous</Button>
        <Button variant="secondary" icon={ChevronRight} onClick={() => setMonth(addMonths(month, 1))}>Next</Button>
      </PageHeader>
      <h2 className="mb-3 text-xl" aria-live="polite">{monthName.format(month)}</h2>
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <PageLoader />}
      {data?.items.length === 0 && (
        <div className="mb-3"><Alert>Nothing is planned for this month. Open an approved draft and choose a time.</Alert></div>
      )}
      {data && <MonthGrid month={month} posts={data.items} />}
    </>
  );
}
