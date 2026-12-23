import { useForm } from '../../hooks/useForm';
import { sourceService } from '../../services';
import { Alert, Button, Input, Modal, Select, Textarea } from '../ui';

const METHODS = [
  { value: 'manual', label: 'Added by hand' },
  { value: 'linkedin_api', label: 'LinkedIn API (Company Pages you manage)' },
  { value: 'sample', label: 'Sample posts (for demonstration)' },
];

export function SourceForm({ source, onClose, onSaved }) {
  const { field, values, message, saving, handleSubmit } = useForm(
    {
      name: source?.name || '',
      pageUrl: source?.pageUrl || '',
      collectionMethod: source?.collectionMethod || 'manual',
      linkedinUrn: source?.linkedinUrn || '',
      notes: source?.notes || '',
    },
    async (input) => {
      await (source ? sourceService.update(source.id, input) : sourceService.create(input));
      onSaved(source ? 'Source page saved.' : 'Source page added.');
    }
  );

  return (
    <Modal title={source ? 'Edit source page' : 'Add source page'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {message && <Alert type="error">{message}</Alert>}
        <Input label="Name" {...field('name')} />
        <Input label="LinkedIn page link" type="url" placeholder="https://www.linkedin.com/company/name" {...field('pageUrl')} />
        <Select label="How are posts collected?" options={METHODS} hint="LinkedIn does not allow scraping. Other pages need posts added by hand." {...field('collectionMethod')} />
        {values.collectionMethod === 'linkedin_api' && (
          <Input label="Organization URN" placeholder="urn:li:organization:12345" hint="Connect this Company Page under Destinations first." {...field('linkedinUrn')} />
        )}
        <Textarea label="Notes (optional)" rows={2} {...field('notes')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{source ? 'Save source page' : 'Add source page'}</Button>
        </div>
      </form>
    </Modal>
  );
}
