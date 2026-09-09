# WarmBye 安全与可靠性改进实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在不破坏服务器已有数据的前提下，修复胶囊提前泄露、邀请码不一致和媒体公开访问问题，并建立可靠的输入、事务、错误与持续集成边界。

**Architecture:** 后端以 DTO、服务事务和专用响应类型建立可信边界；上传文件由媒体元数据表关联到业务资源，并通过 JWT 鉴权端点读取。前端只消费这些受控接口，以动态模块和对象 URL 管理重型格式处理与私密媒体展示。

**Tech Stack:** React 19、TypeScript 6、Vite 8、Vitest、Spring Boot 3.3、Spring Security、MyBatis-Plus、MySQL 8、JUnit 5、Mockito、GitHub Actions。

**Spec:** `docs/superpowers/specs/2026-09-09-security-reliability-design.md`

## Global Constraints

- Java 版本保持 21，Node 版本使用 24。
- 生产接口继续使用同源 `/api`，不引入新的外部存储服务。
- 数据库迁移只能增加结构或安全更新数据，不删除现有用户数据和已有业务列。
- 旧 `/uploads/...` 引用必须在迁移期间继续供有权限用户读取。
- 所有行为修改遵循测试先行：先看到测试因缺少目标行为而失败，再写最小实现。
- 不提交 `dist/`、`node_modules/` 或新的部署压缩包。

---

### Task 1: 建立明确的后端错误响应

**Files:**
- Modify: `backend/src/main/java/com/timefarewell/common/BizException.java`
- Modify: `backend/src/main/java/com/timefarewell/common/GlobalExceptionHandler.java`
- Modify: `backend/src/main/java/com/timefarewell/config/SecurityConfig.java`
- Create: `backend/src/test/java/com/timefarewell/common/GlobalExceptionHandlerTest.java`

**Interfaces:**
- Produces: `BizException(HttpStatus status, int code, String message)`、`badRequest`、`forbidden`、`notFound`、`conflict` 工厂方法。
- Produces: 所有异常响应的 HTTP 状态与 `ApiResponse.code` 一致。

- [ ] **Step 1: 写失败测试**

```java
@Test
void forbiddenUsesHttp403() {
    ResponseEntity<ApiResponse<Void>> response = handler.handleBizException(
        BizException.forbidden("无权访问"));
    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    assertThat(response.getBody().getCode()).isEqualTo(403);
}
```

同时覆盖 400、404、409，验证未知异常仍为 500 且不返回异常细节。

- [ ] **Step 2: 运行测试并确认失败**

Run: `cd backend && mvn -Dtest=GlobalExceptionHandlerTest test`

Expected: 编译失败，因为 `BizException.forbidden` 和返回 `ResponseEntity` 的处理器尚不存在。

- [ ] **Step 3: 实现最小错误类型和处理器映射**

`BizException` 保存 `HttpStatus status`；工厂方法分别构造 400、403、404、409。`GlobalExceptionHandler` 返回 `ResponseEntity<ApiResponse<Void>>`。JWT 过滤器继续直接写 401，但响应外壳补齐 `data:null`。

- [ ] **Step 4: 替换受影响 Controller 中笼统的业务异常**

不存在使用 `notFound`，无权访问使用 `forbidden`，状态不允许使用 `conflict`，输入错误使用 `badRequest`。

- [ ] **Step 5: 运行测试**

Run: `cd backend && mvn -Dtest=GlobalExceptionHandlerTest test`

Expected: PASS，4 组业务状态和 500 兜底全部通过。

- [ ] **Step 6: 提交**

```bash
git add backend/src/main/java/com/timefarewell/common backend/src/main/java/com/timefarewell/config/SecurityConfig.java backend/src/test/java/com/timefarewell/common
git commit -m "fix: return meaningful api error statuses"
```

---

### Task 2: 封闭时光胶囊内容披露边界

**Files:**
- Create: `backend/src/main/java/com/timefarewell/dto/CapsuleCreateRequest.java`
- Create: `backend/src/main/java/com/timefarewell/dto/CapsuleUpdateRequest.java`
- Create: `backend/src/main/java/com/timefarewell/dto/CapsuleResponse.java`
- Create: `backend/src/main/java/com/timefarewell/service/TimeCapsuleService.java`
- Create: `backend/src/main/java/com/timefarewell/service/impl/TimeCapsuleServiceImpl.java`
- Modify: `backend/src/main/java/com/timefarewell/controller/TimeCapsuleController.java`
- Create: `backend/src/test/java/com/timefarewell/service/TimeCapsuleServiceTest.java`

