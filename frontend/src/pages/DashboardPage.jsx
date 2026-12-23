import { PenLine } from 'lucide-react';
import { ActivityList } from '../components/dashboard/ActivityList';
import { LastRunPanel } from '../components/dashboard/LastRunPanel';
import { PipelineStrip } from '../components/dashboard/PipelineStrip';
import { ServicesPanel } from '../components/dashboard/ServicesPanel';
import { Button, LoadError, PageHeader, PageLoader, Panel } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { dashboardService } from '../services';
import { plural } from '../utils/format';

export default function DashboardPage() {
  const { user } = useAuth();
  const dashboard = useFetch(() => Promise.all([dashboardService.get(), dashboardService.services()]), []);

  if (dashboard.error) return <LoadError error={dashboard.error} onRetry={dashboard.reload} />;
  if (!dashboard.data) return <PageLoader />;

  const [{ counts, activity, lastRun }, services] = dashboard.data;
  const summary = counts.pending
    ? `${plural(counts.pending, 'draft is', 'drafts are')} waiting for a decision.`
    : 'There is nothing waiting for review.';

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} description={summary}>
        {counts.pending > 0 && <Button to="/review?status=pending_review" icon={PenLine}>Review drafts</Button>}
      </PageHeader>
      <PipelineStrip counts={counts} />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <Panel title="Recent activity"><ActivityList items={activity} /></Panel>
        <div className="space-y-6">
          <LastRunPanel run={lastRun} onCollected={dashboard.reload} />
          <ServicesPanel services={services} />
        </div>
      </div>
    </>
  );
}
