// Words shown to the user for the values stored in the database.
export const REWRITE_STATUS = {
  pending_review: { label: 'Waiting for review', color: 'wait' },
  approved: { label: 'Approved', color: 'approve' },
  rejected: { label: 'Rejected', color: 'correct' },
  publishing: { label: 'Publishing', color: 'pencil' },
  published: { label: 'Published', color: 'ink' },
  failed: { label: 'Not published', color: 'correct' },
  superseded: { label: 'Older version', color: 'plain' },
};

export const COLLECTION_METHODS = {
  manual: 'Added by hand',
  linkedin_api: 'LinkedIn API',
  sample: 'Sample posts',
};

export const RUN_STATUS = {
  running: { label: 'Running', color: 'pencil' },
  completed: { label: 'Completed', color: 'approve' },
  completed_with_errors: { label: 'Completed with errors', color: 'wait' },
  failed: { label: 'Failed', color: 'correct' },
};

export const PUBLISH_STATUS = {
  started: { label: 'Started', color: 'pencil' },
  success: { label: 'Published', color: 'approve' },
  failed: { label: 'Failed', color: 'correct' },
  unknown: { label: 'Not confirmed', color: 'wait' },
};

export const ROLES = { admin: 'Administrator', content_manager: 'Content manager' };

export const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'concise', label: 'Concise' },
];

export const CATEGORIES = ['Technology', 'Careers', 'Education', 'Marketing', 'Leadership', 'Finance', 'Startups', 'Other'];
