import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Plus, LogOut, LayoutList, BarChart3 } from 'lucide-react';
import { applicationsApi } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import SummaryCards from './SummaryCards.jsx';
import FilterBar from './FilterBar.jsx';
import ApplicationsTable from './ApplicationsTable.jsx';
import ApplicationDrawer from './ApplicationDrawer.jsx';
import AnalyticsView from './AnalyticsView.jsx';

const DEFAULT_FILTERS = {
  q: '',
  status: [],
  jobType: [],
  source: [],
  referredOnly: false,
  overdueFollowUp: false,
  sortBy: 'appliedDate',
  order: 'desc',
};

const PAGE_LIMIT = 10;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('tracker');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [tableLoading, setTableLoading] = useState(true);

  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(filters.q);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const fetchApplications = useCallback(async () => {
    setTableLoading(true);
    try {
      const res = await applicationsApi.list({
        q: debouncedQuery.trim() || undefined,
        status: filters.status,
        jobType: filters.jobType,
        source: filters.source,
        referredOnly: filters.referredOnly ? 'true' : undefined,
        overdueFollowUp: filters.overdueFollowUp ? 'true' : undefined,
        sortBy: filters.sortBy,
        order: filters.order,
        page,
        limit: PAGE_LIMIT,
      });
      setApplications(res.data || []);
      setPagination({
        total: res.total || 0,
        totalPages: res.totalPages || 0,
      });
    } catch (err) {
      toast.error(err.message || 'Failed to load applications.');
    } finally {
      setTableLoading(false);
    }
  }, [
    debouncedQuery,
    filters.status,
    filters.jobType,
    filters.source,
    filters.referredOnly,
    filters.overdueFollowUp,
    filters.sortBy,
    filters.order,
    page,
    toast,
  ]);

  const fetchAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const res = await applicationsApi.analytics();
      setAnalytics(res);
    } catch (err) {
      toast.error(err.message || 'Failed to load analytics.');
    } finally {
      setAnalyticsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  function handleChangeFilters(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }

  function handleToggleOverdueFromCard() {
    setActiveTab('tracker');
    setFilters((prev) => ({ ...prev, overdueFollowUp: !prev.overdueFollowUp }));
    setPage(1);
  }

  function handleOpenCreate() {
    setEditingApp(null);
    setDrawerOpen(true);
  }

  function handleOpenEdit(app) {
    setEditingApp(app);
    setDrawerOpen(true);
  }

  async function handleQuickStatusChange(appId, nextStatus) {
    try {
      const res = await applicationsApi.update(appId, { status: nextStatus });
      setApplications((prev) =>
        prev.map((item) => (item._id === appId ? res.data : item))
      );
      toast.success(`Status updated to ${nextStatus}`);
      fetchAnalytics();
    } catch (err) {
      toast.error(err.message || 'Could not update status.');
    }
  }

  async function handleSaveApplication(payload, existingId) {
    try {
      if (existingId) {
        await applicationsApi.update(existingId, payload);
        toast.success('Application updated.');
      } else {
        await applicationsApi.create(payload);
        toast.success('Application added.');
        setPage(1);
      }
      setDrawerOpen(false);
      setEditingApp(null);
      await Promise.all([fetchApplications(), fetchAnalytics()]);
    } catch (err) {
      toast.error(err.message || 'Failed to save application.');
      throw err;
    }
  }

  async function handleDeleteApplication(appId) {
    try {
      await applicationsApi.remove(appId);
      toast.success('Application deleted.');
      if (applications.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchApplications();
      }
      await fetchAnalytics();
    } catch (err) {
      toast.error(err.message || 'Failed to delete application.');
    }
  }

  const hasActiveFilters =
    filters.q.trim() !== '' ||
    filters.status.length > 0 ||
    filters.jobType.length > 0 ||
    filters.source.length > 0 ||
    filters.referredOnly ||
    filters.overdueFollowUp;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                CareerTrack
              </span>
              <span className="hidden sm:inline-block ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                Pipeline & Analytics
              </span>
            </div>
          </div>

          {/* Center Tabs */}
          <nav className="flex items-center rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('tracker')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'tracker'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-4 w-4" />
              Tracker
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Analytics
            </button>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Application</span>
              <span className="sm:hidden">Add</span>
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name}</p>
                <p className="text-[11px] text-slate-400 leading-tight">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={logout}
              className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex-1">
        <SummaryCards
          analytics={analytics}
          loading={analyticsLoading}
          overdueActive={filters.overdueFollowUp}
          onToggleOverdueFilter={handleToggleOverdueFromCard}
        />

        {activeTab === 'tracker' ? (
          <div className="space-y-4">
            <FilterBar
              filters={filters}
              onChangeFilters={handleChangeFilters}
              onReset={handleResetFilters}
            />

            <ApplicationsTable
              applications={applications}
              loading={tableLoading}
              page={page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              limit={PAGE_LIMIT}
              hasActiveFilters={hasActiveFilters}
              onPageChange={setPage}
              onQuickStatusChange={handleQuickStatusChange}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteApplication}
              onOpenCreate={handleOpenCreate}
              onResetFilters={handleResetFilters}
            />
          </div>
        ) : (
          <AnalyticsView
            analytics={analytics}
            loading={analyticsLoading}
            onOpenCreate={handleOpenCreate}
          />
        )}
      </main>

      <ApplicationDrawer
        open={drawerOpen}
        application={editingApp}
        onClose={() => {
          setDrawerOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSaveApplication}
      />
    </div>
  );
}
