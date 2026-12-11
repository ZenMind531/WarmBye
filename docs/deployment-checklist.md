# WarmBye 通过 GitHub 自动上线配置与核对清单

仓库已内置完整的 GitHub Actions CI/CD 工作流（[`.github/workflows/ci-deploy.yml`](../.github/workflows/ci-deploy.yml) 与 [`deploy/remote-deploy.sh`](../deploy/remote-deploy.sh)）。每次向 `main` 分支推送代码时，GitHub 会自动完成**前端测试+Lint+打包**、**后端 JUnit 单元测试+JAR 打包**，并通过 SSH 自动备份、执行增量 SQL 迁移并发布到云服务器。

---

## 一、 在 GitHub 仓库配置的 Secrets（仅需首次配置一次）

打开 GitHub 仓库页面 `https://github.com/ZenMind531/WarmBye` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**，添加以下配置：

| Secret 名称 | 是否必填 | 示例值 / 说明 |
|-------------|----------|---------------|
| `SERVER_HOST` | **必填** | `47.100.82.36`（云服务器公网 IP） |
| `SERVER_SSH_KEY` | **必填** | 服务器登录用的 **SSH 私钥全文**（对应服务器 `~/.ssh/authorized_keys` 中的公钥） |
| `DB_PASSWORD` | **必填** | 服务器 MySQL `root`（或对应数据库用户）密码，用于自动执行 `migration-v1.3.sql` |
| `SERVER_USER` | 可选 | 默认 `root` |
| `SERVER_PORT` | 可选 | 默认 `22` |
| `DB_USER` | 可选 | 默认 `root` |
| `DB_NAME` | 可选 | 默认 `timefarewell` |
| `SERVER_FRONTEND_DIR` | **请核对** | 服务器 Nginx 指向的前端静态目录（默认 `/opt/WarmBye/dist`，若你服务器上为 `/var/www/warmbye` 等路径请填实际路径） |
| `SERVER_BACKEND_JAR` | **请核对** | 服务器后端运行 JAR 路径（默认 `/opt/WarmBye/timefarewell-api.jar`） |
| `SERVER_SERVICE_NAME` | **请核对** | 服务器 systemd 服务名（默认 `warmbye`，对应 `systemctl restart warmbye`） |

---

## 二、 服务器 Nginx 安全调整（首次升级 v1.1 必做一次）

为防止未登录用户直接猜测 URL 访问私密记忆照片或胶囊音视频，登录 `47.100.82.36` 检查 Nginx 配置：

1. **删除或注释** 原先直接公开整个 `/uploads/` 目录的 `location /uploads/` 静态目录规则；
2. **仅保留/改为** 转发 `/uploads/system/`（首页公共背景视频）与 `/api/` 到后端 `http://127.0.0.1:8080`：

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    client_max_body_size 100m;
}

location /uploads/system/ {
    proxy_pass http://127.0.0.1:8080/uploads/system/;
}
```

然后执行 `nginx -t && systemctl reload nginx`。

---

## 三、 本地推送代码触发 GitHub 上线

> 注：你本机 Git 配置了代理 `http://127.0.0.1:7890`。推送前请先启动代理软件（如 Clash / Mihomo），或在无代理直连网络下临时取消代理后再推送。

```powershell
cd C:\code\WarmBye
git add -A
git commit -m "feat: complete security hardening, care assessment separation, and narrative nursing features"
git push origin main
```

推送后打开 `https://github.com/ZenMind531/WarmBye/actions` 即可实时查看构建与自动上线进度（也可在 Actions 页面点击 **Run workflow** 手动触发重发）。

---

## 四、 上线后 1 分钟冒烟验收步骤

1. 访问 `http://47.100.82.36/api/health` 返回 `code: 200`；
2. 使用普通测试账号 `13800000000` / `123456` 登录：
   - 验证记忆墙历史照片与新上传照片（含 HEIC/Live Photo）正常显示；
   - 验证共忆空间可输入 **12 位邀请码**，留言展示真实昵称，非创建者无删除空间按钮；
   - 验证未开启时光胶囊在列表页和网络响应中均不暴露正文；
   - 进入顶部 **「心灵关怀」**（`/care`）提交一份问卷，确认界面**只展示温和调适指引与 24 小时援助热线，无任何分数或评估结论**，且访问 `/admin/assessments` 会被自动拦截跳转。
3. 使用课题组研究员账号 `13900000000` / `123456`（或负责人手机号 `13272234156`）登录：
   - 点击右上角用户菜单 → **「科研评估后台」**，确认可查看刚才提交的 SAS / SCL-90 分数、因子明细与科研评估参考结论，并可正常下载 `.csv` 数据表。
