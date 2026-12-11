# 时光告别后端（Spring Boot 3.3）

## 启动与数据库迁移

1. **全新安装**：使用 MySQL 8.0+ 导入 `src/main/resources/db/schema.sql`：

   ```powershell
   mysql -u root -p < src/main/resources/db/schema.sql
   ```

2. **已有服务器增量升级**：请先备份数据库，再导入 `migration-v1.3.sql`（补充 `user.role`、`media_asset` 与 `psych_assessment` 表）：

   ```powershell
   mysql -u root -p timefarewell < src/main/resources/db/migration-v1.3.sql
   ```

3. **配置环境变量并启动**：

   ```powershell
   $env:DB_PASSWORD = "你的 MySQL root 密码"
   $env:JWT_SECRET = "至少 32 位的随机字符串"
   $env:APP_UPLOAD_DIR = "/opt/WarmBye/uploads"
   $env:APP_ADMIN_PHONES = "13272234156,13900000000"
   mvn spring-boot:run
   ```

4. **运行后端单元测试**：

   ```powershell
   mvn test
   ```

## 内置测试账号

- 普通体验账号：`13800000000` / `123456`（`role=user`）
- 课题组后台管理员：`13900000000` / `123456`（`role=admin`，或将手机号加入 `APP_ADMIN_PHONES`）

## 核心接口与安全边界

- `POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me`
- `/api/deceased`：共忆空间管理（事务创建与级联清理、12 位邀请码加入 `/api/deceased/join`）
- `/api/memories`：记忆墙内容查询、创建、修改、删除
- `/api/capsules`：时光胶囊管理；**未开启前绝不返回 `message` 与 `mediaUrl`**，并由 `@Scheduled` 定时刷新到期状态
- `/api/comments`：共忆空间留言管理（返回家人真实昵称 `authorName`）
- `POST /api/file/upload` & `GET /api/media/{id}` & `GET /api/media/legacy`：文件魔数签名校验上传与带权限校验的私密媒体流读取（请确保生产 Nginx 关闭 `/uploads/memory` 与 `/uploads/capsule` 的直接公开静态映射）
- `POST /api/assessments`：普通用户提交 SAS / SCL-90 问卷（**响应严格脱敏，仅返回温和调适指引与 24 小时心理援助热线，不含任何分数或结论**）
- `GET /api/admin/assessments` & `GET /api/admin/assessments/export`：**仅限课题组后台管理员（HTTP 403 拦截非管理员）**查询量表得分、因子分、评估参考结论并导出 UTF-8 BOM CSV
