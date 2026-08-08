# 时光告别 · TimeFarewell

> 「让告别有温度」— 微信小程序

## 项目结构

```
timefarewell/
├── backend/                  # Spring Boot 3.3 后端
│   ├── src/main/java/com/timefarewell/
│   │   ├── common/           # 通用类（响应、异常、全局处理）
│   │   ├── config/           # 配置（Spring Security、COS、MyBatis）
│   │   ├── controller/       # 控制器
│   │   ├── dto/              # 请求对象
│   │   ├── entity/           # 实体类
│   │   ├── mapper/           # MyBatis Plus Mapper
│   │   ├── service/          # 服务层
│   │   └── vo/               # 响应对象
│   └── src/main/resources/
│       ├── application.yml   # 配置文件
│       └── db/schema.sql     # 数据库建表 DDL
│
├── frontend/                 # uni-app (Vue3 + Vite + TS) 前端
│   └── src/
│       ├── api/              # API 接口层
│       ├── components/       # 组件
│       ├── pages/            # 页面
│       ├── store/            # Pinia 状态管理
│       └── utils/            # 工具（请求封装）
└── README.md
```

## 快速启动

### 后端

1. 安装 JDK 21+、MySQL 8.0+、Redis
2. 创建数据库：`mysql -u root -p < backend/src/main/resources/db/schema.sql`
3. 配置 `application.yml` 中的数据库密码、微信 AppID/Secret、COS 凭证
4. 启动：
```bash
cd backend
./mvnw spring-boot:run
```

### 前端（微信小程序）

1. 安装微信开发者工具
2. 安装依赖：`cd frontend && npm install`
3. 配置 `manifest.json` 中的微信小程序 AppID
4. 启动开发：
```bash
npm run dev:mp-weixin
```
5. 用微信开发者工具打开 `frontend/dist/dev/mp-weixin`

## 四大功能模块

| 模块 | 说明 | 页面 |
|------|------|------|
| 时光记忆墙 | 照片/语音/视频时间轴 | pages/memory/* |
| 时光胶囊 | 定时推送音视频 | pages/capsule/* |
| 共忆空间 | 多人协作纪念 | pages/share/* |
| 实体纪念 | 纪念册/二维码卡 | pages/memorial/* |
