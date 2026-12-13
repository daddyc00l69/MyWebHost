import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  ChevronsUpDown,
  Copy,
  Database,
  ExternalLink,
  Eye,
  FolderGit2,
  GitBranch,
  Layers,
  LayoutGrid,
  List,
  Menu,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Server,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type {
  NotificationItem,
  PageRoute,
  ProjectItem,
  ProjectSubTab,
  StorageStore,
  ThemeMode,
} from '../types';
import { FicraftMark, FrameworkBadge } from '../components/FicraftIcons';
import { ProjectWorkspaceView } from '../components/ProjectWorkspaceView';
import { ThemeSegmentedControl } from '../components/ThemeSegmentedControl';

interface DashboardPageProps {
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onNavigate: (page: PageRoute) => void;
  projects: ProjectItem[];
  stores: StorageStore[];
  selectedProjectId: string | null;
  selectedProjectTab: ProjectSubTab;
  onSelectProject: (id: string | null, tab?: ProjectSubTab) => void;
  onUpdateProject: (updated: ProjectItem) => void;
  onToggleStoreProject: (storeId: string, projectId: string) => void;
  onCreateStore: (kind: StorageStore['kind']) => void;
  onDeleteProject: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onResetWorkspace: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenCommandPalette: () => void;
  onOpenLinkModal: () => void;
  onOpenAskAi: () => void;
  onCopyOnboarding: () => void;
  onNotify: (msg: string) => void;
}

