# 时光告别 · WarmBye

> 基于临终关怀与哀伤陪伴理念的私密数字记忆留存与人文关怀平台（React 19 + Spring Boot 3.3）

## 核心理念与功能模块

| 模块 | 路由 | 功能说明 |
|------|------|----------|
| 首页与温和引导 | `/` | 克制的纸本视觉叙事、功能快捷入口与 24 小时公益心理援助热线 |
| 时光记忆墙 | `/memory`、`/memory/create` | 按年份沉淀的照片与 Live Photo（`.livp` / `.heic` 按需解码压缩）私人影像册 |
| 时光胶囊 | `/capsule`、`/capsule/create`、`/capsule/:id` | 定时封存声音、影像、图片与书信；到期前后端严格防泄密，定时任务自动刷新可开启状态 |
| 家属共忆空间 | `/share`、`/share/create`、`/share/:id` | 基于 12 位私密邀请码的去社交化家庭共忆空间，展示家人真实昵称并支持创建者管理 |
| 心灵关怀（前台去标签化） | `/care` | 面向用户的情绪与身心状态记录（支持 SAS 20 题 / SCL-90 90 题），**前台绝不展示任何得分或心理评估结论**，仅输出温和日常调适指引与 24 小时心理援助热线 |
| 科研评估后台（仅课题组可见） | `/admin/assessments` | **仅限课题组后台研究人员（`role=admin`）访问**，查看原始分、标准分、SCL-90 十因子分与科研评估参考结论，并支持一键导出 UTF-8 CSV 供统计分析 |

## 项目结构

```text
WarmBye/
├── src/                      # React 19 + TypeScript + Vite + Tailwind CSS 前端
│   ├── components/           # 导航栏与 JWT 鉴权私密媒体组件（AuthImage / AuthVideo / AuthAudio）
│   ├── hooks/                # useAuthenticatedMedia 鉴权媒体生命周期 Hook
│   ├── media/                # 按需动态导入的 HEIC / LIVP 解码与压缩处理模块
│   ├── pages/                # 首页、记忆墙、时光胶囊、共忆空间、心灵关怀、科研评估后台等页面
│   ├── store/                # 认证、记忆、胶囊、共忆空间与心理评估数据层
│   └── api.ts                # 统一请求封装、超时控制与鉴权二进制流下载
├── tests/                    # 前端核心契约与安全边界自动化测试
├── backend/                  # Spring Boot 3.3 + Spring Security + MyBatis-Plus + MySQL 8 后端
│   ├── src/main/java/com/timefarewell/
│   │   ├── common/           # 统一响应外壳与 HTTP 状态码全局异常处理
│   │   ├── config/           # JWT 无状态安全配置、静态公共素材配置
│   │   ├── controller/       # 认证、记忆、胶囊、共忆空间、私密媒体与前后台隔离心理评估接口
│   │   ├── dto/              # 严格校验的输入 DTO 与脱敏输出响应对象
│   │   ├── entity/           # 数据库实体（含 MediaAsset、PsychAssessment 等）
│   │   ├── mapper/           # MyBatis-Plus Mapper
│   │   └── service/          # 事务服务层、胶囊定时调度、媒体鉴权与量表计分服务
│   ├── src/main/resources/
│   │   ├── application.yml   # 服务配置
│   │   └── db/               # schema.sql 与增量迁移脚本（migration-v1.1 ~ v1.3.sql）
│   └── src/test/             # JUnit 5 + Mockito 后端安全、权限与计分单元测试
├── PRODUCT.md                # 产品定位与反面参考准则
└── DESIGN.MD                 # 视觉与排版规范
```

## 快速启动

### 1. 数据库与后端（JDK 21 + MySQL 8.0+）

全新环境直接导入初始化脚本：

```powershell
mysql -u root -p < backend/src/main/resources/db/schema.sql
```

若在已有生产数据库上升级，请执行无损增量迁移脚本：

```powershell
mysql -u root -p timefarewell < backend/src/main/resources/db/migration-v1.3.sql
```

设置环境变量并启动后端（默认端口 `8080`）：

```powershell
$env:DB_PASSWORD = "你的 MySQL 密码"
$env:JWT_SECRET = "至少32位随机密钥字符串_例如_warmbye_dev_secret_key_2026_secure"
$env:APP_UPLOAD_DIR = "C:/code/WarmBye/uploads"
$env:APP_ADMIN_PHONES = "13272234156,13900000000"
cd backend
mvn spring-boot:run
```

### 2. 前端开发与构建（Node.js 24+）

```powershell
npm install
# 默认代理到本地 http://localhost:8080，可通过 .env 中 VITE_API_PROXY_TARGET 覆盖
npm run dev
```

执行质量检查、自动化测试与生产打包：

```powershell
npm test
npm run lint
npm run build
```

## 内置测试账号

| 角色 | 手机号 | 密码 | 权限说明 |
|------|--------|------|----------|
| 普通用户 | `13800000000` | `123456` | 可体验记忆墙、胶囊、共忆空间与心灵关怀问卷（不可见任何评估得分与后台） |
| 课题组后台研究员 | `13900000000` | `123456` | 右上角用户菜单可见「科研评估后台」，可查看 SAS / SCL-90 得分结论并导出 CSV |

## 生产部署安全注意事项

- **私密媒体保护**：Nginx **禁止**再将 `/uploads/memory/` 或 `/uploads/capsule/` 直接作为公开静态目录暴露（仅 `/uploads/system/` 可用于首页公共背景视频），所有用户私密照片与音视频均通过带 JWT 鉴权的 `/api/media/*` 读取。
