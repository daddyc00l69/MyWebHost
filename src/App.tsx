import { useCallback, useEffect, useState } from 'react';
import {
  AskAiSheet,
  CommandPalette,
  LinkApplicationModal,
  ToastBanner,
} from './components/SharedModals';
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_STORES,
} from './data/ficraftData';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import type {
  NotificationItem,
  PageRoute,
  ProjectItem,
  ProjectSubTab,
  StorageStore,
  ThemeMode,
} from './types';

const STORAGE_KEYS = {
  projects: 'mywebhost_projects_v1',
  stores: 'mywebhost_stores_v1',
  notifications: 'mywebhost_notifications_v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function readRouteFromHash(): PageRoute {
  return window.location.hash === '#/dashboard' ? 'dashboard' : 'landing';
}

export function App() {
  const [page, setPage] = useState<PageRoute>(readRouteFromHash);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [projects, setProjects] = useState<ProjectItem[]>(() =>
    loadStored(STORAGE_KEYS.projects, INITIAL_PROJECTS)
  );
  const [stores, setStores] = useState<StorageStore[]>(() =>
    loadStored(STORAGE_KEYS.stores, INITIAL_STORES)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadStored(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedProjectTab, setSelectedProjectTab] =
    useState<ProjectSubTab>('overview');

  const [commandOpen, setCommandOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [askAiOpen, setAskAiOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
    } catch {
      // ignore storage quota issues
    }
  }, [projects]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.stores, JSON.stringify(stores));
    } catch {
      // ignore storage quota issues
    }
  }, [stores]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.notifications,
        JSON.stringify(notifications)
      );
    } catch {
      // ignore storage quota issues
    }
  }, [notifications]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    const apply = (isDark: boolean) => {
      root.classList.toggle('dark', isDark);
    };

    if (theme === 'dark') {
      apply(true);
      return;
    }
    if (theme === 'light') {
      apply(false);
      return;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    apply(media.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => setPage(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: PageRoute) => {
    setPage(target);
    if (target === 'landing') {
      setSelectedProjectId(null);
    }
    window.location.hash = target === 'dashboard' ? '#/dashboard' : '#/';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleOpenProject = useCallback(
    (project: ProjectItem, openSettings = false) => {
      setSelectedProjectId(project.id);
      setSelectedProjectTab(openSettings ? 'settings' : 'overview');
      setPage('dashboard');
      window.location.hash = '#/dashboard';
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
        return;
      }

      if (!inInput && e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setCommandOpen(true);
      }

      if (e.key === 'Escape') {
        setCommandOpen(false);
        setLinkModalOpen(false);
        setAskAiOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCopyOnboarding = () => {
    const cmd = 'npx mywebhost@latest onboard';
    navigator.clipboard?.writeText(cmd).catch(() => {});
    showToast('Copied `npx mywebhost@latest onboard` to clipboard');
  };

  const handleAddProject = (newProj: ProjectItem) => {
    setProjects((prev) => [newProj, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Deployed ${newProj.name} (${newProj.runtimeMode})`,
        project: newProj.name,
        time: 'Just now',
        unread: true,
        type: 'link',
      },
      ...prev,
    ]);
    setSelectedProjectId(newProj.id);
    setSelectedProjectTab('overview');
    navigate('dashboard');
    showToast(`Created ${newProj.name}`);
  };

  const handleUpdateProject = (updated: ProjectItem) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleToggleStoreProject = (storeId: string, projectId: string) => {
    const targetStore = stores.find((s) => s.id === storeId);
    if (!targetStore) return;
    const isConnected = targetStore.connectedProjectIds.includes(projectId);

    setStores((prev) =>
      prev.map((s) =>
        s.id === storeId
          ? {
              ...s,
              connectedProjectIds: isConnected
                ? s.connectedProjectIds.filter((id) => id !== projectId)
                : [...s.connectedProjectIds, projectId],
            }
          : s
      )
    );

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        if (isConnected) {
          return {
            ...p,
            envVars: p.envVars.filter(
              (ev) => !targetStore.envVarPreview.includes(ev.key)
            ),
          };
        }
        const injected = targetStore.envVarPreview
          .filter((key) => !p.envVars.some((ev) => ev.key === key))
          .map((key) => ({
            id: `env-store-${storeId}-${key}`,
            key,
            value: `configured-via-${targetStore.name}`,
            type: 'Secret' as const,
            environments: ['Production' as const, 'Preview' as const],
            note: `Bound from ${targetStore.name}`,
            updatedAt: 'Just now',
          }));
        return {
          ...p,
          envVars: [...injected, ...p.envVars],
        };
      })
    );

    showToast(
      isConnected
        ? `Disconnected ${targetStore.name}`
        : `Connected ${targetStore.name}`
    );
  };

  const handleCreateStore = (kind: StorageStore['kind']) => {
    const slug = kind.toLowerCase().replace(/\s+/g, '-');
    const envVarPreview =
      kind === 'Prisma Postgres'
        ? ['DATABASE_URL', 'POSTGRES_URL']
        : kind === 'MyWebHost Blob'
          ? ['BLOB_READ_WRITE_TOKEN']
          : kind === 'Redis'
            ? ['REDIS_URL', 'REDIS_TOKEN']
            : ['EDGE_CONFIG'];

    const newStore: StorageStore = {
      id: `store-${Date.now()}`,
      name: `mywebhost-${slug}-${Date.now().toString(36).slice(-4)}`,
      kind,
      status: 'Available',
      region: 'iad1',
      size: '0 MB',
      connectedProjectIds: [],
      envVarPreview,
    };
    setStores((prev) => [newStore, ...prev]);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Provisioned ${newStore.name} (${kind})`,
        project: newStore.name,
        time: 'Just now',
        unread: true,
        type: 'usage',
      },
      ...prev,
    ]);
    showToast(`Provisioned ${newStore.name}`);
  };

  const handleDeleteProject = (id: string) => {
    const removed = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setSelectedProjectId(null);
    showToast(`Deleted ${removed?.name || 'project'}`);
  };

  const handleToggleFavorite = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p))
    );
  };

  const handleResetWorkspace = () => {
    setProjects([]);
    setStores([]);
    setNotifications([]);
    setSelectedProjectId(null);
    window.localStorage.removeItem(STORAGE_KEYS.projects);
    window.localStorage.removeItem(STORAGE_KEYS.stores);
    window.localStorage.removeItem(STORAGE_KEYS.notifications);
    showToast('Cleared local workspace data');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All activity marked as read');
  };

  return (
    <>
      {page === 'landing' ? (
        <LandingPage
          theme={theme}
          onThemeChange={setTheme}
          onNavigate={navigate}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onOpenAskAi={() => setAskAiOpen(true)}
          onOpenLinkModal={() => setLinkModalOpen(true)}
          onCopyOnboarding={handleCopyOnboarding}
          onNotify={showToast}
          projects={projects}
          onOpenProject={handleOpenProject}
        />
      ) : (
        <DashboardPage
          theme={theme}
          onThemeChange={setTheme}
          onNavigate={navigate}
          projects={projects}
          stores={stores}
          selectedProjectId={selectedProjectId}
          selectedProjectTab={selectedProjectTab}
          onSelectProject={(id, tab = 'overview') => {
            setSelectedProjectId(id);
            setSelectedProjectTab(tab);
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }}
          onUpdateProject={handleUpdateProject}
          onToggleStoreProject={handleToggleStoreProject}
          onCreateStore={handleCreateStore}
          onDeleteProject={handleDeleteProject}
          onToggleFavorite={handleToggleFavorite}
          onResetWorkspace={handleResetWorkspace}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onOpenLinkModal={() => setLinkModalOpen(true)}
          onOpenAskAi={() => setAskAiOpen(true)}
          onCopyOnboarding={handleCopyOnboarding}
          onNotify={showToast}
        />
      )}

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={projects}
        currentPage={page}
        onNavigate={navigate}
        onOpenLinkModal={() => setLinkModalOpen(true)}
        onSelectProject={handleOpenProject}
        onCopyOnboarding={handleCopyOnboarding}
      />

      <LinkApplicationModal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        onAddProject={handleAddProject}
      />

      <AskAiSheet
        open={askAiOpen}
        onClose={() => setAskAiOpen(false)}
        projectsCount={projects.length}
        storesCount={stores.length}
      />

      <ToastBanner message={toast} />
    </>
  );
}

export default App;
