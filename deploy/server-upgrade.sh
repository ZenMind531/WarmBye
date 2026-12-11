#!/usr/bin/env bash
# WarmBye 服务器端单向拉取升级脚本（无需对公网开放 22 端口，由服务器主动从 GitHub Release 拉取已验证构建包）
set -euo pipefail

REPO="${WARMBYE_REPO:-ZenMind531/WarmBye}"
RELEASE_URL="https://github.com/${REPO}/releases/latest/download/warmbye-release.tar.gz"

export SERVER_FRONTEND_DIR="${SERVER_FRONTEND_DIR:-/opt/WarmBye/dist}"
export SERVER_BACKEND_JAR="${SERVER_BACKEND_JAR:-/opt/WarmBye/backend/app.jar}"
export SERVER_SERVICE_NAME="${SERVER_SERVICE_NAME:-warmbye}"
export DB_NAME="${DB_NAME:-timefarewell}"
export DB_USER="${DB_USER:-root}"

echo "==> 从 GitHub Release 拉取最新构建产物: ${RELEASE_URL}"
rm -f /tmp/warmbye-release.tar.gz

for attempt in 1 2 3; do
  if curl -fL --connect-timeout 20 --max-time 300 "${RELEASE_URL}" -o /tmp/warmbye-release.tar.gz; then
    break
  fi
  echo "    第 ${attempt} 次下载失败，5 秒后重试..."
  sleep 5
done

if [ ! -s /tmp/warmbye-release.tar.gz ]; then
  echo "❌ 下载 warmbye-release.tar.gz 失败，请检查服务器访问 GitHub 网络状况。"
  exit 1
fi

WORK_TMP="$(mktemp -d /tmp/warmbye-pull-XXXXXX)"
tar -xzf /tmp/warmbye-release.tar.gz -C "${WORK_TMP}" remote-deploy.sh
bash "${WORK_TMP}/remote-deploy.sh"
rm -rf "${WORK_TMP}"
