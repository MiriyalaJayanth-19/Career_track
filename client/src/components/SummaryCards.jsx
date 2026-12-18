import { Send, Trophy, BellRing, ArrowUpRight } from 'lucide-react';

export default function SummaryCards({
  analytics,
  loading,
  overdueActive,
  onToggleOverdueFilter,
}) {
  if (loading && !analytics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-32 rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
          >
            <div className="h-4 w-32 bg-slate-200 rounded mb-4" />
            <div className="h-8 w-24 bg-slate-200 rounded mb-3" />
            <div className="h-3 w-44 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  const summary = analytics?.summary || {
    totalApplications: 0,
    appliedPlusCount: 0,
    responseCount: 0,
    activeInterviewCount: 0,
    offerCount: 0,
  };
  const responseRate = analytics?.conversions?.applicationToResponseRate ?? 0;
  const followUps = analytics?.followUps || { overdueCount: 0, upcomingCount: 0 };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Card 1: Total Applied & Overall Response Rate */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Applied & Response
          </span>
          <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Send className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-3xl font-bold tracking-tight text-slate-900">
            {summary.appliedPlusCount}
          </span>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            {responseRate}% response rate
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {summary.responseCount} responses across {summary.appliedPlusCount} submitted (
          {summary.totalApplications} total tracked)
        </p>
      </div>

      {/* Card 2: Active Interviews & Offers */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active Interviews & Offers
          </span>
          <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Trophy className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-3xl font-bold tracking-tight text-slate-900">
            {summary.activeInterviewCount + summary.offerCount}
          </span>
          {summary.offerCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              {summary.offerCount} {summary.offerCount === 1 ? 'offer' : 'offers'}
            </span>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {summary.activeInterviewCount} active{' '}
          {summary.activeInterviewCount === 1 ? 'interview' : 'interviews'} ·{' '}
          {summary.offerCount} {summary.offerCount === 1 ? 'offer' : 'offers'} received
        </p>
      </div>

      {/* Card 3: Due / Overdue Follow-Ups */}
      <button
        type="button"
        onClick={onToggleOverdueFilter}
        className={`text-left rounded-2xl border p-5 shadow-xs transition-all cursor-pointer group ${
          overdueActive
            ? 'border-rose-400 bg-rose-50/50 ring-2 ring-rose-500/20'
            : followUps.overdueCount > 0
              ? 'border-rose-200 bg-white hover:border-rose-300 hover:shadow-sm'
              : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-sm'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Due / Overdue Follow-Ups
          </span>
          <div
            className={`h-8 w-8 rounded-lg flex items-center justify-center ${
              followUps.overdueCount > 0
                ? 'bg-rose-50 text-rose-600'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <BellRing className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-3">
          <span
            className={`text-3xl font-bold tracking-tight ${
              followUps.overdueCount > 0 ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {followUps.overdueCount}
          </span>
          <span className="text-xs font-medium text-slate-600">
            {followUps.upcomingCount} due in next 7 days
          </span>
        </div>
        <p className="mt-2 text-xs font-medium text-indigo-600 inline-flex items-center gap-1 group-hover:underline">
          {overdueActive ? 'Showing overdue items (click to clear)' : 'Click to filter overdue items'}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </p>
      </button>
    </div>
  );
}