**Interfaces:**
- Produces: `List<CapsuleResponse> list(long userId)`、`CapsuleResponse detail(long userId, long id)`、`CapsuleResponse open(long userId, long id)`。
- `CapsuleResponse.message` 与 `mediaUrl` 使用 `@JsonInclude(NON_NULL)`，只有 `open` 成功后赋值。

- [ ] **Step 1: 写未到期胶囊失败测试**

```java
@Test
void sealedCapsuleDoesNotExposeProtectedFields() {
    TimeCapsule capsule = capsule(LocalDateTime.now().plusDays(1), "不要提前看", "media-1");
    when(mapper.selectById(7L)).thenReturn(capsule);
    CapsuleResponse response = service.detail(3L, 7L);
    assertThat(response.message()).isNull();
    assertThat(response.mediaUrl()).isNull();
}
```

- [ ] **Step 2: 写提前开启失败测试**

断言 `service.open(3L, 7L)` 抛出 HTTP 409 的 `BizException`，且 mapper 没有更新。

- [ ] **Step 3: 运行并确认失败**

Run: `cd backend && mvn -Dtest=TimeCapsuleServiceTest test`

Expected: 编译失败，因为服务和响应类型不存在。

- [ ] **Step 4: 实现 DTO、服务和精简 Controller**

创建请求 DTO，限制标题 1–128、类型为 `voice|video|image`、正文长度以及未来开启时间。服务执行 owner 检查、状态刷新和披露规则；Controller 只做 `@Valid` 输入与调用。

- [ ] **Step 5: 增加到期与越权测试并运行**

到期打开返回正文和媒体，其他用户访问返回 403。Run: `cd backend && mvn -Dtest=TimeCapsuleServiceTest test`，Expected: PASS。

- [ ] **Step 6: 提交**

```bash
git add backend/src/main/java/com/timefarewell/{controller,dto,service} backend/src/test/java/com/timefarewell/service/TimeCapsuleServiceTest.java
git commit -m "fix: protect sealed capsule contents"
```

---

### Task 3: 统一邀请码并保证空间事务一致性

**Files:**
- Create: `backend/src/main/java/com/timefarewell/dto/DeceasedCreateRequest.java`
- Create: `backend/src/main/java/com/timefarewell/dto/DeceasedUpdateRequest.java`
- Create: `backend/src/main/java/com/timefarewell/dto/JoinSpaceRequest.java`
- Create: `backend/src/main/java/com/timefarewell/service/DeceasedService.java`
- Create: `backend/src/main/java/com/timefarewell/service/impl/DeceasedServiceImpl.java`
- Modify: `backend/src/main/java/com/timefarewell/controller/DeceasedController.java`
- Create: `backend/src/test/java/com/timefarewell/service/DeceasedServiceTest.java`

**Interfaces:**
- Produces: `String normalizeInviteCode(String value)`，只接受字符集 `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` 中的 12 位字符。
- Produces: `@Transactional Deceased create(long userId, DeceasedCreateRequest request)` 与 `delete(long userId, long id)`。

- [ ] **Step 1: 写邀请码失败测试**

测试 8 位邀请码被拒绝、12 位小写输入转大写后可加入、重复加入不会新增成员。

- [ ] **Step 2: 写事务失败测试**

让 `familyMemberMapper.insert` 抛出异常，验证服务方法标记为事务入口；使用 Spring 事务集成测试或通过反射断言实现类方法存在 `@Transactional`，并在后续数据库测试中验证回滚。

- [ ] **Step 3: 运行并确认失败**

Run: `cd backend && mvn -Dtest=DeceasedServiceTest test`

Expected: 编译失败，因为新的 DTO 和服务不存在。

- [ ] **Step 4: 实现服务、DTO 和 Controller**

移动邀请码生成、权限检查、创建、加入、成员管理和删除到服务。删除空间时先删除目标为该空间的留言，再清理记忆相关数据、成员和空间；每一步使用明确的查询条件。

- [ ] **Step 5: 修复前端邀请码契约**

将 `src/pages/Share.tsx` 的说明、示例、`maxLength` 和提交前校验统一为 12 位；`src/store/shareStore.ts` 将邀请码放在 JSON 请求体中调用 `/deceased/join`。

