import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  AreaChart,
  Area,
} from 'recharts';
import { BarChart3, TrendingUp, Users, Sparkles, CalendarClock } from 'lucide-react';
import { STATUS_STYLES } from '../constants/applications.js';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-md text-xs">
      <p className="font-semibold text-slate-800">{label}</p>
      <p className="text-indigo-600 font-medium mt-0.5">
        {payload[0].value} {payload[0].value === 1 ? 'application' : 'applications'}
      </p>
    </div>
  );
}

export default function AnalyticsView({ analytics, loading, onOpenCreate }) {
  if (loading && !analytics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className="h-72 rounded-2xl border border-slate-200 bg-white p-6 animate-pulse"
          >
            <div className="h-4 w-44 bg-slate-200 rounded mb-6" />
            <div className="h-48 w-full bg-slate-100 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  const totalApplications = analytics?.summary?.totalApplications || 0;
  if (totalApplications === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
          <BarChart3 className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No analytics data yet</h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          Add a few applications to visualize your funnel breakdown, weekly application trend, and
          referral conversion rates.
        </p>
        <button
          type="button"
          onClick={onOpenCreate}
          className="mt-5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
        >
          Add First Application
        </button>
      </div>
    );
  }

  const stageData = (analytics.stageBreakdown || []).map((item) => ({
    ...item,
    shortLabel: item.stage === 'OA / Assignment' ? 'OA' : item.stage,
    color: STATUS_STYLES[item.stage]?.chart || '#6366f1',
  }));

  const weeklyData = analytics.weeklyVolume || [];
  const conversions = analytics.conversions || {};
  const referred = conversions.referred || { total: 0, responded: 0, responseRate: 0, offers: 0 };
  const nonReferred = conversions.nonReferred || { total: 0, responded: 0, responseRate: 0, offers: 0 };
  const rateDelta = Math.round((referred.responseRate - nonReferred.responseRate) * 10) / 10;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Funnel / Stage Distribution Chart */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Stage Distribution</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Current pipeline spread across all {totalApplications} applications
              </p>
            </div>
            <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <BarChart3 className="h-4 w-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {stageData.map((entry) => (
                    <Cell key={entry.stage} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Application Trend Chart */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Weekly Application Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Volume submitted per week over the last 8 weeks
              </p>
            </div>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 8, right: 8, left: -20, bottom: 4 }}>
                <defs>
                  <linearGradient id="weeklyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fill="url(#weeklyFill)"
                  activeDot={{ r: 5, fill: '#4f46e5' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Referral vs Cold Apply & Pipeline Conversion Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Referral vs. Cold Apply Comparison */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Referral vs. Cold Apply Response Rate
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Compares submitted applications that progressed to OA, Interview, or Offer
              </p>
            </div>
            {referred.total > 0 && nonReferred.total > 0 && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                  rateDelta >= 0
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {rateDelta >= 0 ? `+${rateDelta}%` : `${rateDelta}%`} referral lift
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Referred */}
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <Users className="h-4 w-4" />
                  Referred Applications
                </span>
                <span className="text-xl font-bold text-emerald-700">
                  {referred.responseRate}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full rounded-full bg-emerald-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${Math.min(referred.responseRate, 100)}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-600">
                {referred.responded} responded out of {referred.total} submitted ·{' '}
                {referred.offers} {referred.offers === 1 ? 'offer' : 'offers'}
              </p>
            </div>

            {/* Cold / Non-Referred */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Non-Referred / Cold Apply
                </span>
                <span className="text-xl font-bold text-slate-900">
                  {nonReferred.responseRate}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-slate-600 transition-all duration-500"
                  style={{ width: `${Math.min(nonReferred.responseRate, 100)}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-600">
                {nonReferred.responded} responded out of {nonReferred.total} submitted ·{' '}
                {nonReferred.offers} {nonReferred.offers === 1 ? 'offer' : 'offers'}
              </p>
            </div>
          </div>
        </div>

        {/* Conversion & Pipeline Health Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Funnel Efficiency</h3>
            <CalendarClock className="h-4 w-4 text-slate-400" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-xs font-medium text-slate-600">Application → Response</span>
              <span className="text-sm font-bold text-slate-900">
                {conversions.applicationToResponseRate ?? 0}%
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-xs font-medium text-slate-600">Interview → Offer</span>
              <span className="text-sm font-bold text-emerald-700">
                {conversions.interviewToOfferRate ?? 0}%
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-xs font-medium text-slate-600">Active Pipeline</span>
              <span className="text-sm font-bold text-indigo-600">
                {analytics?.summary?.activePipeline ?? 0} roles
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-xs font-medium text-slate-600">Upcoming Follow-Ups (7d)</span>
              <span className="text-sm font-bold text-amber-700">
                {analytics?.followUps?.upcomingCount ?? 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
