import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  GitBranch,
  Globe,
  HardDrive,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Link2,
  Lock,
  PauseCircle,
  PlayCircle,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Star,
  Terminal,
  Trash2,
  Zap,
} from 'lucide-react';
import type {
  DeploymentRecord,
  DomainRecord,
  EnvVarRecord,
  ProjectItem,
  ProjectSettingsSection,
  ProjectSettingsState,
  ProjectSubTab,
  RuntimeMode,
  StorageStore,
} from '../types';
import { FrameworkBadge, ProgressRing } from './FicraftIcons';

interface ProjectWorkspaceViewProps {
  project: ProjectItem;
  stores: StorageStore[];
  initialTab?: ProjectSubTab;
  onBack: () => void;
  onUpdateProject: (updated: ProjectItem) => void;
  onToggleStoreProject: (storeId: string, projectId: string) => void;
  onDeleteProject: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onNotify: (msg: string) => void;
}

export function ProjectWorkspaceView({
  project,
  stores,
  initialTab = 'overview',
  onBack,
  onUpdateProject,
  onToggleStoreProject,
  onDeleteProject,
  onToggleFavorite,
  onNotify,
}: ProjectWorkspaceViewProps) {
  const [activeTab, setActiveTab] = useState<ProjectSubTab>(initialTab);
  const [settingsSection, setSettingsSection] =
    useState<ProjectSettingsSection>('general');

  const [deployFilter, setDeployFilter] = useState<'All' | 'Production' | 'Preview'>('All');
  const [openLogDepId, setOpenLogDepId] = useState<string | null>(
    project.deployments[0]?.id || null
  );
  const [buildLogFilter, setBuildLogFilter] = useState('');

  const [newDomain, setNewDomain] = useState('');
  const [newDomainEnv, setNewDomainEnv] = useState<'Production' | 'Preview'>('Production');

  const [envScopeTab, setEnvScopeTab] = useState<'Project' | 'Shared'>('Project');
  const [envSearch, setEnvSearch] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [newEnvKey, setNewEnvKey] = useState('');
  const [newEnvValue, setNewEnvValue] = useState('');
  const [newEnvType, setNewEnvType] = useState<'Secret' | 'Config'>('Secret');
  const [newEnvEnvs, setNewEnvEnvs] = useState<('Production' | 'Preview' | 'Development')[]>([
    'Production',
    'Preview',
  ]);
  const [newEnvNote, setNewEnvNote] = useState('');

  const [logFilter, setLogFilter] = useState<'ALL' | 'EDGE' | 'INFO' | 'WARN'>('ALL');
  const [editName, setEditName] = useState(project.name);
  const [localSettings, setLocalSettings] = useState<ProjectSettingsState>(project.settings);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currentProd =
    project.deployments.find((d) => d.isCurrentProduction) || project.deployments[0];

  const handleCheckVpsStatus = () => {
    const start = performance.now();
    const measured = Math.max(1, Math.round(performance.now() - start));
    onUpdateProject({
      ...project,
      vpsStatus: { ...project.vpsStatus, latencyMs: measured },
    });
    onNotify(`Status checked (${measured}ms · ${project.vpsStatus.hostname})`);
  };

  const handleRedeploy = () => {
    const newId = `dpl_${Date.now().toString(36)}`;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const newDeploy: DeploymentRecord = {
      id: newId,
      url: project.domain,
      env: 'Production',
      status: 'Ready',
      duration: '—',
      branch: 'main',
      commitSha: 'latest',
      commitMsg: 'Manual redeployment',
      author: 'workspace',
      createdAt: 'Just now',
      isCurrentProduction: true,
      buildLogLines: [
        `[${nowTime}] Source: ${project.repo} (main)`,
        `[${nowTime}] Runtime: ${project.runtimeMode}`,
        `[${nowTime}] Build command: ${project.settings.buildCommand}`,
        `[${nowTime}] Active endpoint: ${project.domain}`,
      ],
    };
    onUpdateProject({
      ...project,
      hasProduction: true,
      updatedAt: 'Just now',
      deployments: [
        newDeploy,
        ...project.deployments.map((d) => ({ ...d, isCurrentProduction: false })),
      ],
    });
    setOpenLogDepId(newId);
    onNotify(`Deployed ${project.name} (${newId})`);
  };

  const handlePromoteOrRollback = (dep: DeploymentRecord, mode: 'rollback' | 'promote') => {
    onUpdateProject({
      ...project,
      hasProduction: true,
      deployments: project.deployments.map((d) => ({
        ...d,
        env: d.id === dep.id ? ('Production' as const) : d.env,
        isCurrentProduction: d.id === dep.id,
      })),
    });
    onNotify(
      mode === 'rollback'
        ? `Instant rollback applied to ${dep.id}`
        : `Promoted ${dep.id} to Production`
    );
  };

  const handleToggleRecommendation = (recId: string) => {
    const nextRecs = project.recommendations.map((r) =>
      r.id === recId ? { ...r, completed: !r.completed } : r
    );
    const doneCount = nextRecs.filter((r) => r.completed).length;
    onUpdateProject({
      ...project,
      recommendations: nextRecs,
      checklistPct: Math.round((doneCount / nextRecs.length) * 100),
    });
  };

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newDomain.trim().toLowerCase();
    if (!clean) return;
    const dom: DomainRecord = {
      id: `dom-${Date.now()}`,
      domain: clean.includes('.') ? clean : `${clean}.mywebhost.app`,
      env: newDomainEnv,
      verified: true,
      sslStatus: 'Active',
      branch: newDomainEnv === 'Production' ? 'main' : 'preview',
    };
    onUpdateProject({ ...project, domains: [dom, ...project.domains] });
    setNewDomain('');
    onNotify(`Added domain ${dom.domain}`);
  };

  const handleRemoveDomain = (id: string) => {
    onUpdateProject({
      ...project,
      domains: project.domains.filter((d) => d.id !== id),
    });
    onNotify('Domain disconnected');
  };

  const handleAddEnvVar = (e: React.FormEvent) => {
    e.preventDefault();
    const k = newEnvKey.trim().toUpperCase();
    if (!k || !newEnvValue.trim()) return;
    const item: EnvVarRecord = {
      id: `env-${Date.now()}`,
      key: k,
      value: newEnvValue.trim(),
      type: newEnvType,
      environments: newEnvEnvs.length ? newEnvEnvs : ['Production'],
      note: newEnvNote.trim() || undefined,
      updatedAt: 'Just now',
    };
    onUpdateProject({ ...project, envVars: [item, ...project.envVars] });
    setNewEnvKey('');
    setNewEnvValue('');
    setNewEnvNote('');
    onNotify(`Saved ${k} (${newEnvType})`);
  };

  const handleDeleteEnvVar = (id: string) => {
    onUpdateProject({
      ...project,
      envVars: project.envVars.filter((v) => v.id !== id),
    });
    onNotify('Environment variable removed');
  };

  const handleEmitLog = () => {
    const newLog = {
      id: `l-${Date.now()}`,
      timestamp: new Date().toTimeString().slice(0, 8),
      level: 'EDGE' as const,
      region: 'bom1',
      message: `GET /api/status 200 OK (${project.vpsStatus.latencyMs}ms) · ${project.domain}`,
    };
    onUpdateProject({ ...project, logs: [newLog, ...project.logs] });
    onNotify('Emitted live probe request');
  };

  const handleAddContainerRepo = () => {
    const nextRepo = {
      id: `img-${Date.now()}`,
      name: `registry.mywebhost.app/${project.name}-worker`,
      tag: 'v1.0.0',
      size: '94 MB',
      updatedAt: 'Just now',
    };
    onUpdateProject({
      ...project,
      imageStats: {
        ...project.imageStats,
        containers: [nextRepo, ...project.imageStats.containers],
      },
    });
    onNotify(`Created container repository ${nextRepo.name}`);
  };

  const handleSaveName = () => {
    const clean = editName.trim();
    if (!clean) return;
    onUpdateProject({ ...project, name: clean });
    onNotify(`Renamed project to ${clean}`);
  };

  const handleSaveSettings = () => {
    onUpdateProject({
      ...project,
      runtimeMode: localSettings.runtimeMode,
      settings: localSettings,
    });
    onNotify(`Saved settings for ${project.name}`);
  };

  const handleTogglePause = () => {
    const next = !project.paused;
    onUpdateProject({
      ...project,
      paused: next,
      vpsStatus: { ...project.vpsStatus, online: !next },
    });
    onNotify(next ? `Paused ${project.name}` : `Resumed ${project.name}`);
  };

  const subTabs: { id: ProjectSubTab; label: string; icon: typeof Layers }[] = [
    { id: 'overview', label: 'Overview', icon: Layers },
    { id: 'deployments', label: 'Deployments', icon: Rocket },
    { id: 'storage', label: 'Storage', icon: Database },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'domains', label: 'Domains', icon: Globe },
    { id: 'env-vars', label: 'Env Vars', icon: KeyRound },
    { id: 'logs', label: 'Logs', icon: Terminal },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const settingsMenu: { id: ProjectSettingsSection; label: string; icon: typeof Settings }[] = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'build', label: 'Build & Runtime', icon: Zap },
    { id: 'environments', label: 'Environments', icon: Layers },
    { id: 'git', label: 'Git', icon: GitBranch },
    { id: 'protection', label: 'Deployment Protection', icon: Lock },
    { id: 'functions', label: 'Functions & VPS Node', icon: Server },
    { id: 'security', label: 'Security & WAF', icon: Shield },
    { id: 'activity', label: 'Activity', icon: Activity },
    { id: 'advanced', label: 'Advanced', icon: Terminal },
  ];

  const filteredDeployments = project.deployments.filter((d) =>
    deployFilter === 'All' ? true : d.env === deployFilter
  );
  const filteredEnvVars = project.envVars.filter((v) =>
    v.key.toLowerCase().includes(envSearch.trim().toLowerCase())
  );
  const filteredLogs = project.logs.filter((l) =>
    logFilter === 'ALL' ? true : l.level === logFilter
  );

  const connectedStores = stores.filter((s) => s.connectedProjectIds.includes(project.id));
  const availableStores = stores.filter((s) => !s.connectedProjectIds.includes(project.id));

  return (
    <div className="max-w-[1140px] mx-auto space-y-6 pb-12">
      {/* Clean Project Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] flex items-center justify-center hover:bg-[var(--fc-surface-hover)] cursor-pointer shrink-0"
            title="Back to Applications"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <FrameworkBadge type={project.framework} />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight truncate">
                {project.name}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                  project.paused
                    ? 'bg-amber-500/12 text-[var(--fc-amber)]'
                    : 'bg-emerald-500/12 text-[var(--fc-green)]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    project.paused ? 'bg-[var(--fc-amber)]' : 'bg-[var(--fc-green-dot)]'
                  }`}
                />
                {project.paused ? 'Paused' : 'Online'}
              </span>
              <span className="text-xs text-[var(--fc-text-tertiary)]">
                {project.runtimeMode}
              </span>
            </div>
            <div className="text-xs text-[var(--fc-text-secondary)] flex flex-wrap items-center gap-2 mt-0.5">
              <span className="font-mono">{project.domain}</span>
              <span>·</span>
              <span>{project.repo}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(project.id)}
            className="w-8 h-8 rounded-full bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] flex items-center justify-center cursor-pointer"
            title="Favorite"
          >
            <Star
              className={`w-3.5 h-3.5 ${
                project.isFavorite ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-[var(--fc-text-secondary)]'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={() => currentProd && handlePromoteOrRollback(currentProd, 'rollback')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] text-xs font-medium hover:bg-[var(--fc-surface-hover)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Rollback
          </button>
          <button
            type="button"
            onClick={handleRedeploy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] text-xs font-medium hover:bg-[var(--fc-surface-hover)] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Redeploy
          </button>
          <button
            type="button"
            onClick={() => onNotify(`Opening ${project.linkedTargetUrl}`)}
            className="btn-apple-blue px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
          >
            Visit App
          </button>
        </div>
      </div>

      {/* Clean Underline Tab Navigation */}
      <div className="border-b border-[var(--fc-border)] flex items-center gap-5 overflow-x-auto apple-scroll">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 pb-3 text-xs font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[var(--fc-accent)] text-[var(--fc-accent)]'
                  : 'border-transparent text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ------------------------------------------------------------ */}
      {/* TAB 1: OVERVIEW                                              */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Production Deployment Card */}
          <div className="lg:col-span-8 rounded-2xl apple-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Production Deployment</h2>
              <button
                type="button"
                onClick={() => setActiveTab('deployments')}
                className="text-xs font-medium text-[var(--fc-accent)] hover:underline cursor-pointer"
              >
                Build Logs &amp; History &rsaquo;
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-5 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border)] p-5 h-40 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[11px] text-[var(--fc-text-secondary)]">
                  <span className="font-mono truncate">{project.domain}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      project.vpsStatus.online ? 'bg-[var(--fc-green-dot)]' : 'bg-[var(--fc-amber)]'
                    }`}
                  />
                </div>
                <div>
                  <div className="text-base font-semibold">{project.name}</div>
                  <div className="text-xs text-[var(--fc-text-secondary)]">
                    {project.linkedAppLabel}
                  </div>
                </div>
                <div className="text-[11px] text-[var(--fc-text-tertiary)]">
                  {project.runtimeMode} · {currentProd?.createdAt || 'Just now'}
                </div>
              </div>

              <div className="sm:col-span-7 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[11px] text-[var(--fc-text-tertiary)]">Deployment</div>
                    <div className="font-mono truncate mt-0.5">
                      {currentProd?.url || `${project.name}.mywebhost.app`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[var(--fc-text-tertiary)]">Status</div>
                    <div className="text-[var(--fc-green)] font-semibold mt-0.5">
                      Ready ({currentProd?.createdAt || '2h ago'})
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-[var(--fc-text-tertiary)]">Latest Commit</div>
                  <div className="mt-0.5 truncate">
                    <span className="font-mono">{currentProd?.branch || 'main'}</span> ·{' '}
                    {project.latestCommit}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('storage')}
                    className="px-3 py-1 rounded-full bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] hover:border-[var(--fc-accent)] cursor-pointer"
                  >
                    Storage ({connectedStores.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('domains')}
                    className="px-3 py-1 rounded-full bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] hover:border-[var(--fc-accent)] cursor-pointer"
                  >
                    Domains ({project.domains.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('env-vars')}
                    className="px-3 py-1 rounded-full bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] hover:border-[var(--fc-accent)] cursor-pointer"
                  >
                    Env Vars ({project.envVars.length})
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Launch Checklist */}
          <div className="lg:col-span-4 rounded-2xl apple-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Launch Checklist</h2>
              <div className="flex items-center gap-2">
                <ProgressRing percent={project.checklistPct} size={22} strokeWidth={2.5} showCheck />
                <span className="text-xs font-semibold tabular-nums">{project.checklistPct}%</span>
              </div>
            </div>

            <div className="divide-y divide-[var(--fc-border)]">
              {project.recommendations.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => handleToggleRecommendation(rec.id)}
                  className="w-full flex items-center justify-between py-2 text-left text-xs cursor-pointer hover:opacity-80"
                >
                  <span
                    className={
                      rec.completed
                        ? 'text-[var(--fc-text)] font-medium'
                        : 'text-[var(--fc-text-secondary)]'
                    }
                  >
                    {rec.label}
                  </span>
                  {rec.completed ? (
                    <Check className="w-3.5 h-3.5 text-[var(--fc-green)]" />
                  ) : (
                    <span className="w-3.5 h-3.5 rounded-full border border-[var(--fc-border-strong)]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* VPS Deployment Status & Node Health */}
          <div className="lg:col-span-12 rounded-2xl apple-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-sm font-semibold">VPS Deployment Status &amp; Node Health</h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      project.vpsStatus.online
                        ? 'bg-emerald-500/12 text-[var(--fc-green)]'
                        : 'bg-amber-500/12 text-[var(--fc-amber)]'
                    }`}
                  >
                    {project.vpsStatus.online ? 'ONLINE · Backend Connected' : 'PAUSED'}
                  </span>
                </div>
                <p className="text-xs text-[var(--fc-text-secondary)] font-mono mt-1">
                  {project.vpsStatus.runtimeCommand}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCheckVpsStatus}
                className="px-3.5 py-1.5 rounded-full bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] text-xs font-medium hover:border-[var(--fc-accent)] cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Check Status
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              {[
                { label: 'Response Time', val: `${project.vpsStatus.latencyMs} ms` },
                { label: 'Hostname', val: project.vpsStatus.hostname, mono: true },
                { label: 'Node IP', val: project.vpsStatus.ipAddress, mono: true },
                { label: 'Platform', val: project.vpsStatus.platform },
                { label: 'CPU Load', val: project.vpsStatus.cpuUsage },
                { label: 'Memory', val: project.vpsStatus.memoryUsage },
              ].map((cell) => (
                <div key={cell.label} className="p-3.5 rounded-xl bg-[var(--fc-bg)]">
                  <div className="text-[11px] text-[var(--fc-text-tertiary)]">{cell.label}</div>
                  <div className={`font-semibold mt-1 truncate ${cell.mono ? 'font-mono' : ''}`}>
                    {cell.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3 Clean Metric Tiles */}
          <div className="lg:col-span-4 rounded-2xl apple-card p-5 space-y-2">
            <div className="text-xs text-[var(--fc-text-secondary)] font-medium">Observability (6h)</div>
            <div className="flex items-baseline justify-between pt-1 text-sm tabular-nums">
              <span>
                CDN <strong>{project.stats.Observability.cdnRequests}</strong>
              </span>
              <span>
                Calls <strong>{project.stats.Observability.invocations}</strong>
              </span>
              <span className="text-[var(--fc-green)] font-semibold">
                {project.stats.Observability.errorRate} err
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl apple-card p-5 space-y-2">
            <div className="text-xs text-[var(--fc-text-secondary)] font-medium">Web Analytics</div>
            <div className="flex items-baseline justify-between pt-1 text-sm tabular-nums">
              <span>
                <strong>{project.stats.Analytics.online}</strong> online
              </span>
              <span>
                <strong>{project.stats.Analytics.visitors}</strong> visitors
              </span>
              <span>
                <strong>{project.stats.Analytics.pageViews}</strong> views
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl apple-card p-5 flex items-center justify-between">
            <div>
              <div className="text-xs text-[var(--fc-text-secondary)] font-medium">Firewall &amp; WAF</div>
              <div className="text-sm font-semibold mt-1">
                {project.stats.Firewall.allowed} Allowed · {project.stats.Firewall.denied} Blocked
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-[var(--fc-green)]" />
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 2: DEPLOYMENTS + SEARCHABLE BUILD LOGS                   */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'deployments' && (
        <div className="rounded-2xl apple-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--fc-bg)] border border-[var(--fc-border)]">
              {(['All', 'Production', 'Preview'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setDeployFilter(f)}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    deployFilter === f
                      ? 'bg-[var(--fc-surface-solid)] shadow-xs text-[var(--fc-text)]'
                      : 'text-[var(--fc-text-secondary)]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleRedeploy}
              className="btn-apple-blue inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Deployment
            </button>
          </div>

          <div className="divide-y divide-[var(--fc-border)]">
            {filteredDeployments.map((dep) => {
              const logsOpen = openLogDepId === dep.id;
              const matchingLines = dep.buildLogLines.filter((line) =>
                line.toLowerCase().includes(buildLogFilter.trim().toLowerCase())
              );
              return (
                <div key={dep.id} className="py-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold">{dep.id}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            dep.env === 'Production'
                              ? 'bg-emerald-500/12 text-[var(--fc-green)]'
                              : 'bg-[var(--fc-bg)] text-[var(--fc-text-secondary)]'
                          }`}
                        >
                          {dep.env}
                        </span>
                        {dep.isCurrentProduction && (
                          <span className="text-[11px] font-medium text-[var(--fc-accent)]">
                            Current
                          </span>
                        )}
                        <span className="text-xs text-[var(--fc-text-tertiary)]">
                          {dep.duration} · {dep.createdAt}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--fc-text-secondary)] truncate">
                        <span className="font-mono text-[var(--fc-text)]">{dep.branch}</span> (
                        {dep.commitSha}) — {dep.commitMsg}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!dep.isCurrentProduction && (
                        <button
                          type="button"
                          onClick={() =>
                            handlePromoteOrRollback(
                              dep,
                              dep.env === 'Production' ? 'rollback' : 'promote'
                            )
                          }
                          className="px-3 py-1 rounded-full text-xs font-medium border border-[var(--fc-border-strong)] hover:border-[var(--fc-accent)] cursor-pointer"
                        >
                          {dep.env === 'Production' ? 'Rollback' : 'Promote'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setOpenLogDepId(logsOpen ? null : dep.id)}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-[var(--fc-bg)] border border-[var(--fc-border)] cursor-pointer"
                      >
                        {logsOpen ? 'Hide Build Logs' : 'Build Logs'}
                      </button>
                    </div>
                  </div>

                  {logsOpen && (
                    <div className="rounded-xl bg-[#111113] p-3.5 space-y-2 text-xs text-[#e5e5ea]">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          id={`build-log-search-${dep.id}`}
                          name="buildLogFilter"
                          value={buildLogFilter}
                          onChange={(e) => setBuildLogFilter(e.target.value)}
                          placeholder="Search build logs..."
                          className="bg-white/10 rounded-lg px-3 py-1 text-[11px] text-white outline-none w-56"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(dep.buildLogLines.join('\n')).catch(() => {});
                            onNotify('Copied build logs');
                          }}
                          className="text-[11px] text-[#a1a1a6] hover:text-white cursor-pointer"
                        >
                          Copy all
                        </button>
                      </div>
                      <div className="font-mono text-[11px] space-y-1">
                        {matchingLines.map((line, idx) => (
                          <div key={idx}>{line}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 3: STORAGE                                               */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'storage' && (
        <div className="space-y-5">
          <div className="rounded-2xl apple-card p-6 space-y-4">
            <h2 className="text-sm font-semibold">Connected Stores</h2>
            {connectedStores.length === 0 ? (
              <p className="text-xs text-[var(--fc-text-secondary)]">
                No storage connected yet. Connect a store below to auto-inject env vars.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {connectedStores.map((store) => (
                  <div
                    key={store.id}
                    className="rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border)] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-semibold">{store.name}</div>
                        <div className="text-xs text-[var(--fc-text-secondary)]">
                          {store.kind} · {store.region} · {store.size}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[var(--fc-green)]">Connected</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {store.envVarPreview.map((ev) => (
                        <span
                          key={ev}
                          className="px-2 py-0.5 rounded bg-[var(--fc-surface-solid)] border border-[var(--fc-border)] font-mono text-[10px]"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleStoreProject(store.id, project.id)}
                        className="text-xs text-[var(--fc-red)] hover:underline cursor-pointer"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {availableStores.length > 0 && (
            <div className="rounded-2xl apple-card p-6 space-y-4">
              <h3 className="text-sm font-semibold">Available Workspace Stores</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {availableStores.map((store) => (
                  <div
                    key={store.id}
                    className="rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border)] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{store.name}</div>
                      <div className="text-xs text-[var(--fc-text-secondary)]">
                        {store.kind} · Injects {store.envVarPreview.join(', ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleStoreProject(store.id, project.id)}
                      className="btn-apple-blue px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer"
                    >
                      Connect
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 4: IMAGES                                                */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'images' && (
        <div className="space-y-5">
          <div className="rounded-2xl apple-card p-6 space-y-4">
            <h2 className="text-sm font-semibold">Image Optimization</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Transformations', val: project.imageStats.transformations },
                { label: 'Cache Writes', val: project.imageStats.cacheWrites },
                { label: 'Cache Reads', val: project.imageStats.cacheReads },
                { label: 'Bandwidth Saved', val: project.imageStats.bandwidthSaved },
              ].map((s) => (
                <div key={s.label} className="p-3.5 rounded-xl bg-[var(--fc-bg)]">
                  <div className="text-[11px] text-[var(--fc-text-tertiary)]">{s.label}</div>
                  <div className="text-lg font-semibold tabular-nums mt-0.5">{s.val}</div>
                </div>
              ))}
            </div>
            {project.imageStats.assets.length === 0 ? (
              <p className="text-xs text-[var(--fc-text-secondary)]">
                No image transformations recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--fc-border)]">
                {project.imageStats.assets.map((asset) => (
                  <div
                    key={asset.source}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <span className="font-mono">{asset.source}</span>
                    <span className="text-[var(--fc-text-secondary)] tabular-nums">
                      {asset.transforms} transforms · {asset.originalSize} →{' '}
                      <strong className="text-[var(--fc-green)]">{asset.optimizedSize}</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl apple-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Container Repositories</h2>
              <button
                type="button"
                onClick={handleAddContainerRepo}
                className="btn-apple-blue inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Repository
              </button>
            </div>
            {project.imageStats.containers.length === 0 ? (
              <p className="text-xs text-[var(--fc-text-secondary)]">
                No container repositories created yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--fc-border)]">
                {project.imageStats.containers.map((c) => (
                  <div key={c.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-[var(--fc-text-tertiary)]" />
                      <span className="font-mono font-medium">{c.name}</span>
                      <span className="px-2 py-0.5 rounded bg-[var(--fc-bg)] font-mono text-[10px]">
                        :{c.tag}
                      </span>
                    </div>
                    <span className="text-[var(--fc-text-tertiary)] tabular-nums">
                      {c.size} · {c.updatedAt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 5: DOMAINS                                               */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'domains' && (
        <div className="rounded-2xl apple-card p-6 space-y-5">
          <form onSubmit={handleAddDomain} className="flex flex-wrap items-center gap-2.5">
            <input
              id="add-domain-input"
              name="newDomain"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="e.g. app.yourdomain.com"
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] text-xs outline-none focus:border-[var(--fc-accent)]"
            />
            <select
              id="add-domain-env"
              name="newDomainEnv"
              value={newDomainEnv}
              onChange={(e) => setNewDomainEnv(e.target.value as 'Production' | 'Preview')}
              className="px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] text-xs outline-none"
            >
              <option value="Production">Production</option>
              <option value="Preview">Preview</option>
            </select>
            <button
              type="submit"
              className="btn-apple-blue px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
            >
              Add Domain
            </button>
          </form>

          <div className="divide-y divide-[var(--fc-border)]">
            {project.domains.map((dom) => (
              <div key={dom.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Link2 className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)]" />
                    <span className="font-mono text-sm font-medium">{dom.domain}</span>
                    <span className="text-[11px] text-[var(--fc-green)] font-medium">
                      SSL {dom.sslStatus}
                    </span>
                    <span className="text-[11px] text-[var(--fc-text-tertiary)]">{dom.env}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onNotify(`Verified DNS & TLS for ${dom.domain}`)}
                    className="text-[var(--fc-accent)] hover:underline cursor-pointer"
                  >
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveDomain(dom.id)}
                    className="text-[var(--fc-red)] hover:underline cursor-pointer"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 6: ENV VARS                                              */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'env-vars' && (
        <div className="rounded-2xl apple-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Environment Variables</h2>
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--fc-bg)] border border-[var(--fc-border)]">
              {(['Project', 'Shared'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setEnvScopeTab(t)}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    envScopeTab === t
                      ? 'bg-[var(--fc-surface-solid)] shadow-xs text-[var(--fc-text)]'
                      : 'text-[var(--fc-text-secondary)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddEnvVar}
            className="rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border)] p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Add Variable</span>
              <div className="inline-flex gap-1.5 text-xs">
                {(['Secret', 'Config'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNewEnvType(t)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer ${
                      newEnvType === t
                        ? 'bg-[var(--fc-accent)] text-white'
                        : 'border border-[var(--fc-border-strong)] text-[var(--fc-text-secondary)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <input
                id="env-key"
                name="envKey"
                value={newEnvKey}
                onChange={(e) => setNewEnvKey(e.target.value)}
                placeholder="KEY_NAME"
                className="px-3 py-2 rounded-lg bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] text-xs font-mono outline-none"
              />
              <input
                id="env-val"
                name="envValue"
                value={newEnvValue}
                onChange={(e) => setNewEnvValue(e.target.value)}
                placeholder="Value"
                className="px-3 py-2 rounded-lg bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] text-xs font-mono outline-none"
              />
              <input
                id="env-note"
                name="envNote"
                value={newEnvNote}
                onChange={(e) => setNewEnvNote(e.target.value)}
                placeholder="Note (optional)"
                className="px-3 py-2 rounded-lg bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] text-xs outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-3 text-xs">
                {(['Production', 'Preview', 'Development'] as const).map((env) => {
                  const checked = newEnvEnvs.includes(env);
                  return (
                    <label key={env} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        id={`env-check-${env.toLowerCase()}`}
                        name={`envCheck${env}`}
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setNewEnvEnvs((prev) =>
                            checked ? prev.filter((x) => x !== env) : [...prev, env]
                          )
                        }
                      />
                      <span>{env}</span>
                    </label>
                  );
                })}
              </div>
              <button
                type="submit"
                className="btn-apple-blue px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
              >
                Save Variable
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border)]">
            <Search className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)]" />
            <input
              id="env-search"
              name="envSearch"
              value={envSearch}
              onChange={(e) => setEnvSearch(e.target.value)}
              placeholder="Filter environment variables..."
              className="w-full bg-transparent text-xs outline-none"
            />
          </div>

          <div className="divide-y divide-[var(--fc-border)]">
            {filteredEnvVars.map((item) => {
              const isRevealed = revealedIds[item.id];
              const masked =
                item.type === 'Secret' && !isRevealed ? '••••••••••••••••' : item.value;
              return (
                <div
                  key={item.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold">{item.key}</span>
                      <span className="text-[11px] text-[var(--fc-text-tertiary)]">{item.type}</span>
                      {item.environments.map((e) => (
                        <span
                          key={e}
                          className="px-2 py-0.5 rounded bg-[var(--fc-bg)] text-[10px] text-[var(--fc-text-secondary)]"
                        >
                          {e}
                        </span>
                      ))}
                    </div>
                    <div className="font-mono text-xs text-[var(--fc-text-secondary)] truncate max-w-md mt-0.5">
                      {masked}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {item.type === 'Secret' && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((p) => ({ ...p, [item.id]: !p[item.id] }))
                        }
                        className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fc-bg)] cursor-pointer"
                        title="Reveal secret"
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(item.value).catch(() => {});
                        onNotify(`Copied ${item.key}`);
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fc-bg)] cursor-pointer"
                      title="Copy"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteEnvVar(item.id)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--fc-red)] hover:bg-red-500/10 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 7: LOGS                                                  */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'logs' && (
        <div className="rounded-2xl apple-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-0.5 rounded-lg bg-[var(--fc-bg)] border border-[var(--fc-border)]">
              {(['ALL', 'EDGE', 'INFO', 'WARN'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLogFilter(lvl)}
                  className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    logFilter === lvl
                      ? 'bg-[var(--fc-surface-solid)] shadow-xs text-[var(--fc-text)]'
                      : 'text-[var(--fc-text-secondary)]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleEmitLog}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-[var(--fc-border-strong)] hover:border-[var(--fc-accent)] cursor-pointer"
            >
              + Emit Edge Probe
            </button>
          </div>

          <div className="rounded-xl bg-[#111113] p-4 font-mono text-xs space-y-1.5 max-h-80 overflow-y-auto apple-scroll text-[#e5e5ea]">
            {filteredLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <span className="text-[#8e8e93] shrink-0">{log.timestamp}</span>
                <span className="text-[var(--fc-green-dot)] shrink-0">[{log.level}]</span>
                <span className="text-[#98989d] shrink-0">{log.region}</span>
                <span>{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* TAB 8: PROJECT SETTINGS (macOS System Settings Split View)   */}
      {/* ------------------------------------------------------------ */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-3 rounded-2xl apple-card p-2 space-y-0.5">
            {settingsMenu.map((item) => {
              const Icon = item.icon;
              const active = settingsSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSettingsSection(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--fc-accent)] text-white'
                      : 'text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-bg)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          <div className="lg:col-span-9 space-y-5">
            {settingsSection === 'general' && (
              <>
                <div className="rounded-2xl apple-card divide-y divide-[var(--fc-border)] overflow-hidden">
                  <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold">Project Name</h3>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Displayed across MyWebHost Console and deployment URLs.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        id="settings-project-name"
                        name="projectName"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="px-3.5 py-1.5 rounded-lg bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] text-xs outline-none w-48"
                      />
                      <button
                        type="button"
                        onClick={handleSaveName}
                        className="btn-apple-blue px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>

                  <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold">Project ID</h3>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Identifier for MyWebHost CLI and REST API.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(project.projectId).catch(() => {});
                        onNotify(`Copied ${project.projectId}`);
                      }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--fc-bg)] border border-[var(--fc-border)] font-mono text-xs cursor-pointer"
                    >
                      {project.projectId}
                      <Copy className="w-3 h-3 text-[var(--fc-text-tertiary)]" />
                    </button>
                  </div>

                  <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold">MyWebHost Review Toolbar</h3>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Configure visual annotations on preview and production URLs.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <select
                        id="toolbar-pre-prod"
                        name="toolbarPreProd"
                        value={localSettings.toolbarPreProd}
                        onChange={(e) =>
                          setLocalSettings((s) => ({
                            ...s,
                            toolbarPreProd: e.target.value as 'Default' | 'On' | 'Off',
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg bg-[var(--fc-bg)] border border-[var(--fc-border-strong)]"
                      >
                        <option value="Default">Pre-Prod: Default</option>
                        <option value="On">Pre-Prod: On</option>
                        <option value="Off">Pre-Prod: Off</option>
                      </select>
                      <button
                        type="button"
                        onClick={handleSaveSettings}
                        className="btn-apple-blue px-3.5 py-1.5 rounded-full font-medium cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl apple-card divide-y divide-[var(--fc-border)] overflow-hidden">
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold">Pause Production Traffic</h3>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Temporarily suspend serving traffic without deleting deployments.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleTogglePause}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[var(--fc-border-strong)] text-xs font-medium cursor-pointer"
                    >
                      {project.paused ? (
                        <>
                          <PlayCircle className="w-3.5 h-3.5 text-[var(--fc-green)]" />
                          Resume
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-3.5 h-3.5 text-[var(--fc-amber)]" />
                          Pause Project
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--fc-red)]">Delete Project</h3>
                      <p className="text-xs text-[var(--fc-text-secondary)]">
                        Permanently remove {project.name} and disconnect its domains.
                      </p>
                    </div>
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="px-4 py-1.5 rounded-full border border-red-500/30 text-[var(--fc-red)] text-xs font-medium hover:bg-red-500/10 cursor-pointer"
                      >
                        Delete Project
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        className="px-4 py-1.5 rounded-full bg-red-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}

            {settingsSection !== 'general' && (
              <div className="rounded-2xl apple-card p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold capitalize">
                      {settingsSection === 'build'
                        ? 'Build & Runtime'
                        : settingsSection === 'protection'
                          ? 'Deployment Protection'
                          : settingsSection === 'functions'
                            ? 'Functions & VPS Node'
                            : settingsSection === 'security'
                              ? 'Security & WAF'
                              : settingsSection}
                    </h3>
                    <p className="text-xs text-[var(--fc-text-secondary)]">
                      Configure runtime, protection, and sizing for {project.name}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="btn-apple-blue px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>

                {(settingsSection === 'build' || settingsSection === 'environments' || settingsSection === 'git') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Runtime Mode</span>
                      <select
                        id="settings-runtime-mode"
                        name="runtimeMode"
                        value={localSettings.runtimeMode}
                        onChange={(e) =>
                          setLocalSettings((s) => ({
                            ...s,
                            runtimeMode: e.target.value as RuntimeMode,
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] outline-none"
                      >
                        <option value="VPS Full-Stack Node">VPS Full-Stack Node</option>
                        <option value="Edge Serverless">Edge Serverless</option>
                        <option value="Static CDN">Static CDN</option>
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Node.js Version</span>
                      <select
                        id="settings-node-version"
                        name="nodeVersion"
                        value={localSettings.nodeVersion}
                        onChange={(e) =>
                          setLocalSettings((s) => ({ ...s, nodeVersion: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] outline-none"
                      >
                        <option value="22.x">22.x (LTS)</option>
                        <option value="20.x">20.x</option>
                        <option value="18.x">18.x</option>
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Build Command</span>
                      <input
                        id="settings-build-cmd"
                        name="buildCommand"
                        value={localSettings.buildCommand}
                        onChange={(e) =>
                          setLocalSettings((s) => ({ ...s, buildCommand: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] font-mono outline-none"
                      />
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Start Command</span>
                      <input
                        id="settings-start-cmd"
                        name="startCommand"
                        value={localSettings.startCommand}
                        onChange={(e) =>
                          setLocalSettings((s) => ({ ...s, startCommand: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] font-mono outline-none"
                      />
                    </label>
                  </div>
                )}

                {(settingsSection === 'protection' || settingsSection === 'security') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Deployment Protection</span>
                      <select
                        id="settings-protection"
                        name="deploymentProtection"
                        value={localSettings.deploymentProtection}
                        onChange={(e) =>
                          setLocalSettings((s) => ({
                            ...s,
                            deploymentProtection: e.target.value as ProjectSettingsState['deploymentProtection'],
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] outline-none"
                      >
                        <option value="Standard Protection">Standard Protection</option>
                        <option value="All Deployments">All Deployments</option>
                        <option value="Off">Off</option>
                      </select>
                    </label>
                    <div className="p-3.5 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border)] flex items-center justify-between">
                      <div>
                        <div className="font-semibold">WAF &amp; BotID Shield</div>
                        <div className="text-[11px] text-[var(--fc-text-tertiary)]">
                          {project.stats.Firewall.allowed} allowed · {project.stats.Firewall.denied} blocked
                        </div>
                      </div>
                      <input
                        id="settings-waf-shield"
                        name="wafShield"
                        type="checkbox"
                        checked={localSettings.wafShield}
                        onChange={(e) =>
                          setLocalSettings((s) => ({ ...s, wafShield: e.target.checked }))
                        }
                      />
                    </div>
                  </div>
                )}

                {(settingsSection === 'functions' || settingsSection === 'activity' || settingsSection === 'advanced') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Compute &amp; VPS Sizing</span>
                      <select
                        id="settings-compute-profile"
                        name="computeProfile"
                        value={localSettings.computeProfile}
                        onChange={(e) =>
                          setLocalSettings((s) => ({
                            ...s,
                            computeProfile: e.target.value as ProjectSettingsState['computeProfile'],
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] outline-none"
                      >
                        <option value="Standard (1 vCPU · 2 GB)">Standard (1 vCPU · 2 GB)</option>
                        <option value="Performance (2 vCPU · 4 GB)">Performance (2 vCPU · 4 GB)</option>
                        <option value="VPS Dedicated (4 vCPU · 8 GB)">VPS Dedicated (4 vCPU · 8 GB)</option>
                      </select>
                    </label>
                    <label className="space-y-1.5">
                      <span className="text-[var(--fc-text-secondary)]">Primary Region / VPS Node</span>
                      <input
                        id="settings-primary-region"
                        name="primaryRegion"
                        value={localSettings.primaryRegion}
                        onChange={(e) =>
                          setLocalSettings((s) => ({ ...s, primaryRegion: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-[var(--fc-bg)] border border-[var(--fc-border-strong)] outline-none"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
