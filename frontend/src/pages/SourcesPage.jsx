import { useState } from 'react';
import { Plus } from 'lucide-react';
import { SourceForm } from '../components/sources/SourceForm';
import { SourceTable } from '../components/sources/SourceTable';
import { Button, EmptyState, LoadError, PageHeader, PageLoader, SearchInput } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import { sourceService } from '../services';

export default function SourcesPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const searchText = useDebounce(search);
  // null = closed, {} = new source, { source } = edit
  const [form, setForm] = useState(null);
  const { data, error, reload } = useFetch(() => sourceService.list({ search: searchText }), [searchText]);

  const handleSaved = (message) => {
    setForm(null);
    toast.success(message);
    reload();
  };

  const handleToggle = async (source) => {
    try {
      await sourceService.setActive(source.id, !source.isActive);
      toast.success(`${source.name} is ${source.isActive ? 'disabled' : 'enabled'}.`);
      reload();
    } catch (failure) {
      toast.error(failure.message);
    }
  };

  const addButton = isAdmin && <Button icon={Plus} onClick={() => setForm({})}>Add source page</Button>;

  return (
    <>
      <PageHeader title="Sources" description="The LinkedIn pages you follow. Disabled pages are skipped by the daily collection.">
        {addButton}
      </PageHeader>
      <div className="mb-4"><SearchInput label="Search source pages" value={search} onChange={setSearch} /></div>
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <PageLoader />}
      {data?.items.length > 0 && (
        <SourceTable sources={data.items} canEdit={isAdmin} onEdit={(source) => setForm({ source })} onToggle={handleToggle} />
      )}
      {data?.items.length === 0 && (
        <EmptyState
          title={searchText ? 'No page matches your search' : 'No source pages yet'}
          message={searchText ? 'Try another name.' : 'Add the first LinkedIn page you want to follow.'}
          action={!searchText && addButton}
        />
      )}
      {form && <SourceForm source={form.source} onClose={() => setForm(null)} onSaved={handleSaved} />}
    </>
  );
}