export function DashboardPage({
  theme,
  onThemeChange,
  onNavigate,
  projects,
  stores,
  selectedProjectId,
  selectedProjectTab,
  onSelectProject,
  onUpdateProject,
  onToggleStoreProject,
  onCreateStore,
  onDeleteProject,
  onToggleFavorite,
  onResetWorkspace,
  notifications,
  onMarkAllRead,
  onOpenCommandPalette,
  onOpenLinkModal,
  onOpenAskAi,
  onCopyOnboarding,
  onNotify,
}: DashboardPageProps) {
  const [workspaceTab, setWorkspaceTab] = useState<
    'apps' | 'vps' | 'storage' | 'usage' | 'previews'
  >('apps');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [scopeMenuOpen, setScopeMenuOpen] = useState(false);
  const [activeScope, setActiveScope] = useState('My Workspace');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<
    'all' | 'vps' | 'microfrontend' | 'favorites'
  >('all');
  const [sortBy, setSortBy] = useState<'activity' | 'name'>('activity');
  const [openMenuCardId, setOpenMenuCardId] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeProject = projects.find((p) => p.id === selectedProjectId) || null;
  const vpsProjects = projects.filter((p) => p.runtimeMode === 'VPS Full-Stack Node');

  const totalDeployments = projects.reduce((sum, p) => sum + p.deployments.length, 0);
  const totalDomains = projects.reduce((sum, p) => sum + p.domains.length, 0);
  const totalEnvVars = projects.reduce((sum, p) => sum + p.envVars.length, 0);
  const totalContainers = projects.reduce(
    (sum, p) => sum + p.imageStats.containers.length,
    0
  );

  const livePreviews = useMemo(
    () =>
      projects.flatMap((p) =>
        p.deployments.slice(0, 1).map((d) => ({
          id: `${p.id}-${d.id}`,
          projectId: p.id,
          projectName: p.name,
          branch: d.branch,
          repo: p.repo,
          commit: d.commitMsg,
          url: d.url,
          env: d.env,
        }))
      ),
    [projects]
  );

  const liveMetrics = [
    {
      id: 'apps',
      label: 'Active Applications',
      desc: 'Projects registered in this workspace.',
      used: projects.length,
      limit: 20,
    },
    {
      id: 'vps',
      label: 'VPS Full-Stack Nodes',
      desc: 'Applications configured with persistent Node/Express runtime.',
      used: vpsProjects.length,
      limit: 10,
    },
    {
      id: 'stores',
      label: 'Storage Stores',
      desc: 'Provisioned Postgres, Blob, Global Config, and Redis stores.',
      used: stores.length,
      limit: 10,
    },
    {
      id: 'deployments',
      label: 'Deployments',
      desc: 'Total deployment records across workspace applications.',
      used: totalDeployments,
      limit: 100,
    },
    {
      id: 'domains',
      label: 'Configured Domains',
      desc: 'Production and preview domains bound to applications.',
      used: totalDomains,
      limit: 50,
    },
    {
      id: 'env-vars',
      label: 'Environment Variables',
      desc: 'Encrypted Secret and Config variables across applications.',
      used: totalEnvVars,
      limit: 200,
    },
    {
      id: 'containers',
      label: 'Container Repositories',
      desc: 'OCI repositories created inside application image settings.',
      used: totalContainers,
      limit: 25,
    },
  ];

  const filteredProjects = useMemo(() => {
    let list = [...projects];
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.domain.toLowerCase().includes(q) ||
          p.repo.toLowerCase().includes(q) ||
          p.runtimeMode.toLowerCase().includes(q)
      );
    }
    if (filterCategory === 'microfrontend') list = list.filter((p) => p.isMicrofrontend);
    else if (filterCategory === 'favorites') list = list.filter((p) => p.isFavorite);
    else if (filterCategory === 'vps')
      list = list.filter((p) => p.runtimeMode === 'VPS Full-Stack Node');

    if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite)));
    return list;
  }, [projects, searchQuery, filterCategory, sortBy]);

  const closeAllPopovers = () => {
    setScopeMenuOpen(false);
    setUserMenuOpen(false);
    setNotificationsOpen(false);
    setFilterOpen(false);
    setOpenMenuCardId(null);
  };

  const sidebarSections: {
    id: 'apps' | 'vps' | 'storage' | 'usage' | 'previews';
    label: string;
    icon: typeof Layers;
    count?: number;
  }[] = [
    { id: 'apps', label: 'Applications', icon: LayoutGrid, count: projects.length },
    { id: 'vps', label: 'VPS Nodes', icon: Server, count: vpsProjects.length },
    { id: 'storage', label: 'Storage & DB', icon: Database, count: stores.length },
    { id: 'usage', label: 'Resources', icon: Activity },
    { id: 'previews', label: 'Previews', icon: Eye, count: livePreviews.length },
  ];

  const activeSectionLabel =
    sidebarSections.find((s) => s.id === workspaceTab)?.label || 'Applications';

  return (
    <div
      className="min-h-screen lg:h-screen lg:overflow-hidden flex bg-[var(--fc-bg)] text-[var(--fc-text)]"
      onClick={closeAllPopovers}
    >
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-[236px] shrink-0 border-r border-[var(--fc-border)] apple-vibrancy flex flex-col transition-transform duration-200 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-13 px-3.5 flex items-center justify-between border-b border-[var(--fc-border)]">
          <div className="relative flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                closeAllPopovers();
                setScopeMenuOpen((v) => !v);
              }}
              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-md bg-[var(--fc-text)] text-[var(--fc-bg-pure)] flex items-center justify-center shrink-0">
                  <FicraftMark className="w-3.5 h-3.5" />
                </span>
                <span className="text-[13px] font-semibold truncate">{activeScope}</span>
              </span>
              <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)] shrink-0" />
            </button>

            {scopeMenuOpen && (
              <div className="absolute left-0 top-11 w-56 rounded-2xl liquid-glass-float p-1.5 z-50">
                {['My Workspace', 'Team Workspace'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setActiveScope(s);
                      setScopeMenuOpen(false);
                      onNotify(`Switched workspace to ${s}`);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                  >
                    <span className="font-medium">{s}</span>
                    {activeScope === s && <Check className="w-3.5 h-3.5 text-[var(--fc-accent)]" />}
                  </button>
                ))}
                <div className="my-1 border-t border-[var(--fc-border)]" />
                <button
                  type="button"
                  onClick={() => {
                    setScopeMenuOpen(false);
                    onNavigate('landing');
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                >
                  <span>MyWebHost Landing Page</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="p-3 pb-2">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-[var(--fc-surface-solid)] border border-[var(--fc-border)] text-xs text-[var(--fc-text-secondary)] hover:border-[var(--fc-border-strong)] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Search...
            </span>
            <kbd className="text-[10px] text-[var(--fc-text-tertiary)]">⌘K</kbd>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto apple-scroll px-2.5 py-2 space-y-5">
          <div>
            <div className="px-2.5 mb-1.5 text-[11px] font-semibold text-[var(--fc-text-tertiary)]">
              Workspace
            </div>
            <nav className="space-y-0.5">
              {sidebarSections.map((sec) => {
                const Icon = sec.icon;
                const active = !activeProject && workspaceTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(null);
                      setWorkspaceTab(sec.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--fc-accent-soft)] text-[var(--fc-accent)] font-medium'
                        : 'text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{sec.label}</span>
                    </span>
                    {sec.count !== undefined && (
                      <span className="text-[11px] text-[var(--fc-text-tertiary)] tabular-nums">
                        {sec.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-2.5 mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[var(--fc-text-tertiary)]">
                Applications
              </span>
              <button
                type="button"
                onClick={onOpenLinkModal}
                title="Deploy new app"
                className="text-[var(--fc-text-tertiary)] hover:text-[var(--fc-text)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {projects.length === 0 ? (
              <div className="px-2.5 py-1 text-[11px] text-[var(--fc-text-tertiary)]">
                None yet
              </div>
            ) : (
              <div className="space-y-0.5">
                {projects.slice(0, 6).map((p) => {
                  const isSelected = activeProject?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectProject(p.id, 'overview');
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--fc-surface-solid)] text-[var(--fc-text)] font-medium shadow-xs border border-[var(--fc-border)]'
                          : 'text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)]'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            p.paused
                              ? 'bg-[var(--fc-amber)]'
                              : p.hasProduction
                                ? 'bg-[var(--fc-green-dot)]'
                                : 'bg-[var(--fc-text-tertiary)]'
                          }`}
                        />
                        <span className="truncate">{p.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="p-2.5 border-t border-[var(--fc-border)] flex items-center justify-between gap-1 relative">
          <div className="relative flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                closeAllPopovers();
                setUserMenuOpen((v) => !v);
              }}
              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 rounded-full bg-[var(--fc-text)] text-[var(--fc-bg-pure)] text-[11px] font-semibold flex items-center justify-center shrink-0">
                  F
                </span>
                <span className="text-xs font-medium truncate">Account</span>
              </span>
              <MoreHorizontal className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)]" />
            </button>

            {userMenuOpen && (
              <div className="absolute left-0 bottom-11 w-60 rounded-2xl liquid-glass-float p-2.5 z-50 space-y-1.5">
                <div className="px-2.5 py-1.5 border-b border-[var(--fc-border)]">
                  <div className="text-xs font-semibold">{activeScope}</div>
                  <div className="text-[11px] text-[var(--fc-text-tertiary)]">
                    Local browser workspace
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onNavigate('landing');
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                >
                  <span>MyWebHost Landing Page</span>
                  <ExternalLink className="w-3 h-3 text-[var(--fc-text-tertiary)]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onCopyOnboarding();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                >
                  <span>Copy CLI Command</span>
                  <Copy className="w-3 h-3 text-[var(--fc-text-tertiary)]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onResetWorkspace();
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs text-[var(--fc-red)] hover:bg-red-500/10 cursor-pointer"
                >
                  <span>Clear Local Data</span>
                  <RotateCcw className="w-3 h-3" />
                </button>
                <div className="flex items-center justify-between px-2.5 py-1 pt-1 border-t border-[var(--fc-border)]">
                  <span className="text-xs text-[var(--fc-text-secondary)]">Appearance</span>
                  <ThemeSegmentedControl theme={theme} onChange={onThemeChange} compact />
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-screen">
        <header className="h-13 shrink-0 px-4 sm:px-7 border-b border-[var(--fc-border)] bg-[var(--fc-bg-pure)]/85 backdrop-blur-xl flex items-center justify-between gap-4 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMobileSidebarOpen((v) => !v);
              }}
              className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-[13px] min-w-0">
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                className="text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] cursor-pointer truncate"
              >
                {activeScope}
              </button>
              <span className="text-[var(--fc-text-tertiary)]">/</span>
              <span className="font-semibold truncate">
                {activeProject ? activeProject.name : activeSectionLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAskAi}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Assistant
            </button>

            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
            >
              Landing
            </button>

            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  closeAllPopovers();
                  setNotificationsOpen((v) => !v);
                }}
                className="relative w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fc-surface-subtle)] text-[var(--fc-text-secondary)] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[var(--fc-accent)]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-10 w-80 rounded-2xl liquid-glass-float p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--fc-border)]">
                    <span className="text-xs font-semibold">Activity</span>
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-[11px] text-[var(--fc-accent)] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-[var(--fc-text-tertiary)]">
                      No activity yet
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-64 overflow-y-auto apple-scroll">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs ${
                            n.unread ? 'bg-[var(--fc-surface-subtle)]' : ''
                          }`}
                        >
                          <div className="font-medium leading-snug">{n.title}</div>
                          <div className="text-[10px] text-[var(--fc-text-tertiary)] mt-1">
                            {n.project} · {n.time}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenLinkModal}
              className="btn-apple-blue inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Deploy App
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto apple-scroll px-4 sm:px-7 py-7">
          {activeProject ? (
            <ProjectWorkspaceView
              key={`${activeProject.id}-${selectedProjectTab}`}
              project={activeProject}
              stores={stores}
              initialTab={selectedProjectTab}
              onBack={() => onSelectProject(null)}
              onUpdateProject={onUpdateProject}
              onToggleStoreProject={onToggleStoreProject}
              onDeleteProject={onDeleteProject}
              onToggleFavorite={onToggleFavorite}
              onNotify={onNotify}
            />
          ) : (
            <div className="max-w-[1140px] mx-auto space-y-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                    {activeSectionLabel}
                  </h1>
                  <p className="text-sm text-[var(--fc-text-secondary)] mt-1">
                    {projects.length} application{projects.length === 1 ? '' : 's'} ·{' '}
                    {vpsProjects.length} VPS node{vpsProjects.length === 1 ? '' : 's'} ·{' '}
                    {stores.length} storage store{stores.length === 1 ? '' : 's'}
                  </p>
                </div>

                {workspaceTab === 'apps' && projects.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] w-56 sm:w-64">
                      <Search className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)] shrink-0" />
                      <input
                        id="search-projects"
                        name="search-projects"
                        ref={searchInputRef}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Filter apps..."
                        className="w-full bg-transparent text-xs outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="text-[var(--fc-text-tertiary)] hover:text-[var(--fc-text)] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="relative" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => {
                          closeAllPopovers();
                          setFilterOpen((v) => !v);
                        }}
                        className="h-8 px-3 rounded-lg bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Filter
                      </button>

                      {filterOpen && (
                        <div className="absolute right-0 top-10 w-52 rounded-2xl liquid-glass-float p-2.5 z-40 space-y-2 text-xs">
                          <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--fc-text-tertiary)]">
                            Runtime
                          </div>
                          {(
                            [
                              { id: 'all', label: 'All Applications' },
                              { id: 'vps', label: 'VPS Full-Stack Nodes' },
                              { id: 'favorites', label: 'Favorites' },
                              { id: 'microfrontend', label: 'Linked / Microfrontends' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setFilterCategory(opt.id)}
                              className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                            >
                              <span>{opt.label}</span>
                              {filterCategory === opt.id && (
                                <Check className="w-3.5 h-3.5 text-[var(--fc-accent)]" />
                              )}
                            </button>
                          ))}
                          <div className="border-t border-[var(--fc-border)] pt-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--fc-text-tertiary)]">
                            Sort
                          </div>
                          {(
                            [
                              { id: 'activity', label: 'Activity' },
                              { id: 'name', label: 'Name' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSortBy(opt.id)}
                              className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                            >
                              <span>{opt.label}</span>
                              {sortBy === opt.id && (
                                <Check className="w-3.5 h-3.5 text-[var(--fc-accent)]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="h-8 p-0.5 rounded-lg bg-[var(--fc-border)]/60 inline-flex items-center">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={`h-7 w-7 rounded-md flex items-center justify-center cursor-pointer ${
                          viewMode === 'grid'
                            ? 'bg-[var(--fc-surface-solid)] shadow-xs text-[var(--fc-text)]'
                            : 'text-[var(--fc-text-tertiary)]'
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        className={`h-7 w-7 rounded-md flex items-center justify-center cursor-pointer ${
                          viewMode === 'list'
                            ? 'bg-[var(--fc-surface-solid)] shadow-xs text-[var(--fc-text)]'
                            : 'text-[var(--fc-text-tertiary)]'
                        }`}
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Workspace Summary Cards */}
              {workspaceTab === 'apps' && (
                <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-2xl apple-card p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[var(--fc-text-secondary)]">
                      <span>Applications</span>
                      <span className="tabular-nums font-medium text-[var(--fc-text)]">
                        {projects.length} / 20
                      </span>
                    </div>
                    <div className="text-xl font-semibold tabular-nums">
                      {projects.length}{' '}
                      <span className="text-xs font-normal text-[var(--fc-text-tertiary)]">
                        configured
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--fc-surface-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--fc-accent)] transition-all"
                        style={{ width: `${Math.min(100, (projects.length / 20) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl apple-card p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[var(--fc-text-secondary)]">
                      <span>Storage &amp; Databases</span>
                      <span className="tabular-nums font-medium text-[var(--fc-text)]">
                        {stores.length} / 10
                      </span>
                    </div>
                    <div className="text-xl font-semibold tabular-nums">
                      {stores.length}{' '}
                      <span className="text-xs font-normal text-[var(--fc-text-tertiary)]">
                        provisioned
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--fc-surface-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--fc-green-dot)] transition-all"
                        style={{ width: `${Math.min(100, (stores.length / 10) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWorkspaceTab('vps')}
                    className="rounded-2xl apple-card p-5 space-y-3 text-left hover:border-[var(--fc-border-strong)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs text-[var(--fc-text-secondary)]">
                      <span>VPS Runtime Nodes</span>
                      <span className="font-medium text-[var(--fc-text)]">
                        {vpsProjects.length} active
                      </span>
                    </div>
                    <div className="text-xl font-semibold tabular-nums">
                      {totalDomains}{' '}
                      <span className="text-xs font-normal text-[var(--fc-text-tertiary)]">
                        domain{totalDomains === 1 ? '' : 's'} bound
                      </span>
                    </div>
                    <div className="text-xs text-[var(--fc-accent)] font-medium">
                      View VPS nodes &rsaquo;
                    </div>
                  </button>
                </section>
              )}

              {/* VIEW: APPLICATIONS */}
              {workspaceTab === 'apps' && (
                <section>
                  {filteredProjects.length === 0 ? (
                    <div className="rounded-2xl apple-card p-12 text-center space-y-3">
                      <h2 className="text-base font-semibold">
                        {projects.length === 0
                          ? 'No applications yet'
                          : 'No matching applications'}
                      </h2>
                      <p className="text-xs text-[var(--fc-text-secondary)] max-w-sm mx-auto">
                        {projects.length === 0
                          ? 'Deploy or link your first application to manage builds, VPS runtimes, domains, storage, and environment variables.'
                          : 'Try clearing your search or runtime filter.'}
                      </p>
                      <div className="pt-1">
                        {projects.length === 0 ? (
                          <button
                            type="button"
                            onClick={onOpenLinkModal}
                            className="btn-apple-blue px-5 py-2 rounded-full text-xs font-medium cursor-pointer"
                          >
                            + Deploy Your First App
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setFilterCategory('all');
                            }}
                            className="px-4 py-1.5 rounded-full text-xs border border-[var(--fc-border-strong)] cursor-pointer"
                          >
                            Reset Filters
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div
                      className={
                        viewMode === 'grid'
                          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                          : 'rounded-2xl apple-card divide-y divide-[var(--fc-border)] overflow-hidden'
                      }
                    >
                      {filteredProjects.map((project) => {
                        const menuOpen = openMenuCardId === project.id;

                        if (viewMode === 'list') {
                          return (
                            <div
                              key={project.id}
                              onClick={() => onSelectProject(project.id, 'overview')}
                              className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[var(--fc-surface-hover)] transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <FrameworkBadge type={project.framework} />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold truncate">
                                      {project.name}
                                    </span>
                                    {project.isFavorite && (
                                      <Star className="w-3 h-3 fill-[#fbbf24] text-[#fbbf24]" />
                                    )}
                                    <span className="text-xs text-[var(--fc-text-tertiary)] font-mono hidden sm:inline">
                                      {project.domain}
                                    </span>
                                  </div>
                                  <div className="text-xs text-[var(--fc-text-secondary)] truncate">
                                    {project.latestCommit}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-4 text-xs">
                                <span className="text-[var(--fc-text-secondary)] hidden md:inline">
                                  {project.runtimeMode}
                                </span>
                                <span className="text-[var(--fc-text-tertiary)]">
                                  {project.updatedAt}
                                </span>
                                <ChevronRight className="w-4 h-4 text-[var(--fc-text-tertiary)]" />
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={project.id}
                            onClick={() => onSelectProject(project.id, 'overview')}
                            className="group rounded-2xl apple-card p-5 hover:border-[var(--fc-border-strong)] transition-all cursor-pointer flex flex-col justify-between gap-4 relative"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <FrameworkBadge type={project.framework} />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm font-semibold tracking-tight truncate group-hover:text-[var(--fc-accent)] transition-colors">
                                      {project.name}
                                    </span>
                                    {project.isFavorite && (
                                      <Star className="w-3 h-3 fill-[#fbbf24] text-[#fbbf24] shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-xs text-[var(--fc-text-secondary)] truncate">
                                    {project.domain}
                                  </div>
                                </div>
                              </div>

                              <div
                                className="relative"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  aria-label="Project actions"
                                  onClick={() => {
                                    closeAllPopovers();
                                    setOpenMenuCardId(menuOpen ? null : project.id);
                                  }}
                                  className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--fc-text-tertiary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                                >
                                  <MoreHorizontal className="w-4 h-4" />
                                </button>

                                {menuOpen && (
                                  <div className="absolute right-0 top-8 w-44 rounded-2xl liquid-glass-float p-1.5 z-40 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onToggleFavorite(project.id);
                                        setOpenMenuCardId(null);
                                      }}
                                      className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                                    >
                                      {project.isFavorite ? 'Remove Favorite' : 'Add Favorite'}
                                    </button>
                                    {(
                                      [
                                        ['deployments', 'Deployments & Logs'],
                                        ['storage', 'Storage'],
                                        ['images', 'Images & Registry'],
                                        ['env-vars', 'Env Variables'],
                                        ['settings', 'Project Settings'],
                                      ] as const
                                    ).map(([tab, label]) => (
                                      <button
                                        key={tab}
                                        type="button"
                                        onClick={() => {
                                          setOpenMenuCardId(null);
                                          onSelectProject(project.id, tab);
                                        }}
                                        className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
                                      >
                                        {label}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-[var(--fc-bg)]">
                              <span className="text-[var(--fc-text-secondary)] font-medium">
                                {project.runtimeMode}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[var(--fc-green)] font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-[var(--fc-green-dot)]" />
                                {project.paused ? 'Paused' : 'Ready'}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs text-[var(--fc-text-tertiary)]">
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <GitBranch className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{project.latestCommit}</span>
                              </span>
                              <span className="shrink-0 tabular-nums">{project.updatedAt}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* VIEW: VPS NODES */}
              {workspaceTab === 'vps' && (
                <section className="space-y-4">
                  {vpsProjects.length === 0 ? (
                    <div className="rounded-2xl apple-card p-12 text-center space-y-3">
                      <h2 className="text-base font-semibold">No VPS runtime nodes</h2>
                      <p className="text-xs text-[var(--fc-text-secondary)] max-w-sm mx-auto">
                        Deploy an application using the VPS Full-Stack Node runtime to configure and monitor it here.
                      </p>
                      <button
                        type="button"
                        onClick={onOpenLinkModal}
                        className="btn-apple-blue px-5 py-2 rounded-full text-xs font-medium cursor-pointer"
                      >
                        + Deploy VPS App
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {vpsProjects.map((vp) => (
                        <div key={vp.id} className="rounded-2xl apple-card p-6 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <FrameworkBadge type={vp.framework} />
                              <div>
                                <h3 className="text-base font-semibold">{vp.name}</h3>
                                <p className="text-xs text-[var(--fc-text-secondary)] font-mono">
                                  {vp.vpsStatus.hostname} · {vp.vpsStatus.ipAddress}
                                </p>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-[var(--fc-green)]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--fc-green-dot)]" />
                              {vp.paused ? 'Paused' : 'Online'}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2.5 text-xs">
                            <div className="p-3 rounded-xl bg-[var(--fc-bg)]">
                              <div className="text-[11px] text-[var(--fc-text-tertiary)]">CPU</div>
                              <div className="font-semibold mt-0.5">{vp.vpsStatus.cpuUsage}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-[var(--fc-bg)]">
                              <div className="text-[11px] text-[var(--fc-text-tertiary)]">Memory</div>
                              <div className="font-semibold mt-0.5">{vp.vpsStatus.memoryUsage}</div>
                            </div>
                            <div className="p-3 rounded-xl bg-[var(--fc-bg)]">
                              <div className="text-[11px] text-[var(--fc-text-tertiary)]">OS</div>
                              <div className="font-semibold mt-0.5">{vp.vpsStatus.platform}</div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[var(--fc-border)]">
                            <span className="font-mono text-[11px] text-[var(--fc-text-tertiary)] truncate max-w-[260px]">
                              {vp.vpsStatus.runtimeCommand}
                            </span>
                            <button
                              type="button"
                              onClick={() => onSelectProject(vp.id, 'overview')}
                              className="text-xs font-medium text-[var(--fc-accent)] hover:underline cursor-pointer shrink-0"
                            >
                              Open Node &rsaquo;
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* VIEW: STORAGE & DATABASES */}
              {workspaceTab === 'storage' && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['Prisma Postgres', 'MyWebHost Blob', 'Global Config', 'Redis'] as const).map(
                      (kind) => (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => onCreateStore(kind)}
                          className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] hover:border-[var(--fc-accent)] cursor-pointer"
                        >
                          + Create {kind}
                        </button>
                      )
                    )}
                  </div>

                  {stores.length === 0 ? (
                    <div className="rounded-2xl apple-card p-12 text-center space-y-2">
                      <h2 className="text-base font-semibold">No storage stores provisioned</h2>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Create a Prisma Postgres, MyWebHost Blob, Global Config, or Redis store above to link it to your projects.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {stores.map((store) => (
                        <div key={store.id} className="rounded-2xl apple-card p-5 space-y-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="text-sm font-semibold">{store.name}</div>
                              <div className="text-xs text-[var(--fc-text-secondary)]">
                                {store.kind} · {store.region}
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-[var(--fc-green)]">
                              {store.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {store.envVarPreview.map((ev) => (
                              <span
                                key={ev}
                                className="px-2 py-0.5 rounded bg-[var(--fc-bg)] border border-[var(--fc-border)] font-mono text-[10px]"
                              >
                                {ev}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-[var(--fc-border)] text-xs">
                            <span className="text-[var(--fc-text-tertiary)]">
                              Connected to {store.connectedProjectIds.length} app(s)
                            </span>
                            {projects.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectProject(
                                    store.connectedProjectIds[0] || projects[0].id,
                                    'storage'
                                  )
                                }
                                className="text-[var(--fc-accent)] font-medium hover:underline cursor-pointer"
                              >
                                Manage &rsaquo;
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* VIEW: RESOURCES */}
              {workspaceTab === 'usage' && (
                <section className="rounded-2xl apple-card divide-y divide-[var(--fc-border)] overflow-hidden">
                  {liveMetrics.map((m) => (
                    <div
                      key={m.id}
                      className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{m.label}</div>
                        <div className="text-xs text-[var(--fc-text-secondary)]">{m.desc}</div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="w-28 h-1.5 rounded-full bg-[var(--fc-bg)] overflow-hidden hidden sm:block">
                          <div
                            className="h-full rounded-full bg-[var(--fc-accent)] transition-all"
                            style={{ width: `${Math.min(100, (m.used / m.limit) * 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-semibold tabular-nums w-24 text-right">
                          {m.used}{' '}
                          <span className="text-xs font-normal text-[var(--fc-text-tertiary)]">
                            / {m.limit}
                          </span>
                        </span>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {/* VIEW: PREVIEWS */}
              {workspaceTab === 'previews' && (
                <section>
                  {livePreviews.length === 0 ? (
                    <div className="rounded-2xl apple-card p-12 text-center space-y-2">
                      <h2 className="text-base font-semibold">No deployment previews yet</h2>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Deploy an application to inspect live preview entries here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {livePreviews.map((preview) => (
                        <div key={preview.id} className="rounded-2xl apple-card p-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold">{preview.projectName}</span>
                            <span className="text-xs font-mono text-[var(--fc-text-tertiary)]">
                              {preview.branch} · {preview.env}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--fc-text-secondary)]">{preview.commit}</p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onSelectProject(preview.projectId, 'deployments')}
                              className="btn-apple-blue px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                            >
                              Inspect Deployment
                            </button>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-[var(--fc-border)] text-[var(--fc-text-secondary)]">
                              <FolderGit2 className="w-3.5 h-3.5" />
                              {preview.repo}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
