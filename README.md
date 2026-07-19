# mini_mall - 微型电商全栈项目

一个基于 Node.js 全栈技术的学习型电商项目，包含用户端商城、管理后台和 RESTful API 服务。

## 技术栈

| 层级 | 技术 |
|------|------|
| 后端框架 | Express.js + TypeScript |
| 数据库 | SQLite + Prisma ORM |
| 用户端前端 | React 18 + TypeScript + Vite + Tailwind CSS |
| 管理后台 | React 18 + Ant Design 5 + Vite |
| 认证 | JWT (JSON Web Token) |
| 文件上传 | Multer + 本地存储 |

## 项目结构

```
mini_mall/
├── server/          # 后端 API 服务 (Express + Prisma)
├── web/             # 用户端商城 (React + Tailwind)
├── admin/           # 管理后台 (React + Ant Design)
└── README.md
```

## 快速开始

### 1. 启动后端服务

```bash
cd server
npm install
npx prisma migrate dev    # 创建数据库
npm run db:seed           # 填充种子数据
npm run dev               # 启动开发服务器 → http://localhost:3001
```

### 2. 启动用户端商城

```bash
cd web
npm install
npm run dev               # → http://localhost:5173
```

### 3. 启动管理后台

```bash
cd admin
npm install
npm run dev               # → http://localhost:5174
```

## 测试账号

| 角色 | 用户名 | 密码 | 说明 |
|------|--------|------|------|
| 管理员 | admin | admin123 | 可登录管理后台 |
| 普通用户 | testuser | 123456 | 用户端购物 |

## API 接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/products | 商品列表（公开） | - |
| GET | /api/products/:id | 商品详情 | - |
| GET | /api/categories | 分类列表 | - |
| POST | /api/auth/register | 用户注册 | - |
| POST | /api/auth/login | 用户登录 | - |
| GET | /api/cart | 购物车 | JWT |
| POST | /api/cart | 加入购物车 | JWT |
| POST | /api/orders | 创建订单 | JWT |
| GET | /api/orders/my | 我的订单 | JWT |
| POST | /api/products | 创建商品 | Admin |
| PUT | /api/products/:id | 更新商品 | Admin |
| DELETE | /api/products/:id | 删除商品 | Admin |
| POST | /api/upload | 上传图片 | Admin |

## 功能模块

- ✅ 商品管理（CRUD + 分类 + 图片上传 + 上下架）
- ✅ 用户认证（注册/登录/JWT）
- ✅ 购物车（加入/修改数量/删除）
- ✅ 订单系统（下单/库存扣减/状态流转）
- ✅ 管理后台（控制台/商品/分类/订单/用户）
