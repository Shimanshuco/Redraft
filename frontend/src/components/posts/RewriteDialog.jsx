import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router';
import { postService } from '../../services';
import { TONES } from '../../utils/labels';
import { Alert, Button, Modal, Select } from '../ui';

export function RewriteDialog({ postId, isNewVersion = false, onClose }) {
  const navigate = useNavigate();
  const [tone, setTone] = useState('professional');
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');

  const handleWrite = async () => {
    setWriting(true);
    setError('');
    try {
      const { rewrite } = await postService.rewrite(postId, tone);
      onClose();
      navigate(`/review/${rewrite.id}`);
    } catch (failure) {
      setError(failure.message);
      setWriting(false);
    }
  };

  return (
    <Modal title={isNewVersion ? 'Write a new version' : 'Rewrite with AI'} onClose={onClose} width="max-w-md">
      <div className="space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        {isNewVersion && <Alert type="warning">The new version replaces the current one. The old text stays in the history.</Alert>}
        <Select label="Tone" options={TONES} value={tone} onChange={(event) => setTone(event.target.value)} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button icon={Sparkles} loading={writing} onClick={handleWrite}>{writing ? 'Writing' : 'Write draft'}</Button>
        </div>
      </div>
    </Modal>
  );
}