- [ ] **Step 6: 运行后端测试和前端构建**

Run: `cd backend && mvn -Dtest=DeceasedServiceTest test`；Run: `npm run build`。Expected: 全部通过。

- [ ] **Step 7: 提交**

```bash
git add backend/src/main/java/com/timefarewell backend/src/test/java/com/timefarewell/service/DeceasedServiceTest.java src/pages/Share.tsx src/store/shareStore.ts
git commit -m "fix: align invitations and space transactions"
```

---

### Task 4: 建立鉴权媒体存储与读取接口

**Files:**
- Create: `backend/src/main/java/com/timefarewell/entity/MediaAsset.java`
- Create: `backend/src/main/java/com/timefarewell/mapper/MediaAssetMapper.java`
- Create: `backend/src/main/java/com/timefarewell/dto/MediaUploadResponse.java`
- Create: `backend/src/main/java/com/timefarewell/controller/MediaController.java`
- Create: `backend/src/main/java/com/timefarewell/service/MediaService.java`
- Create: `backend/src/main/java/com/timefarewell/service/impl/MediaServiceImpl.java`
- Modify: `backend/src/main/java/com/timefarewell/controller/FileController.java`
- Modify: `backend/src/main/java/com/timefarewell/service/FileService.java`
- Modify: `backend/src/main/java/com/timefarewell/service/impl/FileServiceImpl.java`
- Modify: `backend/src/main/java/com/timefarewell/config/WebConfig.java`
- Modify: `backend/src/main/resources/db/schema.sql`
- Create: `backend/src/main/resources/db/migration-v1.3.sql`
- Create: `backend/src/test/java/com/timefarewell/service/MediaServiceTest.java`

**Interfaces:**
- Produces: `MediaUploadResponse { id, contentType, originalName, size }`。
- Produces: `MediaDownload load(long userId, long mediaId)`，其中路径始终位于上传根目录内。
- 上传请求增加必填 `purpose=memory|capsule` 与可选关联资源 id；资源绑定完成前只有上传者可读。

- [ ] **Step 1: 写路径逃逸和越权失败测试**

构造 `../secret` 相对路径，断言 400；构造其他用户的媒体记录，断言 403；授权用户读取时断言返回正确 `Resource` 和内容类型。

- [ ] **Step 2: 运行并确认失败**

Run: `cd backend && mvn -Dtest=MediaServiceTest test`

Expected: 编译失败，因为媒体类型尚不存在。

- [ ] **Step 3: 添加数据库结构**

`media_asset` 包含 `id, owner_id, purpose, resource_id, relative_path, content_type, original_name, size_bytes, created_at, deleted`，并为 `(purpose, resource_id)` 和 `owner_id` 建索引。迁移只执行 `CREATE TABLE IF NOT EXISTS`。

- [ ] **Step 4: 实现安全上传与读取**

上传时验证真实文件签名、标准化目标路径、写入媒体记录并返回 id。读取时先验证业务资源权限，再验证 `resolved.startsWith(uploadRoot)`。删除 `WebConfig` 中的静态资源映射。

- [ ] **Step 5: 实现旧 URL 兼容**

新增受鉴权的兼容路径参数解析，仅接受 `/uploads/memory/<安全文件名>` 或 `/uploads/capsule/<安全文件名>`；访问权限必须由引用该路径的记忆或胶囊记录证明。

- [ ] **Step 6: 运行测试**

Run: `cd backend && mvn -Dtest=MediaServiceTest test`

Expected: PASS，路径逃逸、匿名访问、越权访问和授权读取均符合设计。

- [ ] **Step 7: 提交**

```bash
git add backend/src/main/java/com/timefarewell backend/src/main/resources/db
git commit -m "feat: serve private media through authorization"
```

---

### Task 5: 前端适配私密媒体与胶囊响应

