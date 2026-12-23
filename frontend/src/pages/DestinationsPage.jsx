import { Building2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { DestinationList } from '../components/publishing/DestinationList';
import { Alert, Button, LoadError, PageHeader, PageLoader } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { dashboardService, destinationService } from '../services';

// Answers the backend adds to the address after a visit to LinkedIn
const RESULTS = {
  connected: { type: 'success', text: 'LinkedIn is connected.' },
  cancelled: { type: 'warning', text: 'The connection was cancelled on LinkedIn.' },
  expired: { type: 'error', text: 'The connection took too long. Start again.' },
  no_pages: { type: 'warning', text: 'LinkedIn found no Company Page where you are an administrator.' },
  failed: { type: 'error', text: 'LinkedIn could not be connected. The reason is under History, Errors.' },
};

export default function DestinationsPage() {
  const toast = useToast();
  const [params] = useSearchParams();
  const [connecting, setConnecting] = useState('');
  const result = RESULTS[params.get('linkedin')];
  const { data, error, reload } = useFetch(() => Promise.all([destinationService.list(), dashboardService.services()]), []);

  const handleConnect = async (kind) => {
    setConnecting(kind);
    try {
      const { url } = await destinationService.connect(kind);
      window.location.assign(url);
    } catch (failure) {
      toast.error(failure.message);
      setConnecting('');
    }
  };

  const handleToggle = async (destination) => {
    try {
      await destinationService.setActive(destination.id, !destination.isActive);
      toast.success(`${destination.name} is ${destination.isActive ? 'disabled' : 'enabled'}.`);
      reload();
    } catch (failure) {
      toast.error(failure.message);
    }
  };

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <PageLoader />;
  const [{ items }, services] = data;

  return (
    <>
      <PageHeader title="Destinations" description="The LinkedIn accounts that approved posts can be published to.">
        <Button icon={UserRound} disabled={!services.linkedin} loading={connecting === 'member'} onClick={() => handleConnect('member')}>Connect profile</Button>
        {services.linkedinOrganizations && (
          <Button variant="secondary" icon={Building2} loading={connecting === 'organization'} onClick={() => handleConnect('organization')}>Connect Company Pages</Button>
        )}
      </PageHeader>
      <div className="mb-4 space-y-3">
        {result && <Alert type={result.type}>{result.text}</Alert>}
        {!services.linkedin && (
          <Alert>To publish on LinkedIn, add the client id and secret of your LinkedIn app to backend/.env and restart. Until then, use the test destination.</Alert>
        )}
      </div>
      <DestinationList destinations={items} onToggle={handleToggle} />
    </>
  );
}
