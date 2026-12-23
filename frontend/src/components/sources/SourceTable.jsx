import { ExternalLink, Pencil, Power } from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import { COLLECTION_METHODS } from '../../utils/labels';
import { Badge, Button, Table } from '../ui';

export function SourceTable({ sources, canEdit, onEdit, onToggle }) {
  const columns = [
    {
      key: 'name',
      title: 'Page',
      render: (source) => (
        <>
          <p className="font-semibold">{source.name}</p>
          {source.collectionMethod === 'sample'
            ? <p className="text-sm text-muted">Fictional page</p>
            : (
              <a href={source.pageUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm break-all text-action hover:underline">
                {source.pageUrl.replace('https://www.linkedin.com', '')} <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
        </>
      ),
    },
    { key: 'method', title: 'Collected', render: (source) => COLLECTION_METHODS[source.collectionMethod] },
    { key: 'posts', title: 'Posts', render: (source) => source.postCount },
    { key: 'last', title: 'Last checked', render: (source) => formatDateTime(source.lastCollectedAt) },
    { key: 'state', title: 'State', render: (source) => <Badge color={source.isActive ? 'approve' : 'plain'}>{source.isActive ? 'Active' : 'Disabled'}</Badge> },
  ];
  if (canEdit) {
    columns.push({
      key: 'actions',
      title: 'Actions',
      render: (source) => (
        <div className="flex gap-1">
          <Button variant="quiet" size="small" icon={Pencil} onClick={() => onEdit(source)} aria-label={`Edit ${source.name}`}>Edit</Button>
          <Button variant="quiet" size="small" icon={Power} onClick={() => onToggle(source)} aria-label={`${source.isActive ? 'Disable' : 'Enable'} ${source.name}`}>
            {source.isActive ? 'Disable' : 'Enable'}
          </Button>
        </div>
      ),
    });
  }
  return <Table caption="Source pages" columns={columns} rows={sources} />;
}
