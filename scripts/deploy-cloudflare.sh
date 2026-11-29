#!/usr/bin/env bash
# Build and deploy the frontend to Cloudflare Workers (electrahub.store).
# Requires Node >= 22 (wrangler) and production URLs in .env.production.local.
set -euo pipefail
cd "$(dirname "$0")/.."
export NEXT_TELEMETRY_DISABLED=1
npx opennextjs-cloudflare build
npx opennextjs-cloudflare populateCache remote
# Call wrangler directly: `opennextjs-cloudflare deploy` fails on Windows (yarn exec can't find wrangler).
OPEN_NEXT_DEPLOY=true node node_modules/wrangler/bin/wrangler.js deploy
