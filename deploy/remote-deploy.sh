#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP="$(date +%Y%m%d-%H%M%S)"
STAGING_DIR="/tmp/warmbye-staging-${TIMESTAMP}"
BACKUP_DIR="/opt/WarmBye/backups/${TIMESTAMP}"

echo "==> [1/6] 解压发布包到 ${STAGING_DIR}"
mkdir -p "${STAGING_DIR}" "${BACKUP_DIR}"
tar -xzf /tmp/warmbye-release.tar.gz -C "${STAGING_DIR}"
rm -f /tmp/warmbye-release.tar.gz

JAR_SRC="$(find "${STAGING_DIR}/backend" -name '*.jar' | head -n 1)"
SQL_SRC="$(find "${STAGING_DIR}/backend" -name 'migration-v1.3.sql' | head -n 1)"

echo "==> [2/6] 备份当前线上前端与后端文件到 ${BACKUP_DIR}"
if [ -d "${SERVER_FRONTEND_DIR}" ]; then
  cp -a "${SERVER_FRONTEND_DIR}" "${BACKUP_DIR}/frontend-backup"
fi
if [ -f "${SERVER_BACKEND_JAR}" ]; then
  cp -a "${SERVER_BACKEND_JAR}" "${BACKUP_DIR}/backend.jar.bak"
fi

echo "==> [3/6] 执行数据库无损增量迁移 migration-v1.3.sql"
if [ -f "${SQL_SRC}" ]; then
  if [ -n "${DB_PASSWORD:-}" ]; then
    MYSQL_PWD="${DB_PASSWORD}" mysql -u "${DB_USER:-root}" "${DB_NAME:-timefarewell}" < "${SQL_SRC}"
    echo "    数据库增量迁移完成（密码认证）。"
  elif mysql -e "USE ${DB_NAME:-timefarewell};" >/dev/null 2>&1; then
    mysql "${DB_NAME:-timefarewell}" < "${SQL_SRC}"
    echo "    数据库增量迁移完成（root 本机免密认证）。"
  else
    echo "    ❌ 无法免密连接 MySQL 且未配置 DB_PASSWORD Secret，请配置 DB_PASSWORD 后重试。"
    exit 1
  fi
fi

echo "==> [4/6] 更新前端静态资源 -> ${SERVER_FRONTEND_DIR}"
mkdir -p "${SERVER_FRONTEND_DIR}"
rm -rf "${SERVER_FRONTEND_DIR:?}"/*
cp -a "${STAGING_DIR}/dist/." "${SERVER_FRONTEND_DIR}/"

echo "==> [5/6] 更新后端 JAR -> ${SERVER_BACKEND_JAR} 并重启服务 ${SERVER_SERVICE_NAME}"
mkdir -p "$(dirname "${SERVER_BACKEND_JAR}")"
cp -f "${JAR_SRC}" "${SERVER_BACKEND_JAR}"
systemctl restart "${SERVER_SERVICE_NAME}"

if grep -rnE "alias.*/uploads" /etc/nginx/sites-available/warmbye 2>/dev/null | grep -v "#"; then
  echo "    ⚠️ 提醒：检测到 Nginx 存在直接公开 /uploads 的 alias 规则，建议仅保留 /uploads/system/ 或转发给后端。"
fi

echo "==> [6/6] 执行后端健康检查 (/api/health，最长等待 75 秒)"
for i in $(seq 1 25); do
  if curl -fsS http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
    echo "✅ WarmBye 新版本上线成功并已通过健康检查！"
    rm -rf "${STAGING_DIR}"
    exit 0
  fi
  sleep 3
done

echo "❌ 后端在 75 秒内未通过健康检查，请查看 journalctl -u ${SERVER_SERVICE_NAME} -n 100 或从 ${BACKUP_DIR} 回滚。"
rm -rf "${STAGING_DIR}"
exit 1
