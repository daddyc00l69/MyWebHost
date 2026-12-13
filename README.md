# Ficraft

Ficraft is a cloud application deployment and workspace management platform supporting Edge Serverless, Static CDN, and persistent VPS Full-Stack Node runtimes.

## Features

- **Application Deployment & Linking**: Create and register applications with configurable runtime targets (`VPS Full-Stack Node`, `Edge Serverless`, `Static CDN`), framework presets (`Vite`, `Next.js`, `Edge Worker`, `Documentation`), Git repository links, and custom domains.
- **Deployment Lifecycle**: Trigger manual redeployments, promote preview builds to production, perform instant rollbacks to prior deployments, and filter searchable build logs.
- **VPS & Runtime Node Management**: Inspect and configure runtime start commands, compute sizing (`Standard`, `Performance`, `VPS Dedicated`), primary region, and status health checks.
- **Storage & Database Binding**: Provision `Prisma Postgres`, `Ficraft Blob`, `Global Config`, and `Redis` stores, connect or disconnect them per project, and automatically bind environment variable keys (`DATABASE_URL`, `POSTGRES_URL`, `BLOB_READ_WRITE_TOKEN`, `REDIS_URL`, `EDGE_CONFIG`).
- **Environment Variables & Domains**: Manage scoped `Secret` and `Config` variables across `Production`, `Preview`, and `Development` environments, and bind or disconnect custom domains with TLS configuration.
- **Image Optimization & Container Registry**: Track image transformation metrics and manage OCI container repositories per project.
- **Project Configuration & Lifecycle**: Configure build commands, node versions, deployment protection, WAF rules, pause/resume production traffic, or delete projects.
- **Client-Side Persistence**: Workspace projects, storage stores, and activity logs persist in browser `localStorage` with a reset action.

## Tech Stack

- React 19 + TypeScript
- Vite
- Lucide Icons

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the local development server
- `npm run build` — Run TypeScript type-checking and build the production bundle
- `npm run lint` — Run oxlint across the codebase
- `npm run preview` — Preview the production build locally
