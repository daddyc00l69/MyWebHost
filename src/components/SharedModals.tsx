import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  GitBranch,
  Globe,
  Link2,
  Search,
  Server,
  Settings,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import type { FrameworkType, PageRoute, ProjectItem, RuntimeMode } from '../types';
import { FicraftMark, FrameworkBadge } from './FicraftIcons';

/* ------------------------------------------------------------------ */
/* 1. Command Palette (⌘K / F)                                        */
/* ------------------------------------------------------------------ */
export function CommandPalette({
  open,
  onClose,
  projects,
  currentPage,
  onNavigate,
  onOpenLinkModal,
  onSelectProject,
  onCopyOnboarding,
}: {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenLinkModal: () => void;
  onSelectProject: (p: ProjectItem, openSettings?: boolean) => void;
  onCopyOnboarding: () => void;
}) {
  const [query, setQuery] = useState('');

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.domain.toLowerCase().includes(q) ||
      p.linkedAppLabel.toLowerCase().includes(q) ||
      p.runtimeMode.toLowerCase().includes(q)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/50 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl liquid-glass-float overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--fc-border)]">
          <Search className="w-4 h-4 text-[var(--fc-text-tertiary)] shrink-0" />
          <input
            id="command-palette-search"
            name="command-palette-search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search applications, settings, or actions..."
            className="w-full bg-transparent text-sm text-[var(--fc-text)] placeholder:text-[var(--fc-text-tertiary)] outline-none"
          />
          <kbd className="px-2 py-0.5 text-[11px] rounded-full border border-[var(--fc-border-strong)] text-[var(--fc-text-tertiary)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto apple-scroll p-2.5 space-y-3">
          <div>
            <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--fc-text-tertiary)]">
              Quick Actions
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate(currentPage === 'landing' ? 'dashboard' : 'landing');
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-2xl text-sm text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <FicraftMark className="w-4 h-4" />
                Switch to {currentPage === 'landing' ? 'Workspace Console' : 'Landing Page'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)]" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLinkModal();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-2xl text-sm text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Link2 className="w-4 h-4 text-[var(--fc-text-secondary)]" />
                Deploy or Link Application
              </span>
              <span className="text-[11px] text-[var(--fc-text-tertiary)]">New</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCopyOnboarding();
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-2xl text-sm text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4 text-[var(--fc-text-secondary)]" />
                Copy CLI Command
              </span>
              <Copy className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)]" />
            </button>
          </div>

          <div>
            <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--fc-text-tertiary)]">
              Applications ({matchedProjects.length})
            </div>
            {matchedProjects.length === 0 ? (
              <div className="px-3 py-3 text-xs text-[var(--fc-text-tertiary)]">
                No matching applications. Create one via Deploy or Link Application.
              </div>
            ) : (
              matchedProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between px-3 py-2 rounded-2xl hover:bg-[var(--fc-surface-subtle)] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(project, false);
                      onClose();
                    }}
                    className="flex-1 flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <FrameworkBadge type={project.framework} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--fc-text)] truncate">
                        {project.name}
                      </div>
                      <div className="text-xs text-[var(--fc-text-tertiary)] truncate">
                        {project.domain} · {project.runtimeMode}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(project, true);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border border-[var(--fc-border-strong)] text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] cursor-pointer shrink-0"
                  >
                    <Settings className="w-3 h-3" />
                    Settings
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Deploy & Link Application Modal (Zero Fake Defaults)            */
/* ------------------------------------------------------------------ */
export function LinkApplicationModal({
  open,
  onClose,
  onAddProject,
}: {
  open: boolean;
  onClose: () => void;
  onAddProject: (project: ProjectItem) => void;
}) {
  const [appName, setAppName] = useState('');
  const [repo, setRepo] = useState('');
  const [domain, setDomain] = useState('');
  const [linkedLabel, setLinkedLabel] = useState('Web Application');
  const [framework, setFramework] = useState<FrameworkType>('vite');
  const [runtimeMode, setRuntimeMode] = useState<RuntimeMode>('VPS Full-Stack Node');

  if (!open) return null;

  const applyRuntimeTemplate = (mode: RuntimeMode, fw: FrameworkType, label: string) => {
    setRuntimeMode(mode);
    setFramework(fw);
    setLinkedLabel(label);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = appName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-');
    if (!cleanName) return;

    const cleanDomain = domain.trim() || `${cleanName}.mywebhost.app`;
    const cleanRepo = repo.trim() || `local/${cleanName}`;
    const isVps = runtimeMode === 'VPS Full-Stack Node';
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const newProject: ProjectItem = {
      id: `${cleanName}-${Date.now()}`,
      projectId: `prj_${cleanName.slice(0, 6)}_${Date.now().toString(36)}`,
      name: cleanName,
      domain: cleanDomain,
      hasProduction: true,
      framework,
      runtimeMode,
      linkedAppLabel: linkedLabel.trim() || 'Application',
      linkedTargetUrl: `https://${cleanDomain}`,
      latestCommit: 'Initial project configuration',
      repo: cleanRepo,
      updatedAt: 'Just now',
      checklistPct: 50,
      isFavorite: false,
      selectedWidget: 'Observability',
      stats: {
        Observability: { cdnRequests: '0', invocations: '0', errorRate: '0.00%' },
        'Speed Insights Plus': { score: 0, lcp: '—', cls: '—' },
        Firewall: { allowed: '0', denied: '0' },
        Analytics: { online: 0, visitors: '0', pageViews: '0' },
      },
      vpsStatus: {
        online: true,
        backendConnected: isVps,
        latencyMs: 0,
        hostname: `${cleanName}-node`,
        ipAddress: 'Unassigned',
        platform: 'linux (x64)',
        kernel: '—',
        cpuUsage: '0%',
        memoryUsage: '0 MB',
        runtimeCommand: isVps
          ? 'PORT=3000 HOST=0.0.0.0 npx tsx server.ts'
          : 'vite preview',
      },
      imageStats: {
        transformations: '0',
        cacheWrites: '0',
        cacheReads: '0',
        bandwidthSaved: '0%',
        containers: [],
        assets: [],
      },
      deployments: [
        {
          id: `dpl_${Date.now().toString(36)}`,
          url: cleanDomain,
          env: 'Production',
          status: 'Ready',
          duration: '—',
          branch: 'main',
          commitSha: 'initial',
          commitMsg: 'Initial project configuration',
          author: 'workspace',
          createdAt: 'Just now',
          isCurrentProduction: true,
          buildLogLines: [
            `[${nowTime}] Registered ${cleanName} (${runtimeMode})`,
            `[${nowTime}] Source repository: ${cleanRepo}`,
            `[${nowTime}] Assigned domain: ${cleanDomain}`,
          ],
        },
      ],
      domains: [
        {
          id: `dom-${Date.now()}`,
          domain: cleanDomain,
          env: 'Production',
          verified: true,
          sslStatus: 'Active',
          branch: 'main',
        },
      ],
      envVars: [],
      logs: [
        {
          id: `log-${Date.now()}`,
          timestamp: nowTime,
          level: 'INFO',
          region: 'local',
          message: `Initialized ${cleanName} on ${runtimeMode}`,
        },
      ],
      recommendations: [
        { id: 'rec-git', label: 'Connect Git Repository', completed: Boolean(repo.trim()) },
        { id: 'rec-dom', label: 'Configure Domain', completed: true },
        { id: 'rec-prev', label: 'Create Deployment', completed: true },
        { id: 'rec-ana', label: 'Enable Web Analytics', completed: false },
        { id: 'rec-spd', label: 'Configure Speed Insights', completed: false },
        { id: 'rec-bot', label: 'Enable Bot & WAF Shield', completed: false },
      ],
      settings: {
        frameworkPreset:
          framework === 'nextjs'
            ? 'Next.js'
            : framework === 'vite'
              ? 'Vite'
              : framework === 'edge'
                ? 'Edge Worker'
                : 'Custom',
        runtimeMode,
        buildCommand: 'npm run build',
        startCommand: isVps ? 'PORT=3000 HOST=0.0.0.0 npx tsx server.ts' : 'vite preview',
        outputDirectory: 'dist',
        nodeVersion: '22.x',
        computeProfile: isVps ? 'VPS Dedicated (4 vCPU · 8 GB)' : 'Standard (1 vCPU · 2 GB)',
        toolbarPreProd: 'Default',
        toolbarProd: 'Default',
        improveModels: false,
        deploymentProtection: 'Standard Protection',
        systemEnvVars: true,
        wafShield: true,
        primaryRegion: 'iad1',
      },
    };

    onAddProject(newProject);
    setAppName('');
    setRepo('');
    setDomain('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl liquid-glass-float p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] flex items-center justify-center text-[var(--fc-text)]">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--fc-text)]">
                Deploy &amp; Link Application
              </h2>
              <p className="text-xs text-[var(--fc-text-secondary)]">
                Configure an application name, runtime target, repository, and domain.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--fc-text-tertiary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Runtime Presets */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          <span className="text-[11px] text-[var(--fc-text-tertiary)] mr-1">Runtime preset:</span>
          <button
            type="button"
            onClick={() => applyRuntimeTemplate('VPS Full-Stack Node', 'vite', 'VPS Full-Stack App')}
            className="px-2.5 py-1 rounded-full text-[11px] border border-[var(--fc-border-strong)] bg-[var(--fc-surface-subtle)] hover:bg-[var(--fc-surface-hover)] cursor-pointer"
          >
            Node.js Full-Stack
          </button>
          <button
            type="button"
            onClick={() => applyRuntimeTemplate('Edge Serverless', 'edge', 'Edge API')}
            className="px-2.5 py-1 rounded-full text-[11px] border border-[var(--fc-border-strong)] bg-[var(--fc-surface-subtle)] hover:bg-[var(--fc-surface-hover)] cursor-pointer"
          >
            Edge Serverless
          </button>
          <button
            type="button"
            onClick={() => applyRuntimeTemplate('Static CDN', 'nextjs', 'Static Web App')}
            className="px-2.5 py-1 rounded-full text-[11px] border border-[var(--fc-border-strong)] bg-[var(--fc-surface-subtle)] hover:bg-[var(--fc-surface-hover)] cursor-pointer"
          >
            Static CDN
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="block text-xs font-medium text-[var(--fc-text-secondary)] mb-1.5">
                Application Name *
              </span>
              <input
                id="link-app-name"
                name="appName"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g. my-service"
                required
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-sm text-[var(--fc-text)] outline-none focus:border-[var(--fc-accent)] transition-colors"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--fc-text-secondary)] mb-1.5">
                Runtime Target
              </span>
              <div className="flex items-center px-3 py-2.5 rounded-2xl bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)]">
                <Server className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)] mr-2 shrink-0" />
                <select
                  id="link-app-runtime"
                  name="runtimeMode"
                  value={runtimeMode}
                  onChange={(e) => setRuntimeMode(e.target.value as RuntimeMode)}
                  className="w-full bg-transparent text-xs text-[var(--fc-text)] outline-none"
                >
                  <option value="VPS Full-Stack Node">VPS Full-Stack Node</option>
                  <option value="Edge Serverless">Edge Serverless</option>
                  <option value="Static CDN">Static CDN</option>
                </select>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="block text-xs font-medium text-[var(--fc-text-secondary)] mb-1.5">
                Framework Preset
              </span>
              <select
                id="link-app-framework"
                name="framework"
                value={framework}
                onChange={(e) => setFramework(e.target.value as FrameworkType)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--fc-surface-solid)] border border-[var(--fc-border-strong)] text-xs text-[var(--fc-text)] outline-none"
              >
                <option value="vite">Vite + React / Express</option>
                <option value="nextjs">Next.js</option>
                <option value="mywebhost">MyWebHost App</option>
                <option value="edge">Edge Worker</option>
                <option value="docs">Documentation</option>
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--fc-text-secondary)] mb-1.5">
                Domain (Optional)
              </span>
              <div className="flex items-center px-3.5 py-2.5 rounded-2xl bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] focus-within:border-[var(--fc-accent)]">
                <Globe className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)] mr-2 shrink-0" />
                <input
                  id="link-app-domain"
                  name="domain"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="app.example.com"
                  className="w-full bg-transparent text-xs text-[var(--fc-text)] outline-none"
                />
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="block text-xs font-medium text-[var(--fc-text-secondary)] mb-1.5">
                Git Repository (Optional)
              </span>
              <div className="flex items-center px-3.5 py-2.5 rounded-2xl bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] focus-within:border-[var(--fc-accent)]">
                <GitBranch className="w-3.5 h-3.5 text-[var(--fc-text-tertiary)] mr-2 shrink-0" />
                <input
                  id="link-app-repo"
                  name="repo"
                  value={repo}
                  onChange={(e) => setRepo(e.target.value)}
                  placeholder="owner/repository"
                  className="w-full bg-transparent text-xs text-[var(--fc-text)] outline-none"
                />
              </div>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--fc-text-secondary)] mb-1.5">
                Application Label
              </span>
              <input
                id="link-app-label"
                name="linkedLabel"
                value={linkedLabel}
                onChange={(e) => setLinkedLabel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-xs text-[var(--fc-text)] outline-none focus:border-[var(--fc-accent)]"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--fc-border)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-sm font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-apple-blue px-5 py-2 rounded-full text-sm font-medium cursor-pointer"
            >
              Create &amp; Deploy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Workspace Assistant Drawer (Reads Live State Only)              */
/* ------------------------------------------------------------------ */
export function AskAiSheet({
  open,
  onClose,
  projectsCount,
  storesCount,
}: {
  open: boolean;
  onClose: () => void;
  projectsCount: number;
  storesCount: number;
}) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<
    { role: 'assistant' | 'user'; text: string }[]
  >([
    {
      role: 'assistant',
      text: 'Ask about deploying applications, linking storage stores, configuring domains, or switching runtimes.',
    },
  ]);

  if (!open) return null;

  const sendQuestion = (qText: string) => {
    const clean = qText.trim();
    if (!clean) return;
    let reply = `Your workspace currently has ${projectsCount} application(s) and ${storesCount} storage store(s) stored locally.`;
    if (clean.toLowerCase().includes('storage') || clean.toLowerCase().includes('db')) {
      reply =
        'Open Storage & DB in the sidebar to create Prisma Postgres, MyWebHost Blob, Global Config, or Redis stores, then connect them to any project to auto-inject env variables.';
    } else if (clean.toLowerCase().includes('vps') || clean.toLowerCase().includes('server')) {
      reply =
        'Select VPS Full-Stack Node when creating an application (or in Project Settings -> Build & Runtime) to configure a persistent Node/Express start command.';
    }
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: clean },
      { role: 'assistant', text: reply },
    ]);
    setPrompt('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full liquid-glass-float border-l border-[var(--fc-border-strong)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--fc-border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-2xl bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-[var(--fc-text)] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--fc-text)]">MyWebHost Assistant</h3>
              <p className="text-[11px] text-[var(--fc-text-tertiary)]">
                Workspace &amp; Runtime Guide
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--fc-text-tertiary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto apple-scroll p-5 space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'ml-8 btn-apple-blue'
                  : 'mr-6 bg-[var(--fc-surface-subtle)] border border-[var(--fc-border)] text-[var(--fc-text)]'
              }`}
            >
              {m.text}
            </div>
          ))}
          <div className="pt-2 flex flex-wrap gap-2">
            {[
              'How do I connect Postgres Storage?',
              'How do I configure a VPS runtime?',
              'Check workspace counts',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendQuestion(chip)}
                className="px-3 py-1.5 rounded-full text-xs border border-[var(--fc-border-strong)] text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(prompt);
          }}
          className="p-4 border-t border-[var(--fc-border)] flex items-center gap-2"
        >
          <input
            id="ask-ai-prompt"
            name="askAiPrompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a question..."
            className="flex-1 px-4 py-2.5 rounded-full bg-[var(--fc-surface-subtle)] border border-[var(--fc-border-strong)] text-sm text-[var(--fc-text)] outline-none focus:border-[var(--fc-accent)]"
          />
          <button
            type="submit"
            className="btn-apple-blue px-4 py-2.5 rounded-full text-sm font-medium cursor-pointer"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Toast Banner                                                    */
/* ------------------------------------------------------------------ */
export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-full liquid-glass-float flex items-center gap-2 text-xs font-medium text-[var(--fc-text)] shadow-2xl">
      <span className="w-4 h-4 rounded-full bg-[var(--fc-green-dot)]/20 text-[var(--fc-green)] flex items-center justify-center">
        <Check className="w-3 h-3" />
      </span>
      {message}
    </div>
  );
}
