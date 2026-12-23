import { Alert } from './Alert';
import { Button } from './Button';

export function LoadError({ error, onRetry }) {
  return (
    <Alert type="error" action={<Button variant="secondary" size="small" onClick={onRetry}>Try again</Button>}>
      {error.message}
    </Alert>
  );
}
