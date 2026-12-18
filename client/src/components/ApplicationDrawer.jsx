import { useEffect, useState } from 'react';
import { X, History, Users, Save } from 'lucide-react';
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  JOB_TYPES,
  LOCATION_TYPES,
  STATUS_STYLES,
} from '../constants/applications.js';

function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function getInitialFormState(application) {
  if (!application) {
    return {
      company: '',
      roleTitle: '',
      jobType: 'Internship',
      locationType: 'Hybrid',
      compensation: '',
      source: 'LinkedIn',
      status: 'Applied',
      appliedDate: toDateInputValue(new Date()),
      followUpDate: '',
      jobUrl: '',
      notes: '',
      referralContact: {
        referred: false,
        name: '',
        emailOrHandle: '',
        notes: '',
      },
    };
  }

  return {
    company: application.company || '',
    roleTitle: application.roleTitle || '',
    jobType: application.jobType || 'Internship',
    locationType: application.locationType || 'Hybrid',
    compensation: application.compensation || '',
    source: application.source || 'LinkedIn',
    status: application.status || 'Applied',
    appliedDate: toDateInputValue(application.appliedDate),
    followUpDate: toDateInputValue(application.followUpDate),
    jobUrl: application.jobUrl || '',
    notes: application.notes || '',
    referralContact: {
      referred: Boolean(application.referralContact?.referred),
      name: application.referralContact?.name || '',
      emailOrHandle: application.referralContact?.emailOrHandle || '',
      notes: application.referralContact?.notes || '',
    },
  };
}

