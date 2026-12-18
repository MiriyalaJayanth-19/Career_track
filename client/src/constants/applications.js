export const JOB_TYPES = ['Internship', 'Full-Time', 'Contract'];

export const LOCATION_TYPES = ['Remote', 'Hybrid', 'On-Site'];

export const APPLICATION_SOURCES = [
  'LinkedIn',
  'Company Portal',
  'Referral',
  'Cold Email',
  'Campus',
  'Other',
];

export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'OA / Assignment',
  'Interview',
  'Offer',
  'Rejected',
  'Ghosted',
];

export const STATUS_STYLES = {
  Saved: {
    badge: 'bg-slate-100 text-slate-700 ring-slate-300/70',
    dot: 'bg-slate-400',
    chart: '#64748b',
  },
  Applied: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-300/70',
    dot: 'bg-blue-500',
    chart: '#3b82f6',
  },
  'OA / Assignment': {
    badge: 'bg-violet-50 text-violet-700 ring-violet-300/70',
    dot: 'bg-violet-500',
    chart: '#8b5cf6',
  },
  Interview: {
    badge: 'bg-amber-50 text-amber-800 ring-amber-300/80',
    dot: 'bg-amber-500',
    chart: '#f59e0b',
  },
  Offer: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-300/80',
    dot: 'bg-emerald-500',
    chart: '#10b981',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-300/70',
    dot: 'bg-rose-500',
    chart: '#f43f5e',
  },
  Ghosted: {
    badge: 'bg-zinc-100 text-zinc-600 ring-zinc-300/70',
    dot: 'bg-zinc-400',
    chart: '#71717a',
  },
};

export const DEMO_CREDENTIALS = {
  email: 'demo@careertrack.dev',
  password: 'DemoPass123!',
};
