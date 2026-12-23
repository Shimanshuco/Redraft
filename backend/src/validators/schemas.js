// Rules for everything the browser sends. A request that breaks a rule never reaches a controller.
const { z } = require('zod');
const { isLinkedInUrl, isLinkedInPageUrl, cleanPageUrl } = require('../utils/linkedinUrl');
const { TONES, CATEGORIES } = require('../services/aiService');

const text = (min, max, label) =>
  z.string({ error: `${label} is required` }).trim()
    .min(1, `${label} is required`)
    .min(min, `${label} needs at least ${min} characters`)
    .max(max, `${label} can have at most ${max} characters`);

const emptyToNull = (schema) => z.preprocess((value) => (value === '' || value === undefined ? null : value), schema.nullable());

const id = z.object({ id: z.uuid('This address is not valid') });

const page = {
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
};
const search = z.string().trim().max(100).default('').transform((value) => value.replace(/[\\%_]/g, '\\$&'));

const login = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Enter your password').max(72),
});

const createUser = z.object({
  name: text(2, 100, 'Name'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address')),
  password: z.string()
    .min(10, 'Use at least 10 characters')
    .max(72, 'Use at most 72 characters')
    .regex(/[A-Za-z]/, 'Add at least one letter')
    .regex(/\d/, 'Add at least one number'),
  role: z.enum(['admin', 'content_manager']),
});

const updateUser = z.object({
  name: text(2, 100, 'Name').optional(),
  role: z.enum(['admin', 'content_manager']).optional(),
  isActive: z.boolean().optional(),
});

const source = z.object({
  name: text(2, 120, 'Name'),
  pageUrl: z.string().trim()
    .refine(isLinkedInPageUrl, 'Use a link like https://www.linkedin.com/company/name')
    .transform((value) => (isLinkedInPageUrl(value) ? cleanPageUrl(value) : value)),
  collectionMethod: z.enum(['manual', 'linkedin_api', 'sample']),
  linkedinUrn: emptyToNull(z.string().trim().regex(/^urn:li:organization:\d+$/, 'Use the form urn:li:organization:12345')),
  notes: z.string().trim().max(500).default(''),
}).refine((value) => value.collectionMethod !== 'linkedin_api' || value.linkedinUrn, {
  path: ['linkedinUrn'],
  message: 'The organization URN is needed for the LinkedIn API',
});

const active = z.object({ isActive: z.boolean() });

const post = z.object({
  sourcePageId: emptyToNull(z.uuid()),
  sourceUrl: z.string().trim().max(500)
    .refine(isLinkedInUrl, 'Use the full link of the LinkedIn post, starting with https://'),
  authorName: text(2, 150, 'Author or page name'),
  content: text(30, 10000, 'Post text'),
  postedAt: emptyToNull(z.coerce.date().refine((date) => date.getTime() <= Date.now() + 86_400_000, 'The date cannot be in the future')),
  permissionConfirmed: z.literal(true, { error: 'Confirm that you have permission to use this post' }),
  permissionNote: z.string().trim().max(500).default(''),
});

const postList = z.object({
  ...page,
  search,
  sourceId: emptyToNull(z.uuid()),
  state: emptyToNull(z.enum(['new', 'rewritten'])),
});

const generate = z.object({ tone: z.enum(TONES).default('professional') });

const rewriteList = z.object({
  ...page,
  search,
  status: emptyToNull(z.enum(['pending_review', 'approved', 'rejected', 'publishing', 'published', 'failed'])),
  category: emptyToNull(z.enum(CATEGORIES)),
});

const revision = z.number().int().positive();

const editRewrite = z.object({
  revision,
  headline: text(1, 200, 'Headline'),
  caption: text(1, 2900, 'Caption'),
  hashtags: z.array(z.string().trim().max(60)).max(10, 'Use at most 10 hashtags'),
  includeAttribution: z.boolean(),
});

const approve = z.object({ revision, comment: z.string().trim().max(1000).default('') });
const reject = z.object({ revision, comment: text(3, 1000, 'Reason') });

const publish = z.object({ destinationId: z.uuid('Choose a destination'), confirmedNotPosted: z.boolean().default(false) });

const schedule = z.object({
  scheduledAt: emptyToNull(z.iso.datetime({ offset: true, error: 'Choose a date and time' }).transform((value) => new Date(value))),
  destinationId: emptyToNull(z.uuid()),
});

const calendar = z.object({
  from: z.iso.datetime({ offset: true }),
  to: z.iso.datetime({ offset: true }),
});

module.exports = {
  id, login, createUser, updateUser, source, active, post, postList, generate, rewriteList,
  editRewrite, approve, reject, publish, schedule, calendar,
  sourceList: z.object({ search }),
  pageOnly: z.object(page),
};
