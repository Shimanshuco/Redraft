import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export function Pagination({ pagination, onChange }) {
  const { page, totalPages, total } = pagination;
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3">
      <p className="text-muted">Page {page} of {totalPages} ({total} in total)</p>
      <div className="flex gap-2">
        <Button variant="secondary" size="small" icon={ChevronLeft} disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
        <Button variant="secondary" size="small" icon={ChevronRight} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</Button>
      </div>
    </nav>
  );
}