**Files:**
- Modify: `src/api.ts`
- Create: `src/hooks/useAuthenticatedMedia.ts`
- Modify: `src/store/memoryStore.ts`
- Modify: `src/store/capsuleStore.ts`
- Modify: `src/pages/MemoryWall.tsx`
- Modify: `src/pages/CapsuleCreate.tsx`
- Modify: `src/pages/CapsuleDetail.tsx`
- Modify: `src/components/DomeGallery.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `src/store/capsuleStore.test.ts`
- Create: `src/api.test.ts`
- Create: `vitest.config.ts`

**Interfaces:**
- Produces: `requestBlob(path, init): Promise<Blob>`，复用令牌、超时和 401 事件规则。
- Produces: `useAuthenticatedMedia(ref?: string): { url, loading, error, retry }`，负责释放对象 URL。

- [ ] **Step 1: 安装测试依赖并写失败测试**

Run: `npm install --save-dev vitest jsdom @testing-library/react`。增加 `test: "vitest run"`。测试 sealed API 数据映射后 `message`、`mediaUrl` 为空；测试 `requestBlob` 只有 HTTP 401 才触发未登录事件。

- [ ] **Step 2: 运行并确认失败**

Run: `npm test`

Expected: sealed 映射仍依赖完整字段，且 `requestBlob` 不存在。

- [ ] **Step 3: 实现 blob 请求与 Hook**

复用 `buildHeaders` 和超时逻辑；Hook 每次引用变化时取消旧请求并释放旧对象 URL，组件卸载时执行同样清理。

- [ ] **Step 4: 更新页面和 Store**

上传保存媒体 id；图片、音视频通过 Hook 读取。胶囊详情在 sealed/ready 状态不依赖正文，用户点击后调用 open，再读取返回的受保护媒体引用。

- [ ] **Step 5: 运行测试、lint 和构建**

Run: `npm test && npm run lint && npm run build`

Expected: 全部通过且浏览器对象 URL 测试确认创建与释放次数一致。

- [ ] **Step 6: 提交**

```bash
git add src package.json package-lock.json vitest.config.ts
git commit -m "feat: load private media with authentication"
```

---

### Task 6: 收紧输入 DTO、注册竞争和数据清理

**Files:**
- Create: `backend/src/main/java/com/timefarewell/dto/MemoryCreateRequest.java`
- Create: `backend/src/main/java/com/timefarewell/dto/MemoryUpdateRequest.java`
- Create: `backend/src/main/java/com/timefarewell/dto/CommentCreateRequest.java`
- Modify: `backend/src/main/java/com/timefarewell/controller/MemoryController.java`
- Modify: `backend/src/main/java/com/timefarewell/controller/CommentController.java`
- Modify: `backend/src/main/java/com/timefarewell/controller/AuthController.java`
- Create: `backend/src/test/java/com/timefarewell/controller/InputValidationTest.java`
- Create: `backend/src/test/java/com/timefarewell/controller/AuthControllerTest.java`

**Interfaces:**
- 请求 DTO 不暴露 `id/userId/creatorId/status/deleted/createdAt/updatedAt`。
- 重复手机号无论来自预检查还是数据库唯一索引都返回 HTTP 409。

- [ ] **Step 1: 写失败测试**

使用 MockMvc 提交超长标题、无效类型、空留言以及带伪造 `userId/deleted` 字段的请求；断言 400 或字段被忽略。模拟 `DuplicateKeyException`，断言注册返回 409。

- [ ] **Step 2: 运行并确认失败**

Run: `cd backend && mvn -Dtest=InputValidationTest,AuthControllerTest test`

Expected: 当前 Entity 绑定接受服务端字段，重复竞争落入 500。

- [ ] **Step 3: 实现 DTO 映射与冲突处理**

Controller 使用 `@Valid` DTO；由服务端逐字段复制到实体。注册捕获 `DuplicateKeyException` 并抛出 `BizException.conflict("该手机号已注册")`。

- [ ] **Step 4: 运行后端全部测试**

Run: `cd backend && mvn test`

Expected: PASS，且没有未处理异常堆栈进入测试响应。

- [ ] **Step 5: 提交**

```bash
git add backend/src/main/java/com/timefarewell backend/src/test/java/com/timefarewell
git commit -m "fix: validate mutation boundaries"
```

---

### Task 7: 优化前端包体和环境配置

**Files:**
- Modify: `src/pages/MemoryCreate.tsx`
- Modify: `vite.config.ts`
- Create: `.env.example`
- Delete: `warmbye-dist.zip`

**Interfaces:**
- `VITE_API_PROXY_TARGET` 默认 `http://localhost:8080`。
- `jszip` 只在 `.livp` 分支导入，`heic-to` 只在 HEIC/HEIF 分支导入。

- [ ] **Step 1: 记录当前构建基线**

Run: `npm run build`

Expected: `MemoryCreate` chunk 约 3.1 MB，Vite 报告超过 500 kB。

