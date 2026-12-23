import { useState } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

export function ConfirmDialog({ title, message, confirmLabel, variant = 'primary', onConfirm, onClose }) {
  const [working, setWorking] = useState(false);

  const confirm = async () => {
    setWorking(true);
    await onConfirm();
    setWorking(false);
  };

  return (
    <Modal title={title} onClose={onClose} width="max-w-md">
      <p>{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={variant} loading={working} onClick={confirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
