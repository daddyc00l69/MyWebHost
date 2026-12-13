export type PageRoute = 'landing' | 'dashboard';
export type ThemeMode = 'system' | 'light' | 'dark';

export type ProjectWidgetType =
  | 'Observability'
  | 'Speed Insights Plus'
  | 'Firewall'
  | 'Analytics';

export type FrameworkType = 'mywebhost' | 'nextjs' | 'vite' | 'edge' | 'docs';

export type RuntimeMode = 'Edge Serverless' | 'VPS Full-Stack Node' | 'Static CDN';

export type ProjectSubTab =
  | 'overview'
  | 'deployments'
  | 'storage'
  | 'images'
  | 'domains'
  | 'env-vars'
  | 'logs'
  | 'settings';

export type ProjectSettingsSection =
  | 'general'
  | 'build'
  | 'environments'
  | 'git'
  | 'protection'
  | 'functions'
  | 'security'
  | 'activity'
  | 'advanced';

export interface DeploymentRecord {
  id: string;
  url: string;
  env: 'Production' | 'Preview';
  status: 'Ready' | 'Building' | 'Error';
  duration: string;
  branch: string;
  commitSha: string;
  commitMsg: string;
  author: string;
  createdAt: string;
  isCurrentProduction?: boolean;
  buildLogLines: string[];
}

export interface DomainRecord {
  id: string;
  domain: string;
  env: 'Production' | 'Preview';
  verified: boolean;
  sslStatus: 'Active' | 'Pending';
  branch?: string;
}

export interface EnvVarRecord {
  id: string;
  key: string;
  value: string;
  type: 'Secret' | 'Config';
  environments: ('Production' | 'Preview' | 'Development')[];
  note?: string;
  updatedAt: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'EDGE';
  region: string;
  message: string;
}

export interface StorageStore {
  id: string;
  name: string;
  kind: 'Prisma Postgres' | 'MyWebHost Blob' | 'Global Config' | 'Redis';
  status: 'Available' | 'Syncing';
  region: string;
  size: string;
  connectedProjectIds: string[];
  envVarPreview: string[];
}

export interface ImageAssetStats {
  transformations: string;
  cacheWrites: string;
  cacheReads: string;
  bandwidthSaved: string;
  containers: {
    id: string;
    name: string;
    tag: string;
    size: string;
    updatedAt: string;
  }[];
  assets: {
    source: string;
    transforms: number;
    originalSize: string;
    optimizedSize: string;
  }[];
}

export interface VpsStatusInfo {
  online: boolean;
  backendConnected: boolean;
  latencyMs: number;
  hostname: string;
  ipAddress: string;
  platform: string;
  kernel: string;
  cpuUsage: string;
  memoryUsage: string;
  runtimeCommand: string;
}

export interface ProjectSettingsState {
  frameworkPreset: string;
  runtimeMode: RuntimeMode;
  buildCommand: string;
  startCommand: string;
  outputDirectory: string;
  nodeVersion: string;
  computeProfile: 'Standard (1 vCPU · 2 GB)' | 'Performance (2 vCPU · 4 GB)' | 'VPS Dedicated (4 vCPU · 8 GB)';
  toolbarPreProd: 'Default' | 'On' | 'Off';
  toolbarProd: 'Default' | 'On' | 'Off';
  improveModels: boolean;
  deploymentProtection: 'Standard Protection' | 'All Deployments' | 'Off';
  systemEnvVars: boolean;
  wafShield: boolean;
  primaryRegion: string;
}

export interface RecommendationStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface ProjectWidgetStats {
  Observability: {
    cdnRequests: string;
    invocations: string;
    errorRate: string;
  };
  'Speed Insights Plus': {
    score: number;
    lcp: string;
    cls: string;
  };
  Firewall: {
    allowed: string;
    denied: string;
  };
  Analytics: {
    online: number;
    visitors: string;
    pageViews: string;
  };
}

export interface ProjectItem {
  id: string;
  projectId: string;
  name: string;
  domain: string;
  hasProduction: boolean;
  paused?: boolean;
  framework: FrameworkType;
  runtimeMode: RuntimeMode;
  linkedAppLabel: string;
  linkedTargetUrl: string;
  latestCommit: string;
  repo: string;
  updatedAt: string;
  checklistPct: number;
  isFavorite?: boolean;
  isV0?: boolean;
  isMicrofrontend?: boolean;
  selectedWidget: ProjectWidgetType;
  stats: ProjectWidgetStats;
  vpsStatus: VpsStatusInfo;
  imageStats: ImageAssetStats;
  deployments: DeploymentRecord[];
  domains: DomainRecord[];
  envVars: EnvVarRecord[];
  logs: LogEntry[];
  recommendations: RecommendationStep[];
  settings: ProjectSettingsState;
}

export interface UsageMetric {
  id: string;
  label: string;
  used: string;
  limit: string;
  proLimit?: string;
  percent: number;
  info: string;
}

export interface PreviewItem {
  id: string;
  branch: string;
  repoPath: string;
  commit: string;
  deploymentId?: string;
  projectCount?: number;
  linkedProjects?: string[];
  previewUrl: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  project: string;
  time: string;
  unread: boolean;
  type: 'deploy' | 'link' | 'security' | 'usage';
}
