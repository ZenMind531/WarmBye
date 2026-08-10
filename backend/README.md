# 时光告别后端

## 启动

1. 使用 MySQL 8.0+ 导入 `src/main/resources/db/schema.sql`：

   ```powershell
   mysql -u root -p < src/main/resources/db/schema.sql
   ```

2. 设置数据库密码并启动：

   ```powershell
   $env:DB_PASSWORD = "你的 MySQL root 密码"
   $env:JWT_SECRET = "至少 32 位的随机字符串"
   mvn spring-boot:run
   ```

3. 服务默认运行于 `http://localhost:8080`，健康检查为 `GET /api/health`。

## 测试账号

- 手机号：`13800000000`
- 密码：`123456`

登录请求：

```http
POST /api/auth/login
Content-Type: application/json

{"phone":"13800000000","password":"123456"}
```

## 接口范围

- `POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me`
- `/api/deceased`：纪念空间创建、查询、修改、删除与成员邀请
- `/api/memories`：记忆墙内容查询、创建、修改、删除
- `/api/capsules`：时光胶囊创建、查询、开启、修改、删除
- `/api/comments`：记忆和胶囊留言查询、创建、删除
- `POST /api/file/upload`：腾讯云 COS 文件上传（需配置 `COS_SECRET_ID`、`COS_SECRET_KEY`、`COS_BUCKET_SUFFIX`）

除登录、注册、微信登录、健康检查之外，所有接口均需请求头：

```http
Authorization: Bearer <token>
```
