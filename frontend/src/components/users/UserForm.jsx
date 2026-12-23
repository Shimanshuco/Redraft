import { useForm } from '../../hooks/useForm';
import { userService } from '../../services';
import { ROLES } from '../../utils/labels';
import { Alert, Button, Input, Modal, Select } from '../ui';

const ROLE_OPTIONS = Object.entries(ROLES).map(([value, label]) => ({ value, label }));

export function UserForm({ onClose, onSaved }) {
  const { field, message, saving, handleSubmit } = useForm(
    { name: '', email: '', password: '', role: 'content_manager' },
    async (values) => {
      await userService.create(values);
      onSaved();
    }
  );
  return (
    <Modal title="Add user" onClose={onClose} width="max-w-md">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {message && <Alert type="error">{message}</Alert>}
        <Input label="Name" autoComplete="off" {...field('name')} />
        <Input label="Email" type="email" autoComplete="off" {...field('email')} />
        <Input label="First password" type="password" autoComplete="new-password" hint="At least 10 characters with a letter and a number" {...field('password')} />
        <Select label="Role" options={ROLE_OPTIONS} hint="Content managers add and edit posts. Administrators also approve and publish." {...field('role')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Add user</Button>
        </div>
      </form>
    </Modal>
  );
}
