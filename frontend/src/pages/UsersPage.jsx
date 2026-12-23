import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { UserForm } from '../components/users/UserForm';
import { UserTable } from '../components/users/UserTable';
import { Button, LoadError, PageHeader, PageLoader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { userService } from '../services';

export default function UsersPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const { data, error, reload } = useFetch(() => userService.list(), []);

  const handleChange = async (person, changes) => {
    try {
      await userService.update(person.id, changes);
      toast.success(`${person.name} was updated.`);
      reload();
    } catch (failure) {
      toast.error(failure.message);
    }
  };
  const handleAdded = () => {
    setAdding(false);
    toast.success('User added.');
    reload();
  };

  return (
    <>
      <PageHeader title="Users" description="Content managers prepare posts. Administrators approve, publish and manage the platform.">
        <Button icon={UserPlus} onClick={() => setAdding(true)}>Add user</Button>
      </PageHeader>
      {error && <LoadError error={error} onRetry={reload} />}
      {!data && !error && <PageLoader />}
      {data && <UserTable users={data.items} currentUserId={user.id} onChange={handleChange} />}
      {adding && <UserForm onClose={() => setAdding(false)} onSaved={handleAdded} />}
    </>
  );
}
