import { Search, X, ArrowUpDown, RotateCcw, Users, ClockAlert } from 'lucide-react';
import MultiSelectDropdown from './MultiSelectDropdown.jsx';
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../constants/applications.js';

export default function FilterBar({ filters, onChangeFilters, onReset }) {
  const hasActiveFilters =
    filters.q.trim() !== '' ||
    filters.status.length > 0 ||
    filters.jobType.length > 0 ||
    filters.source.length > 0 ||
    filters.referredOnly ||
    filters.overdueFollowUp;

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-3">
      <div className="flex flex-col lg:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.q}
            onChange={(e) => onChangeFilters({ q: e.target.value })}
            placeholder="Search company or role title..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-colors"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => onChangeFilters({ q: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Multi-select dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <MultiSelectDropdown
            label="Status"
            options={APPLICATION_STATUSES}
            selected={filters.status}
            onChange={(next) => onChangeFilters({ status: next })}
          />
          <MultiSelectDropdown
            label="Job Type"
            options={JOB_TYPES}
            selected={filters.jobType}
            onChange={(next) => onChangeFilters({ jobType: next })}
          />
          <MultiSelectDropdown
            label="Source"
            options={APPLICATION_SOURCES}
            selected={filters.source}
            onChange={(next) => onChangeFilters({ source: next })}
          />
        </div>
      </div>

      {/* Toggles & Sort Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeFilters({ referredOnly: !filters.referredOnly })}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filters.referredOnly
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Referral Only
          </button>

          <button
            type="button"
            onClick={() => onChangeFilters({ overdueFollowUp: !filters.overdueFollowUp })}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filters.overdueFollowUp
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ClockAlert className="h-3.5 w-3.5" />
            Overdue Follow-ups
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-by" className="text-xs font-medium text-slate-500">
            Sort by
          </label>
          <select
            id="sort-by"
            value={filters.sortBy}
            onChange={(e) => onChangeFilters({ sortBy: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="appliedDate">Applied Date</option>
            <option value="followUpDate">Follow-Up Date</option>
            <option value="company">Company</option>
          </select>
          <button
            type="button"
            onClick={() =>
              onChangeFilters({ order: filters.order === 'asc' ? 'desc' : 'asc' })
            }
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            title="Toggle sort direction"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
            {filters.order === 'asc' ? 'Asc' : 'Desc'}
          </button>
        </div>
      </div>
    </div>
  );
}
