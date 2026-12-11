#!/usr/bin/env bash
# WarmBye 国内云服务器极速单向拉取升级脚本（强制 HTTP/1.1，仅跨海下载 <1MB 前端产物 + Git 增量源码本地打包）
set -euo pipefail

REPO="${WARMBYE_REPO:-ZenMind531/WarmBye}"
FRONTEND_URL="https://github.com/${REPO}/releases/latest/download/warmbye-frontend-dist.tar.gz"
TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP_DIR="/opt/WarmBye/backups/${TIMESTAMP}"

echo "==> [1/6] 备份当前线上前端与后端 JAR 到 ${BACKUP_DIR}"
mkdir -p "${BACKUP_DIR}"
[ -d /opt/WarmBye/dist ] && cp -a /opt/WarmBye/dist "${BACKUP_DIR}/dist.bak"
[ -f /opt/WarmBye/backend/app.jar ] && cp -a /opt/WarmBye/backend/app.jar "${BACKUP_DIR}/app.jar.bak"

echo "==> [2/6] 通过 HTTP/1.1 同步 GitHub 最新源码到 /opt/WarmBye"
cd /opt/WarmBye
git config http.version HTTP/1.1
for i in 1 2 3 4 5; do
  if git fetch origin main && git reset --hard origin/main; then
    break
  fi
  echo "    第 ${i} 次 git 拉取重试中..."
  sleep 4
done
echo "    当前源码版本: $(git log -1 --format='%h %s')"

echo "==> [3/6] 从 GitHub Release 下载轻量前端构建包 (~900KB, HTTP/1.1)"
rm -f /tmp/warmbye-frontend-dist.tar.gz
for i in 1 2 3 4 5; do
  if curl --http1.1 -fL -C - --connect-timeout 20 --max-time 180 "${FRONTEND_URL}" -o /tmp/warmbye-frontend-dist.tar.gz; then
    break
  fi
  echo "    第 ${i} 次前端包下载重试中..."
  sleep 4
done
mkdir -p /opt/WarmBye/dist
rm -rf /opt/WarmBye/dist/*
tar -xzf /tmp/warmbye-frontend-dist.tar.gz -C /opt/WarmBye/dist
rm -f /tmp/warmbye-frontend-dist.tar.gz

echo "==> [4/6] 执行 MySQL 无损增量迁移 (migration-v1.3.sql)"
mysql timefarewell < /opt/WarmBye/backend/src/main/resources/db/migration-v1.3.sql

echo "==> [5/6] 编译最新后端 JAR 并重启 warmbye 服务"
cd /opt/WarmBye/backend
mvn -DskipTests package -B
cp -f target/timefarewell-api-1.0.0-SNAPSHOT.jar /opt/WarmBye/backend/app.jar
systemctl restart warmbye

echo "==> [6/6] 等待后端健康检查通过 (/api/health)"
for i in $(seq 1 25); do
  if curl -fsS http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
    echo "✅ WarmBye 新版本前后端与数据库已全部上线成功！"
    exit 0
  fi
  echo "    后端正在启动 (${i}/25)..."
  sleep 3
done

echo "❌ 后端在 75 秒内未通过健康检查，请执行 journalctl -u warmbye -n 80 查看日志。"
exit 1
