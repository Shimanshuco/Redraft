import { useState } from 'react';
import { Plus } from 'lucide-react';
import { CollectButton } from '../components/posts/CollectButton';
import { PostCard } from '../components/posts/PostCard';
import { PostForm } from '../components/posts/PostForm';
import { RewriteDialog } from '../components/posts/RewriteDialog';
import { Button, EmptyState, FilterSelect, LoadError, PageHeader, PageLoader, Pagination, SearchInput } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { postService, sourceService } from '../services';

const STATES = [
  { value: '', label: 'All posts' },
  { value: 'new', label: 'Not rewritten yet' },
  { value: 'rewritten', label: 'Already rewritten' },
];

export default function PostsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ state: '', sourceId: '', page: 1 });
  const [adding, setAdding] = useState(false);
  const [postToRewrite, setPostToRewrite] = useState(null);
  const searchText = useDebounce(search);

  const sources = useFetch(() => sourceService.list(), []);
  const { data, error, reload } = useFetch(
    () => postService.list({ ...filters, search: searchText }),
    [filters, searchText]
  );

  const setFilter = (name, value) => setFilters((current) => ({ ...current, page: 1, [name]: value }));
  const handleSearch = (value) => {
    setSearch(value);
    if (filters.page !== 1) setFilter('page', 1);
  };
  const handleAdded = () => {
    setAdding(false);
    toast.success('Post added.');
    reload();
  };

  const sourceList = sources.data?.items || [];
  const isFiltered = searchText || filters.state || filters.sourceId;
  const addButton = <Button icon={Plus} onClick={() => setAdding(true)}>Add a post</Button>;

  return (
    <>
      <PageHeader title="Collected posts" description="Original posts from your sources. Each one can be stored only once.">
        <CollectButton onDone={reload} />
        {addButton}
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label="Search text or author" value={search} onChange={handleSearch} />
        <FilterSelect label="Filter by state" options={STATES} value={filters.state} onChange={(value) => setFilter('state', value)} />
        <FilterSelect
          label="Filter by source"
          options={[{ value: '', label: 'All sources' }, ...sourceList.map((source) => ({ value: source.id, label: source.name }))]}
          value={filters.sourceId}
          onChange={(value) => setFilter('sourceId', value)}
        />
      </div>
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <PageLoader />}
      {data?.items.length > 0 && (
        <>
          <div className="divide-y divide-line border border-line bg-white">
            {data.items.map((post) => <PostCard key={post.id} post={post} onRewrite={setPostToRewrite} />)}
          </div>
          <Pagination pagination={data.pagination} onChange={(page) => setFilter('page', page)} />
        </>
      )}
      {data?.items.length === 0 && (
        <EmptyState
          title={isFiltered ? 'No post matches these filters' : 'No posts yet'}
          message={isFiltered ? 'Change the search or the filters.' : 'Run the collection, or add a post you have permission to use.'}
          action={!isFiltered && addButton}
        />
      )}
      {adding && <PostForm sources={sourceList} onClose={() => setAdding(false)} onSaved={handleAdded} />}
      {postToRewrite && <RewriteDialog postId={postToRewrite.id} onClose={() => setPostToRewrite(null)} />}
    </>
  );
}
