#!/usr/bin/env bash
# Build and run the ElectraHub Next.js client in Docker.
#
# Run on YOUR machine (Git Bash / WSL / Linux / macOS), from any directory:
#   /path/to/electrahub-client/docker-deploy.sh
#
# Options via env vars (optional):
#   NEXT_PUBLIC_API_URL, NEXT_PUBLIC_API_GRAPHQL_URL, NEXT_PUBLIC_SITE_URL,
#   REACT_APP_API_GRAPHQL_URL, REACT_APP_API_WS, IMAGE_NAME, TAG, PORT, USE_COMPOSE=1
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

IMAGE_NAME="${IMAGE_NAME:-electrahub-client}"
TAG="${TAG:-latest}"
PORT="${PORT:-3000}"
FULL_TAG="${IMAGE_NAME}:${TAG}"

NEXT_PUBLIC_API_URL="${NEXT_PUBLIC_API_URL:-https://electrahub.store/graphql}"
NEXT_PUBLIC_API_GRAPHQL_URL="${NEXT_PUBLIC_API_GRAPHQL_URL:-https://electrahub.store/graphql}"
NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-http://localhost:3000}"
REACT_APP_API_GRAPHQL_URL="${REACT_APP_API_GRAPHQL_URL:-https://electrahub.store/graphql}"
REACT_APP_API_WS="${REACT_APP_API_WS:-wss://electrahub.store/graphql}"

if ! command -v docker >/dev/null 2>&1; then
	echo "Docker CLI not found. Install Docker and ensure 'docker' is on PATH." >&2
	exit 1
fi

if [[ "${USE_COMPOSE:-0}" == "1" ]]; then
	export NEXT_PUBLIC_API_URL NEXT_PUBLIC_API_GRAPHQL_URL NEXT_PUBLIC_SITE_URL
	export REACT_APP_API_GRAPHQL_URL REACT_APP_API_WS
	export DOCKER_WEB_PORT="$PORT"
	docker compose up --build -d
	echo "Compose started. Open http://localhost:${PORT}"
	exit 0
fi

echo "Building ${FULL_TAG} ..."
docker build \
	--build-arg "NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}" \
	--build-arg "NEXT_PUBLIC_API_GRAPHQL_URL=${NEXT_PUBLIC_API_GRAPHQL_URL}" \
	--build-arg "NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}" \
	--build-arg "REACT_APP_API_GRAPHQL_URL=${REACT_APP_API_GRAPHQL_URL}" \
	--build-arg "REACT_APP_API_WS=${REACT_APP_API_WS}" \
	-t "${FULL_TAG}" \
	-f "${ROOT}/Dockerfile" \
	"${ROOT}"

if [[ "${SKIP_RUN:-0}" == "1" ]]; then
	echo "Build done. Run: docker run --rm -p ${PORT}:3000 ${FULL_TAG}"
	exit 0
fi

echo "Starting container on http://localhost:${PORT} ..."
docker run --rm -p "${PORT}:3000" --name electrahub-web "${FULL_TAG}"
