# Docker deployment (ElectraHub **frontend**)

> **This repository (`electrahub-client`) is the Next.js web app (frontend), not your API.**  
> Docker files here build **only** the browser client. If you need to deploy the **backend**, open your backend project (e.g. Nest/Node API) and add a `Dockerfile` there — do not confuse the two repos.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/Mac) or Docker Engine (Linux)
- This repo cloned on your machine (e.g. `C:\Users\you\ElectraHub-client\electrahub-client`)

## What was configured

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build: `yarn install` → `yarn build` (standalone) → slim runtime with `node server.js` |
| `docker-compose.yml` | Optional one-command build + run with env-based API URLs |
| `docker-deploy.cmd` | Windows: runs `docker-deploy.ps1` with `ExecutionPolicy Bypass` |
| `docker-local.cmd` | Windows: **pure CMD** — `docker build` / `docker run` (no PowerShell scripts) |
| `next.config.js` | `output: 'standalone'` for smaller production images |
| `.dockerignore` | Keeps `node_modules`, `.next`, env files out of the build context |

`NEXT_PUBLIC_*` and `REACT_APP_*` values are **baked in at `docker build`**. If you change API URLs, **rebuild** the image.

---

## Local terminal (Windows, no `scripts` folder)

From **Command Prompt** or **PowerShell** on your PC:

```bat
cd C:\path\to\electrahub-client
docker-local.cmd
```

- `docker-local.cmd compose` — `docker compose up --build -d`
- `docker-local.cmd buildonly` — build image only  
  Edit API URLs inside `docker-local.cmd` if needed.

Or use `docker-deploy.cmd` (wraps `docker-deploy.ps1` with execution-policy bypass).

**Linux/macOS/Git Bash:** use `./docker-deploy.sh` from the same folder (see below).

---

## Option A — PowerShell (Windows, your own terminal)

Open **PowerShell** (not necessarily Cursor):

```powershell
cd C:\path\to\electrahub-client
.\docker-deploy.ps1
```

From **any** folder:

```powershell
& "C:\path\to\electrahub-client\docker-deploy.ps1"
```

Custom API (production example):

```powershell
.\docker-deploy.ps1 `
  -NextPublicApiUrl "https://api.yoursite.com" `
  -NextPublicGraphqlUrl "https://api.yoursite.com/graphql" `
  -NextPublicSiteUrl "https://www.yoursite.com" `
  -ReactGraphqlUrl "https://api.yoursite.com/graphql" `
  -ReactWsUrl "wss://api.yoursite.com/graphql"
```

- **Docker Compose** instead of `docker build` + `docker run`:

  ```powershell
  .\docker-deploy.ps1 -UseCompose
  ```

- **Build only**:

  ```powershell
  .\docker-deploy.ps1 -SkipRun
  ```

---

## Option B — Bash (Git Bash / WSL / Linux / macOS)

```bash
chmod +x docker-deploy.sh
./docker-deploy.sh
```

Compose:

```bash
USE_COMPOSE=1 ./docker-deploy.sh
```

Build only:

```bash
SKIP_RUN=1 ./docker-deploy.sh
```

Override URLs:

```bash
export NEXT_PUBLIC_API_URL="https://api.example.com"
export NEXT_PUBLIC_SITE_URL="https://www.example.com"
./docker-deploy.sh
```

---

## Option C — Manual commands

```bash
cd /path/to/electrahub-client

docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://electrahub.store/graphql \
  --build-arg NEXT_PUBLIC_API_GRAPHQL_URL=https://electrahub.store/graphql \
  --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 \
  --build-arg REACT_APP_API_GRAPHQL_URL=https://electrahub.store/graphql \
  --build-arg REACT_APP_API_WS=wss://electrahub.store/graphql \
  -t electrahub-client:latest .

docker run --rm -p 3000:3000 electrahub-client:latest
```

Then open **http://localhost:3000**.

---

## Copying the script outside the repo

You can copy `docker-deploy.ps1` (or `.sh`) to your Desktop and edit the line:

```powershell
[string]$ProjectRoot = $PSScriptRoot
```

to:

```powershell
[string]$ProjectRoot = "C:\full\path\to\electrahub-client"
```

Then run it from anywhere without `cd` into the project.

---

## Linux / Docker networking note

Defaults match **`https://electrahub.store/graphql`** / **`wss://electrahub.store/graphql`** (see `.env.local` / `.env.development`). Override with `--build-arg` or env vars when you change API host.
