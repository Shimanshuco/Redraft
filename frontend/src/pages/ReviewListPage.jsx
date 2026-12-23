import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { RewriteList } from '../components/review/RewriteList';
import { Button, EmptyState, FilterSelect, LoadError, PageHeader, PageLoader, Pagination, SearchInput, Tabs } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { reviewService } from '../services';
import { CATEGORIES } from '../utils/labels';

const TABS = [
  { value: '', label: 'All' },
  { value: 'pending_review', label: 'Waiting for review' },
  { value: 'approved', label: 'Approved' },
  { value: 'published', label: 'Published' },
  { value: 'failed', label: 'Not published' },
  { value: 'rejected', label: 'Rejected' },
];

export default function ReviewListPage() {
  // The filters live in the address, so the back button and shared links keep them
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const searchText = useDebounce(search);
  const status = params.get('status') || '';
  const category = params.get('category') || '';
  const page = Number(params.get('page')) || 1;

  const { data, error, reload } = useFetch(
    () => reviewService.list({ status, category, page, search: searchText }),
    [status, category, page, searchText]
  );

  const update = (changes) => {
    const next = { status, category, page: 1, ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value && value !== 1)));
  };
  const handleSearch = (value) => {
    setSearch(value);
    if (page !== 1) update({});
  };

  return (
    <>
      <PageHeader title="Review" description="Compare each draft with its original, then approve or reject it." />
      <Tabs label="Status" tabs={TABS} value={status} onChange={(value) => update({ status: value })} />
      <div className="my-4 flex flex-wrap gap-3">
        <SearchInput label="Search drafts and hashtags" value={search} onChange={handleSearch} />
        <FilterSelect
          label="Filter by category"
          options={[{ value: '', label: 'All categories' }, ...CATEGORIES.map((name) => ({ value: name, label: name }))]}
          value={category}
          onChange={(value) => update({ category: value })}
        />
      </div>
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <PageLoader />}
      {data?.items.length > 0 && (
        <>
          <RewriteList rewrites={data.items} />
          <Pagination pagination={data.pagination} onChange={(value) => update({ page: value })} />
        </>
      )}
      {data?.items.length === 0 && (
        <EmptyState title="No drafts here" message="Drafts appear after a collected post is rewritten." action={<Button to="/posts">Go to collected posts</Button>} />
      )}
    </>
  );
}
