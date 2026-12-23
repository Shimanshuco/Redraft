import { formatDate } from '../../utils/format';
import { ROLES } from '../../utils/labels';
import { Badge, Button, Table } from '../ui';

export function UserTable({ users, currentUserId, onChange }) {
  const columns = [
    {
      key: 'name',
      title: 'User',
      render: (user) => (
        <>
          <p className="font-semibold">{user.name}{user.id === currentUserId && ' (you)'}</p>
          <p className="text-sm text-muted">{user.email}</p>
        </>
      ),
    },
    { key: 'role', title: 'Role', render: (user) => ROLES[user.role] },
    { key: 'state', title: 'State', render: (user) => <Badge color={user.isActive ? 'approve' : 'plain'}>{user.isActive ? 'Active' : 'Disabled'}</Badge> },
    { key: 'since', title: 'Added', render: (user) => formatDate(user.createdAt) },
    {
      key: 'actions',
      title: 'Actions',
      render: (user) => {
        if (user.id === currentUserId) return <span className="text-muted">None</span>;
        const isAdmin = user.role === 'admin';
        return (
          <div className="flex flex-wrap gap-1">
            <Button variant="quiet" size="small" onClick={() => onChange(user, { role: isAdmin ? 'content_manager' : 'admin' })}>
              {isAdmin ? 'Make content manager' : 'Make administrator'}
            </Button>
            <Button variant="quiet" size="small" onClick={() => onChange(user, { isActive: !user.isActive })}>
              {user.isActive ? 'Disable' : 'Enable'}
            </Button>
          </div>
        );
      },
    },
  ];
  return <Table caption="Users" columns={columns} rows={users} />;
}
