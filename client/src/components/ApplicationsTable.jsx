import { useState } from 'react';
import {
  ExternalLink,
  Pencil,
  Trash2,
  Users,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Briefcase,
} from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_STYLES } from '../constants/applications.js';

function formatShortDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getFollowUpMeta(followUpDate, status) {
  if (!followUpDate) return null;
  const date = new Date(followUpDate);
  if (Number.isNaN(date.getTime())) return null;

  const formatted = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (status === 'Rejected' || status === 'Ghosted') {
    return {
      label: formatted,
      className: 'bg-slate-100 text-slate-500 ring-slate-200',
    };
  }

  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    return {
      label: `Overdue · ${formatted}`,
      className: 'bg-rose-50 text-rose-700 ring-rose-300/80',
    };
  }

  if (diffDays <= 3) {
    const dueText = diffDays === 0 ? 'Due today' : `In ${diffDays}d`;
    return {
      label: `${dueText} · ${formatted}`,
      className: 'bg-amber-50 text-amber-800 ring-amber-300/80',
    };
  }

  return {
    label: formatted,
    className: 'bg-slate-100 text-slate-700 ring-slate-200',
  };
}

export default function ApplicationsTable({
  applications,
  loading,
  page,
  totalPages,
  total,
  limit,
  hasActiveFilters,
  onPageChange,
  onQuickStatusChange,
  onEdit,
  onDelete,
  onOpenCreate,
  onResetFilters,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  async function handleStatusChange(appId, nextStatus) {
    setUpdatingId(appId);
    try {
      await onQuickStatusChange(appId, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleConfirmDelete(appId) {
    await onDelete(appId);
    setConfirmDeleteId(null);
  }

  if (loading && applications.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="divide-y divide-slate-100">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="p-4 flex items-center justify-between gap-4 animate-pulse">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-44 bg-slate-200 rounded" />
                <div className="h-3 w-64 bg-slate-100 rounded" />
              </div>
              <div className="h-7 w-28 bg-slate-200 rounded-full" />
              <div className="h-7 w-24 bg-slate-100 rounded-full hidden sm:block" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!loading && applications.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
          <Briefcase className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">
          {hasActiveFilters ? 'No applications match your filters' : 'No applications tracked yet'}
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          {hasActiveFilters
            ? 'Try adjusting your search query, stage filters, or follow-up toggle.'
            : 'Add your first internship or software engineering role to start tracking progress.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </button>
          )}
        </div>
      </div>
    );
  }

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 pl-5 pr-3">Company & Role</th>
              <th className="py-3.5 px-3">Type</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 px-3">Referral / Source</th>
              <th className="py-3.5 px-3">Follow-Up</th>
              <th className="py-3.5 px-3">Applied</th>
              <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {applications.map((app) => {
              const style = STATUS_STYLES[app.status] || STATUS_STYLES.Applied;
              const followUp = getFollowUpMeta(app.followUpDate, app.status);
              const isReferred = Boolean(app.referralContact?.referred);
              const isDeleting = confirmDeleteId === app._id;

              return (
                <tr
                  key={app._id}
                  className="hover:bg-slate-50/70 transition-colors group"
                >
                  <td className="py-3.5 pl-5 pr-3 max-w-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(app)}
                        className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors text-left truncate cursor-pointer"
                      >
                        {app.company}
                      </button>
                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-400 hover:text-indigo-600 shrink-0"
                          title="Open job posting"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-0.5">{app.roleTitle}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {app.locationType}
                      {app.compensation ? ` · ${app.compensation}` : ''}
                    </p>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {app.jobType}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <select
                      aria-label={`Change status for ${app.company}`}
                      value={app.status}
                      disabled={updatingId === app._id}
                      onChange={(e) => handleStatusChange(app._id, e.target.value)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset outline-none cursor-pointer transition-opacity ${
                        style.badge
                      } ${updatingId === app._id ? 'opacity-60' : ''}`}
                    >
                      {APPLICATION_STATUSES.map((statusOption) => (
                        <option key={statusOption} value={statusOption} className="bg-white text-slate-800">
                          {statusOption}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {isReferred ? (
                      <div className="inline-flex flex-col">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 w-fit">
                          <Users className="h-3 w-3" />
                          Referred
                        </span>
                        {app.referralContact?.name && (
                          <span className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[130px]">
                            by {app.referralContact.name}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">{app.source}</span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    {followUp ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${followUp.className}`}
                      >
                        <CalendarClock className="h-3 w-3" />
                        {followUp.label}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap text-xs text-slate-500">
                    {formatShortDate(app.appliedDate)}
                  </td>

                  <td className="py-3.5 pl-3 pr-5 whitespace-nowrap text-right">
                    {isDeleting ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(app._id)}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(app)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                          title="Edit application"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(app._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete application"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-100">
        {applications.map((app) => {
          const style = STATUS_STYLES[app.status] || STATUS_STYLES.Applied;
          const followUp = getFollowUpMeta(app.followUpDate, app.status);
          const isReferred = Boolean(app.referralContact?.referred);
          const isDeleting = confirmDeleteId === app._id;

          return (
            <div key={app._id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(app)}
                      className="font-semibold text-slate-900 hover:text-indigo-600 text-left truncate cursor-pointer"
                    >
                      {app.company}
                    </button>
                    {app.jobUrl && (
                      <a
                        href={app.jobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-indigo-600"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 truncate">{app.roleTitle}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {app.jobType} · {app.locationType}
                    {app.compensation ? ` · ${app.compensation}` : ''}
                  </p>
                </div>

                <select
                  aria-label={`Change status for ${app.company}`}
                  value={app.status}
                  disabled={updatingId === app._id}
                  onChange={(e) => handleStatusChange(app._id, e.target.value)}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset outline-none ${style.badge}`}
                >
                  {APPLICATION_STATUSES.map((statusOption) => (
                    <option key={statusOption} value={statusOption} className="bg-white text-slate-800">
                      {statusOption}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {isReferred ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                      <Users className="h-3 w-3" />
                      Referred
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">{app.source}</span>
                  )}

                  {followUp && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${followUp.className}`}
                    >
                      <CalendarClock className="h-3 w-3" />
                      {followUp.label}
                    </span>
                  )}
                </div>

                {isDeleting ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleConfirmDelete(app._id)}
                      className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(app)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(app._id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Footer */}
      {total > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
          <span>
            Showing <strong className="text-slate-900">{startItem}</strong>–
            <strong className="text-slate-900">{endItem}</strong> of{' '}
            <strong className="text-slate-900">{total}</strong> applications
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <span className="px-2.5 font-medium text-slate-700">
              Page {page} of {Math.max(totalPages, 1)}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
