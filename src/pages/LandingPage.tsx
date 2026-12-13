import { useEffect, useState } from 'react';
import {
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Database,
  Image as ImageIcon,
  Link2,
  Search,
  Server,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { FicraftMark, FrameworkBadge } from '../components/FicraftIcons';
import { ThemeSegmentedControl } from '../components/ThemeSegmentedControl';
import {
  FOOTER_COLUMNS,
  HERO_CAPABILITIES,
  PRODUCTS_MEGA_MENU,
} from '../data/ficraftData';
import type { PageRoute, ProjectItem, ThemeMode } from '../types';

interface LandingPageProps {
  theme: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenCommandPalette: () => void;
  onOpenAskAi: () => void;
  onOpenLinkModal: () => void;
  onCopyOnboarding: () => void;
  onNotify: (msg: string) => void;
  projects: ProjectItem[];
  onOpenProject: (p: ProjectItem, openSettings?: boolean) => void;
}

export function LandingPage({
  theme,
  onThemeChange,
  onNavigate,
  onOpenCommandPalette,
  onOpenAskAi,
  onOpenLinkModal,
  onCopyOnboarding,
  onNotify,
  projects,
  onOpenProject,
}: LandingPageProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeCapIndex, setActiveCapIndex] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showSalesModal, setShowSalesModal] = useState(false);
  const [showAgentSpecModal, setShowAgentSpecModal] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setShowReportModal(false);
        setShowSalesModal(false);
        setShowAgentSpecModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentCap = HERO_CAPABILITIES[activeCapIndex];

  const handleCopy = () => {
    onCopyOnboarding();
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <div
      className="min-h-screen bg-[var(--fc-bg-pure)] text-[var(--fc-text)] selection:bg-[var(--fc-accent)] selection:text-white"
      onClick={() => megaOpen && setMegaOpen(false)}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-12 border-b border-[var(--fc-border)] apple-vibrancy">
        <div className="max-w-[1120px] mx-auto px-5 h-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-[var(--fc-text)] hover:opacity-75 transition-opacity cursor-pointer"
          >
            <FicraftMark className="w-4 h-4" />
            <span className="font-semibold tracking-tight text-[15px]">MyWebHost</span>
          </button>

          <nav className="hidden md:flex items-center gap-6" aria-label="Primary navigation">
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] transition-colors cursor-pointer"
              >
                Platform
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${megaOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {megaOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-9 w-[680px] rounded-2xl liquid-glass-float p-6 grid grid-cols-3 gap-6 z-50">
                  {PRODUCTS_MEGA_MENU.map((col) => (
                    <div key={col.heading}>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--fc-text-tertiary)] mb-2.5 px-2">
                        {col.heading}
                      </div>
                      <ul className="space-y-1">
                        {col.items.map((item) => (
                          <li key={item.name}>
                            <button
                              type="button"
                              onClick={() => {
                                setMegaOpen(false);
                                if (item.name.includes('Link')) onOpenLinkModal();
                                else onNavigate('dashboard');
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-[var(--fc-surface-subtle)] transition-colors cursor-pointer"
                            >
                              <div className="text-xs font-medium text-[var(--fc-text)]">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-[var(--fc-text-tertiary)]">
                                {item.desc}
                              </div>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <a
              href="#architecture"
              className="text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] transition-colors"
            >
              Architecture
            </a>
            <a
              href="#linked-apps"
              className="text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] transition-colors"
            >
              Applications
            </a>
            <button
              type="button"
              onClick={() => setShowSalesModal(true)}
              className="text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] transition-colors cursor-pointer"
            >
              Enterprise
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Search (⌘K / F)"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenAskAi}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] cursor-pointer px-2 py-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Assistant
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="btn-apple-blue px-3.5 py-1 rounded-full text-xs font-medium cursor-pointer"
            >
              Open Console
            </button>
          </div>
        </div>
      </header>

      {/* Thin Announcement Strip */}
      <div className="bg-[var(--fc-bg)] border-b border-[var(--fc-border)] py-2.5 px-4 text-center">
        <button
          type="button"
          onClick={() => setShowReportModal(true)}
          className="text-xs text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] transition-colors cursor-pointer"
        >
          MyWebHost supports Edge Serverless, Full-Stack VPS Nodes, and Managed Storage in one workspace.{' '}
          <span className="text-[var(--fc-accent)] font-medium hover:underline">
            Overview &rsaquo;
          </span>
        </button>
      </div>

      {/* Hero + Interactive Workspace Stage */}
      <section className="max-w-[1120px] mx-auto px-5 pt-16 pb-20 text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--fc-text-tertiary)] mb-3">
          MyWebHost Cloud Platform
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-semibold tracking-[-0.038em] leading-[1.05] max-w-3xl mx-auto">
          Ship software that{' '}
          <span className="text-[var(--fc-text-secondary)]">runs everywhere.</span>
        </h1>

        <p className="text-base sm:text-[19px] text-[var(--fc-text-secondary)] max-w-2xl mx-auto mt-5 leading-relaxed font-normal">
          Deploy Edge Serverless frontends, persistent Full-Stack VPS nodes, and managed database storage from one unified workspace.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-5 mt-8">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="btn-apple-blue px-6 py-2.5 rounded-full text-sm font-medium cursor-pointer"
          >
            Open Workspace
          </button>
          <button
            type="button"
            onClick={onOpenLinkModal}
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--fc-accent)] hover:underline cursor-pointer"
          >
            Deploy an Application <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] cursor-pointer"
          >
            <Terminal className="w-4 h-4" />
            <span>{copiedCmd ? 'Copied CLI' : 'Onboard Agent'}</span>
            {copiedCmd ? <Check className="w-3.5 h-3.5 text-[var(--fc-green)]" /> : null}
          </button>
        </div>

        {/* Interactive Console Stage */}
        <div className="mt-14 rounded-3xl apple-card overflow-hidden text-left">
          <div className="px-5 py-3.5 bg-[var(--fc-bg)] border-b border-[var(--fc-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
              <span className="w-3 h-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 text-xs font-medium text-[var(--fc-text-tertiary)]">
                MyWebHost Console
              </span>
            </div>

            <div
              role="tablist"
              aria-label="MyWebHost modes"
              className="inline-flex items-center p-0.5 rounded-lg bg-[var(--fc-border)]/60 gap-0.5"
            >
              {HERO_CAPABILITIES.map((cap, idx) => {
                const active = activeCapIndex === idx;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCapIndex(idx)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--fc-surface-solid)] text-[var(--fc-text)] shadow-sm'
                        : 'text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)]'
                    }`}
                  >
                    {cap.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <div className="text-xs font-medium text-[var(--fc-accent)]">
                  {currentCap.subtitle}
                </div>
                <h2 className="text-2xl font-semibold tracking-tight mt-1">
                  {currentCap.title}
                </h2>
                <p className="text-sm text-[var(--fc-text-secondary)] mt-2 leading-relaxed">
                  {currentCap.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {currentCap.highlights.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-2xl bg-[var(--fc-bg)] p-3.5 border border-[var(--fc-border)]"
                  >
                    <div className="text-[11px] text-[var(--fc-text-tertiary)]">{m.label}</div>
                    <div className="text-sm font-semibold mt-0.5">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Real Applications (or Clean Empty State) */}
            <div className="lg:col-span-7 rounded-2xl bg-[var(--fc-bg)] border border-[var(--fc-border)] overflow-hidden">
              {projects.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <p className="text-sm font-medium text-[var(--fc-text)]">
                    No applications configured yet
                  </p>
                  <p className="text-xs text-[var(--fc-text-secondary)] max-w-sm mx-auto">
                    Add or link your first application to inspect deployments, domains, storage connections, and runtime settings.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenLinkModal}
                    className="btn-apple-blue px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
                  >
                    Deploy First Application
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[var(--fc-border)]">
                  {projects.slice(0, 4).map((proj) => (
                    <div
                      key={proj.id}
                      className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[var(--fc-surface-hover)] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenProject(proj, false)}
                        className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                      >
                        <FrameworkBadge type={proj.framework} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold truncate">{proj.name}</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--fc-green-dot)]" />
                          </div>
                          <div className="text-xs text-[var(--fc-text-secondary)] truncate">
                            {proj.domain} · {proj.runtimeMode}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenProject(proj, true)}
                          className="text-xs text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] cursor-pointer"
                        >
                          Settings
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenProject(proj, false)}
                          className="text-xs font-medium text-[var(--fc-accent)] hover:underline cursor-pointer"
                        >
                          Open &rsaquo;
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Capabilities */}
      <section id="architecture" className="bg-[var(--fc-bg)] py-20">
        <div className="max-w-[1120px] mx-auto px-5 space-y-10">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
              Built for full-stack workflows.
            </h2>
            <p className="text-base text-[var(--fc-text-secondary)] mt-3">
              Unified project management for static frontends, serverless edge APIs, and persistent VPS runtimes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                icon: Server,
                title: 'Full-Stack VPS & Edge Runtimes',
                desc: 'Choose between Edge Serverless, Static CDN, or VPS Full-Stack Node runtimes with live node health checks and configurable start commands.',
                cta: 'Open Applications',
                action: () => onNavigate('dashboard'),
              },
              {
                icon: Database,
                title: 'Storage & Automatic Env Injection',
                desc: 'Provision Prisma Postgres, MyWebHost Blob, Global Config, or Redis and connect them to any project with automatic environment variable binding.',
                cta: 'Manage Storage',
                action: () => onNavigate('dashboard'),
              },
              {
                icon: ImageIcon,
                title: 'Image Optimization + Container Registry',
                desc: 'Separate image transformation metrics from OCI container repository management inside each project.',
                cta: 'Deploy an Application',
                action: onOpenLinkModal,
              },
              {
                icon: Link2,
                title: 'Searchable Build Logs & Rollbacks',
                desc: 'Filter deployment build output line by line, promote preview builds to production, or restore previous deployments.',
                cta: 'Open Console',
                action: () => onNavigate('dashboard'),
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl apple-card p-7 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-[var(--fc-bg)] border border-[var(--fc-border)] flex items-center justify-center text-[var(--fc-text)]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-semibold tracking-tight">{card.title}</h3>
                    <p className="text-sm text-[var(--fc-text-secondary)] leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={card.action}
                    className="self-start text-sm font-medium text-[var(--fc-accent)] hover:underline cursor-pointer"
                  >
                    {card.cta} &rsaquo;
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Connected Applications Quick-Jump */}
      <section id="linked-apps" className="max-w-[1120px] mx-auto px-5 py-20">
        <div className="rounded-3xl apple-card p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {projects.length === 0
                ? 'Ready to link your first application'
                : `${projects.length} Application${projects.length === 1 ? '' : 's'} Connected`}
            </h2>
            <p className="text-sm text-[var(--fc-text-secondary)] mt-1">
              {projects.length === 0
                ? 'Create or link an application to manage deployments, domains, storage, and settings.'
                : 'Jump directly into any application’s Overview, Storage, Domains, or Settings.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {projects.length === 0 ? (
              <button
                type="button"
                onClick={onOpenLinkModal}
                className="btn-apple-blue px-5 py-2 rounded-full text-xs font-medium cursor-pointer"
              >
                + Deploy &amp; Link App
              </button>
            ) : (
              projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onOpenProject(p, false)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--fc-bg)] border border-[var(--fc-border)] text-xs font-medium hover:border-[var(--fc-accent)] transition-colors cursor-pointer"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      p.hasProduction ? 'bg-[var(--fc-green-dot)]' : 'bg-[var(--fc-amber)]'
                    }`}
                  />
                  {p.name}
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--fc-bg)] border-t border-[var(--fc-border)]">
        <div className="max-w-[1120px] mx-auto px-5 py-12 space-y-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <div className="text-xs font-semibold text-[var(--fc-text)] mb-3">
                  {col.heading}
                </div>
                <ul className="space-y-2">
                  {col.links.map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => {
                          if (label === 'Link App Hub') onOpenLinkModal();
                          else onNavigate('dashboard');
                        }}
                        className="text-xs text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-[var(--fc-border)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs text-[var(--fc-text-tertiary)]">
              <span className="inline-flex items-center gap-2 text-[var(--fc-text)] font-medium">
                <FicraftMark className="w-3.5 h-3.5" />
                <span>© 2026 MyWebHost</span>
              </span>
              <button
                type="button"
                onClick={() => onNotify('Workspace active')}
                className="inline-flex items-center gap-1.5 text-[var(--fc-green)] font-medium cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--fc-green-dot)]" />
                Operational
              </button>
            </div>

            <div className="flex items-center gap-3">
              <ThemeSegmentedControl theme={theme} onChange={onThemeChange} compact />
              <button
                type="button"
                onClick={() => setShowAgentSpecModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--fc-border-strong)] text-xs text-[var(--fc-text-secondary)] hover:text-[var(--fc-text)] cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                Agent Manifest
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showReportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => setShowReportModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl liquid-glass-float p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fc-accent)]">
                Platform Overview
              </span>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-xl font-semibold">MyWebHost: Full-Stack VPS + Edge</h3>
            <p className="text-sm text-[var(--fc-text-secondary)] leading-relaxed">
              Manage Vite, Next.js, or persistent Node.js VPS runtimes alongside Storage stores, domains, environment secrets, and searchable build logs.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowReportModal(false);
                  onNavigate('dashboard');
                }}
                className="btn-apple-blue px-5 py-2 rounded-full text-xs font-medium cursor-pointer"
              >
                Open Console
              </button>
            </div>
          </div>
        </div>
      )}

      {showSalesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => setShowSalesModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl liquid-glass-float p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">MyWebHost Enterprise</h3>
              <button
                type="button"
                onClick={() => setShowSalesModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--fc-text-secondary)]">
              Configure dedicated VPS clusters, SAML SSO, deployment protection, and multi-region Edge POPs.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowSalesModal(false);
                onNavigate('dashboard');
              }}
              className="btn-apple-blue w-full py-2.5 rounded-full text-sm font-medium cursor-pointer"
            >
              Open Workspace Console
            </button>
          </div>
        </div>
      )}

      {showAgentSpecModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => setShowAgentSpecModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-3xl liquid-glass-float p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">MyWebHost — Agent Manifest</h3>
              <button
                type="button"
                onClick={() => setShowAgentSpecModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--fc-surface-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-[var(--fc-bg)] border border-[var(--fc-border)] text-xs font-mono text-[var(--fc-text-secondary)] overflow-x-auto leading-relaxed">
{`platform: "MyWebHost"
cli: "npx mywebhost@latest onboard"
applications: ${
  projects.length === 0
    ? '[]'
    : '\n' +
      projects
        .map((p) => `  - ${p.name}: ${p.linkedTargetUrl} [${p.runtimeMode}]`)
        .join('\n')
}`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
