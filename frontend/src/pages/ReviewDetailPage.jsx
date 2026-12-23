import { useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { RewriteDialog } from '../components/posts/RewriteDialog';
import { ReviewWorkspace } from '../components/review/ReviewWorkspace';
import { Button, LoadError, PageLoader, StatusBadge } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { useFetch } from '../hooks/useFetch';
import { reviewService } from '../services';
import { REWRITE_STATUS } from '../utils/labels';

export default function ReviewDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [writingAgain, setWritingAgain] = useState(false);
  const { data, error, reload, setData } = useFetch(() => reviewService.get(id), [id]);

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data || data.rewrite.id !== id) return <PageLoader />;

  const { rewrite } = data;
  const canWriteAgain = ['pending_review', 'approved', 'rejected', 'failed'].includes(rewrite.status);
  const handleUpdated = (updated, message) => {
    setData({ rewrite: updated });
    toast.success(message);
  };

  return (
    <>
      <Link to="/review" className="inline-flex items-center gap-1.5 font-semibold text-action hover:underline">
        <ArrowLeft size={18} aria-hidden="true" /> All drafts
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl">Review draft</h1>
          <StatusBadge map={REWRITE_STATUS} value={rewrite.status} />
        </div>
        {canWriteAgain && <Button variant="secondary" icon={Sparkles} onClick={() => setWritingAgain(true)}>Write a new version</Button>}
      </div>
      <ReviewWorkspace key={`${rewrite.id}-${rewrite.revision}`} rewrite={rewrite} onUpdated={handleUpdated} onChanged={reload} />
      {writingAgain && <RewriteDialog postId={rewrite.source.postId} isNewVersion onClose={() => setWritingAgain(false)} />}
    </>
  );
}
