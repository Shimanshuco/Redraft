import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { postService } from '../../services';
import { plural } from '../../utils/format';
import { Button } from '../ui';

export function CollectButton({ onDone, ...props }) {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [running, setRunning] = useState(false);
  if (!isAdmin) return null;

  const handleClick = async () => {
    setRunning(true);
    try {
      const { run } = await postService.collectNow();
      const result = `${plural(run.postsCollected, 'new post')}, ${plural(run.duplicates, 'duplicate')}.`;
      if (run.errors) toast.error(`${result} ${plural(run.errors, 'source')} could not be read. See History.`);
      else toast.success(result);
      onDone();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setRunning(false);
    }
  };

  return <Button variant="secondary" icon={RefreshCw} loading={running} onClick={handleClick} {...props}>Collect now</Button>;
}