- [ ] **Step 2: 写动态导入行为测试**

在可独立测试的 `src/media/fileProcessing.ts` 导出格式分派函数，通过 `vi.mock` 断言普通 JPEG 不加载 HEIC/ZIP 适配器，HEIC 和 LIVP 各自只加载所需适配器。

- [ ] **Step 3: 运行并确认失败**

Run: `npm test -- src/media/fileProcessing.test.ts`

Expected: 模块尚不存在。

- [ ] **Step 4: 提取处理模块并使用动态导入**

将 `await import('jszip')` 放入 LIVP 路径，将 `await import('heic-to')` 放入 HEIC 转换路径；页面只静态导入轻量分派模块。

- [ ] **Step 5: 配置代理并删除压缩包**

Vite 使用 `loadEnv(mode, process.cwd(), '')` 读取目标；`.env.example` 写入 `VITE_API_PROXY_TARGET=http://localhost:8080`。从 Git 删除 `warmbye-dist.zip`。

- [ ] **Step 6: 验证包体与质量**

Run: `npm test && npm run lint && npm run build`

Expected: 全部通过；`MemoryCreate` 主页面 chunk 小于 500 kB，HEIC/ZIP 成为独立异步 chunk。

- [ ] **Step 7: 提交**

```bash
git add src/pages/MemoryCreate.tsx src/media vite.config.ts .env.example package.json package-lock.json
git rm warmbye-dist.zip
git commit -m "perf: defer heavy media processing"
```

---

### Task 8: 增加持续集成和部署说明

**Files:**
- Create: `.github/workflows/ci.yml`
- Modify: `README.md`
- Modify: `backend/README.md`

**Interfaces:**
- Pull request和 `main` 推送均执行前后端验证。
- 文档明确数据库迁移顺序、`APP_UPLOAD_DIR`、代理变量和 Nginx 不得公开 `/uploads`。

- [ ] **Step 1: 创建 CI 工作流**

Node job 使用 Node 24，执行 `npm ci`、`npm test`、`npm run lint`、`npm run build`。Backend job 使用 Temurin 21 和 Maven cache，执行 `mvn -B test`。

- [ ] **Step 2: 更新中文运行与上线文档**

根 README 描述真实 React + Spring Boot 结构；后端 README 加入 v1.3 迁移、上传目录和 Nginx 配置要求，删除公开 `/uploads` 的示例。

- [ ] **Step 3: 本地完整验证**

Run: `npm ci && npm test && npm run lint && npm run build`

Run: `cd backend && mvn -B test`

Expected: 两组命令退出码均为 0。

- [ ] **Step 4: 检查提交内容**

Run: `git diff --check && git status --short && git log --oneline -10`

Expected: 无空白错误；只包含计划内文件；没有 `dist/`、`node_modules/` 或密钥。

- [ ] **Step 5: 提交**

```bash
git add .github/workflows/ci.yml README.md backend/README.md
git commit -m "ci: verify frontend and backend"
```

---

### Task 9: 最终安全回归和上线检查表

**Files:**
- Create: `docs/deployment-checklist.md`

**Interfaces:**
- Produces: 可由服务器维护人员逐项执行的迁移、部署、冒烟、回滚检查表。

- [ ] **Step 1: 运行完整自动化验证**

Run: `npm ci && npm test && npm run lint && npm run build`

Run: `cd backend && mvn -B test`

Expected: 所有命令退出码为 0，无测试失败。

- [ ] **Step 2: 执行静态敏感信息检查**

Run: `rg -n "(JWT_SECRET|DB_PASSWORD|COS_SECRET_KEY)[:=][^$]" -g '!node_modules/**' -g '!docs/**'`

Expected: 没有提交真实密钥或带值的生产凭据。

- [ ] **Step 3: 写部署检查表**

检查表必须包含：数据库备份、执行 migration-v1.3、部署应用、关闭 Nginx `/uploads` 静态规则、登录、旧媒体查看、新上传、邀请码加入、提前开启返回 409、到期开启、越权返回 403和回滚步骤。

- [ ] **Step 4: 最终检查工作区**

Run: `git diff --check && git status --short --branch`

Expected: 工作区干净，本地 `main` 只领先远程预期的实现提交。

- [ ] **Step 5: 提交**

```bash
git add docs/deployment-checklist.md
git commit -m "docs: add secure deployment checklist"
```
