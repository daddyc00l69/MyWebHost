import type { NotificationItem, ProjectItem, StorageStore } from '../types';

export const INITIAL_PROJECTS: ProjectItem[] = [];

export const INITIAL_STORES: StorageStore[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const HERO_CAPABILITIES = [
  {
    id: 'coding-agents',
    title: 'Coding Agents',
    subtitle: 'API, CLI & MCP Ready',
    description:
      'Deploy and manage applications programmatically using Ficraft APIs, CLI commands, and agent tooling.',
    highlights: [
      { label: 'Deployment', value: 'CLI & Git' },
      { label: 'Environment', value: 'Scoped Secrets' },
      { label: 'Logs', value: 'Searchable' },
    ],
  },
  {
    id: 'ship-apps',
    title: 'Full-Stack VPS & Edge',
    subtitle: 'Static, Serverless & Node Runtimes',
    description:
      'Run Vite frontends, Next.js applications, or persistent Express/Node VPS servers with configurable start commands.',
    highlights: [
      { label: 'Runtimes', value: 'Edge & VPS' },
      { label: 'Storage', value: 'Auto-Injected' },
      { label: 'Domains', value: 'TLS Ready' },
    ],
  },
  {
    id: 'automated-agents',
    title: 'Rollbacks & Ops',
    subtitle: 'Deployment Lifecycle Control',
    description:
      'Promote previews to production, trigger instant rollbacks, pause production traffic, and inspect runtime logs.',
    highlights: [
      { label: 'Rollbacks', value: 'Instant' },
      { label: 'Protection', value: 'WAF & Auth' },
      { label: 'Sizing', value: 'vCPU & RAM' },
    ],
  },
];

export const PRODUCTS_MEGA_MENU = [
  {
    heading: 'Compute & Runtimes',
    items: [
      { name: 'Edge Serverless', desc: 'Low-latency serverless and static delivery' },
      { name: 'VPS Full-Stack Node', desc: 'Persistent Node.js and Express runtimes' },
      { name: 'Build & Deploy', desc: 'Configurable build and start commands' },
      { name: 'Rollbacks & Previews', desc: 'Promote previews or restore prior builds' },
    ],
  },
  {
    heading: 'Data & Media',
    items: [
      { name: 'Storage & Databases', desc: 'Prisma Postgres, Blob, Global Config & Redis' },
      { name: 'Environment Vault', desc: 'Encrypted Secret and Config variables' },
      { name: 'Image Optimization', desc: 'Edge image transforms and cache tracking' },
      { name: 'Container Registry', desc: 'OCI repositories for workers and services' },
    ],
  },
  {
    heading: 'Operations & Security',
    items: [
      { name: 'Domains & TLS', desc: 'Production and preview domain routing' },
      { name: 'Deployment Logs', desc: 'Searchable build and runtime log streams' },
      { name: 'Security & WAF', desc: 'Deployment protection and firewall rules' },
      { name: 'Link Application', desc: 'Connect repositories and apps into one workspace' },
    ],
  },
];

export const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    links: [
      'Edge Serverless',
      'VPS Runtime Nodes',
      'Build & Deploy',
      'Instant Rollbacks',
      'Domains & TLS',
    ],
  },
  {
    heading: 'Storage & Media',
    links: [
      'Prisma Postgres',
      'Ficraft Blob',
      'Global Config',
      'Redis Cache',
      'Image Optimization',
      'Container Registry',
    ],
  },
  {
    heading: 'Operations',
    links: [
      'Build Logs',
      'Runtime Logs',
      'Environment Variables',
      'Deployment Protection',
      'Project Settings',
    ],
  },
  {
    heading: 'Workspace',
    links: [
      'Applications',
      'Storage & DB',
      'Usage & Quotas',
      'Previews',
      'Link App Hub',
    ],
  },
];
