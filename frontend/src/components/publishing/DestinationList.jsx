import { Power } from 'lucide-react';
import { formatDate } from '../../utils/format';
import { Badge, Button, Table } from '../ui';

const TYPES = { member: 'LinkedIn profile', organization: 'Company Page', test: 'Test, never sent to LinkedIn' };

function DestinationState({ destination }) {
  if (!destination.isActive) return <Badge>Disabled</Badge>;
  if (destination.isExpired) return <Badge color="correct">Connect again</Badge>;
  return <Badge color="approve">Active</Badge>;
}

export function DestinationList({ destinations, onToggle }) {
  const columns = [
    { key: 'name', title: 'Name', render: (item) => <strong>{item.name}</strong> },
    { key: 'type', title: 'Type', render: (item) => TYPES[item.type] },
    { key: 'state', title: 'State', render: (item) => <DestinationState destination={item} /> },
    { key: 'expires', title: 'Connection ends', render: (item) => (item.tokenExpiresAt ? formatDate(item.tokenExpiresAt) : 'Does not end') },
    {
      key: 'actions',
      title: 'Actions',
      render: (item) => (
        <Button variant="quiet" size="small" icon={Power} onClick={() => onToggle(item)} aria-label={`${item.isActive ? 'Disable' : 'Enable'} ${item.name}`}>
          {item.isActive ? 'Disable' : 'Enable'}
        </Button>
      ),
    },
  ];
  return <Table caption="Destinations" columns={columns} rows={destinations} />;
}