export default function ApplicationDrawer({ open, application, onClose, onSave }) {
  const [form, setForm] = useState(() => getInitialFormState(application));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const isEditing = Boolean(application?._id);

  useEffect(() => {
    if (open) {
      setForm(getInitialFormState(application));
      setErrors({});
    }
  }, [open, application]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function updateReferralField(field, value) {
    setForm((prev) => ({
      ...prev,
      referralContact: {
        ...prev.referralContact,
        [field]: value,
      },
    }));
  }

  function validate() {
    const nextErrors = {};
    if (!form.company.trim()) nextErrors.company = 'Company name is required.';
    if (!form.roleTitle.trim()) nextErrors.roleTitle = 'Role title is required.';
    if (form.jobUrl.trim()) {
      try {
        new URL(form.jobUrl.trim());
      } catch {
        nextErrors.jobUrl = 'Enter a valid URL (including https://).';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        company: form.company.trim(),
        roleTitle: form.roleTitle.trim(),
        jobType: form.jobType,
        locationType: form.locationType,
        compensation: form.compensation.trim(),
        source: form.source,
        status: form.status,
        appliedDate: form.appliedDate || new Date().toISOString().slice(0, 10),
        followUpDate: form.followUpDate || null,
        jobUrl: form.jobUrl.trim(),
        notes: form.notes.trim(),
        referralContact: {
          referred: Boolean(form.referralContact.referred),
          name: form.referralContact.name.trim(),
          emailOrHandle: form.referralContact.emailOrHandle.trim(),
          notes: form.referralContact.notes.trim(),
        },
      };
      await onSave(payload, application?._id);
    } finally {
      setSaving(false);
    }
  }

  const stageHistory = Array.isArray(application?.stageHistory)
    ? [...application.stageHistory].sort(
        (a, b) => new Date(a.changedAt).getTime() - new Date(b.changedAt).getTime()
      )
    : [];

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? `Edit ${application.company}` : 'Add Application'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update details, referral info, or stage progression.'
                : 'Track a new internship or job opportunity.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form id="application-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="app-company" className="block text-xs font-semibold text-slate-700 mb-1">
                Company *
              </label>
              <input
                id="app-company"
                type="text"
                value={form.company}
                onChange={(e) => updateField('company', e.target.value)}
                placeholder="e.g. Stripe"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${
                  errors.company
                    ? 'border-rose-300 focus:border-rose-500'
                    : 'border-slate-300 focus:border-indigo-500'
                }`}
              />
              {errors.company && <p className="mt-1 text-xs text-rose-600">{errors.company}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="app-role" className="block text-xs font-semibold text-slate-700 mb-1">
                Role Title *
              </label>
              <input
                id="app-role"
                type="text"
                value={form.roleTitle}
                onChange={(e) => updateField('roleTitle', e.target.value)}
                placeholder="e.g. Software Engineer Intern"
                className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${
                  errors.roleTitle
                    ? 'border-rose-300 focus:border-rose-500'
                    : 'border-slate-300 focus:border-indigo-500'
                }`}
              />
              {errors.roleTitle && <p className="mt-1 text-xs text-rose-600">{errors.roleTitle}</p>}
            </div>

            <div>
              <label htmlFor="app-job-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Job Type
              </label>
              <select
                id="app-job-type"
                value={form.jobType}
                onChange={(e) => updateField('jobType', e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-location" className="block text-xs font-semibold text-slate-700 mb-1">
                Location Type
              </label>
              <select
                id="app-location"
                value={form.locationType}
                onChange={(e) => updateField('locationType', e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {LOCATION_TYPES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                id="app-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-source" className="block text-xs font-semibold text-slate-700 mb-1">
                Source
              </label>
              <select
                id="app-source"
                value={form.source}
                onChange={(e) => {
                  const nextSource = e.target.value;
                  updateField('source', nextSource);
                  if (nextSource === 'Referral' && !form.referralContact.referred) {
                    updateReferralField('referred', true);
                  }
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                {APPLICATION_SOURCES.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="app-applied-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Applied Date
              </label>
              <input
                id="app-applied-date"
                type="date"
                value={form.appliedDate}
                onChange={(e) => updateField('appliedDate', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="app-followup-date" className="block text-xs font-semibold text-slate-700 mb-1">
                Follow-Up Date
              </label>
              <input
                id="app-followup-date"
                type="date"
                value={form.followUpDate}
                onChange={(e) => updateField('followUpDate', e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="app-comp" className="block text-xs font-semibold text-slate-700 mb-1">
                Compensation
              </label>
              <input
                id="app-comp"
                type="text"
                value={form.compensation}
                onChange={(e) => updateField('compensation', e.target.value)}
                placeholder="e.g. $55/hr or 16 LPA"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="app-url" className="block text-xs font-semibold text-slate-700 mb-1">
                Job URL
              </label>
              <input
                id="app-url"
                type="url"
                value={form.jobUrl}
                onChange={(e) => updateField('jobUrl', e.target.value)}
                placeholder="https://..."
                className={`w-full rounded-xl border px-3.5 py-2 text-sm outline-none ${
                  errors.jobUrl
                    ? 'border-rose-300 focus:border-rose-500'
                    : 'border-slate-300 focus:border-indigo-500'
                }`}
              />
              {errors.jobUrl && <p className="mt-1 text-xs text-rose-600">{errors.jobUrl}</p>}
            </div>
          </div>

          {/* Referral Details */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-semibold text-slate-800">Referral Details</span>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.referralContact.referred}
                  onChange={(e) => updateReferralField('referred', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Referred application
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Referrer Name
                </label>
                <input
                  type="text"
                  value={form.referralContact.name}
                  onChange={(e) => updateReferralField('name', e.target.value)}
                  placeholder="Priya Nair"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Email or Handle
                </label>
                <input
                  type="text"
                  value={form.referralContact.emailOrHandle}
                  onChange={(e) => updateReferralField('emailOrHandle', e.target.value)}
                  placeholder="priya@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Referral Notes
                </label>
                <input
                  type="text"
                  value={form.referralContact.notes}
                  onChange={(e) => updateReferralField('notes', e.target.value)}
                  placeholder="Context on how you connected..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* General Notes */}
          <div>
            <label htmlFor="app-notes" className="block text-xs font-semibold text-slate-700 mb-1">
              Notes
            </label>
            <textarea
              id="app-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Interview prep topics, recruiter feedback, key deadlines..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 resize-y"
            />
          </div>

          {/* Stage History Timeline */}
          {isEditing && stageHistory.length > 0 && (
            <div className="border-t border-slate-200 pt-5">
              <div className="flex items-center gap-2 mb-3">
                <History className="h-4 w-4 text-slate-500" />
                <h3 className="text-sm font-semibold text-slate-800">Stage History</h3>
              </div>
              <ol className="relative border-l border-slate-200 ml-2 space-y-3">
                {stageHistory.map((item, idx) => {
                  const style = STATUS_STYLES[item.stage] || STATUS_STYLES.Applied;
                  return (
                    <li key={`${item.stage}-${idx}`} className="ml-4">
                      <span
                        className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full ring-2 ring-white ${style.dot}`}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800">{item.stage}</span>
                        <span className="text-[11px] text-slate-500">
                          {new Date(item.changedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50/60 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="application-form"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Application'}
          </button>
        </div>
      </aside>
    </div>
  );
}
