import { useSearchParams } from 'react-router';
import { HISTORY_COLUMNS } from '../components/history/historyColumns';
import { EmptyState, LoadError, PageHeader, PageLoader, Pagination, Table, Tabs } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../hooks/useFetch';
import { historyService } from '../services';

const TABS = [
  { value: 'collections', label: 'Collection' },
  { value: 'approvals', label: 'Approvals' },
  { value: 'publishing', label: 'Publishing' },
  { value: 'errors', label: 'Errors', adminOnly: true },
];

export default function HistoryPage() {
  const { isAdmin } = useAuth();
  const [params, setParams] = useSearchParams();
  const tabs = TABS.filter((tab) => isAdmin || !tab.adminOnly);
  const active = tabs.find((tab) => tab.value === params.get('tab')) || tabs[0];
  const page = Number(params.get('page')) || 1;

  // The type is kept with the data so that old rows never appear under new columns
  const { data, error, reload } = useFetch(
    async () => ({ type: active.value, ...(await historyService.list(active.value, { page })) }),
    [active.value, page]
  );
  const isReady = data?.type === active.value;

  return (
    <>
      <PageHeader title="History" description="A record of every collection, decision, publishing attempt and error." />
      <div className="mb-4"><Tabs label="History type" tabs={tabs} value={active.value} onChange={(tab) => setParams({ tab })} /></div>
      {error && <LoadError error={error} onRetry={reload} />}
      {!isReady && !error && <PageLoader />}
      {isReady && data.items.length > 0 && (
        <>
          <Table caption={active.label} columns={HISTORY_COLUMNS[active.value]} rows={data.items} />
          <Pagination pagination={data.pagination} onChange={(value) => setParams({ tab: active.value, page: value })} />
        </>
      )}
      {isReady && data.items.length === 0 && (
        <EmptyState title="Nothing recorded yet" message={active.value === 'errors' ? 'No errors have happened so far.' : 'Entries appear here as soon as the platform is used.'} />
      )}
    </>
  );
}
