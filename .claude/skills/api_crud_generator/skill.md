# API CRUD Generator

根据用户提供的模型定义，自动生成 Express + TypeScript + Prisma 项目中的完整 CRUD 四件套：Service → Controller → Route → 注册到 app.ts。

## 触发条件

- 用户说"新建一个 XXX 的 CRUD"、"帮我加一个 XXX 接口"、"创建 XXX 模块"
- 用户提供了一个 Prisma model 定义或字段列表

## 前置确认

在生成代码之前，向用户确认以下信息（如果用户已明确给出则跳过）：

1. **模型名称**：`PascalCase`（如 `Coupon`、`Review`）
2. **字段列表**：字段名、类型（Int/String/Float/Boolean/DateTime）、是否必填、默认值
3. **认证要求**：
   - 公开接口（无需登录）？
   - 需登录（JWT）？
   - 需管理员权限（Admin）？
4. **特殊逻辑**：是否有分页、搜索、关联查询等额外需求

## 输出文件

每次生成以下 4 个文件（替换 `{name}` 为小写模型名，`{Name}` 为 PascalCase 模型名）：

### 1. Service：`server/src/services/{name}.service.ts`

```typescript
import prisma from "../utils/prisma";

export class {Name}Service {
  async findAll(params?: { page?: number; pageSize?: number }) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.{name}.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.{name}.count(),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findById(id: number) {
    return prisma.{name}.findUnique({ where: { id } });
  }

  async create(data: { /* 根据实际字段填写类型 */ }) {
    return prisma.{name}.create({ data });
  }

  async update(id: number, data: Partial<{ /* 根据实际字段填写类型 */ }>) {
    return prisma.{name}.update({ where: { id }, data });
  }

  async remove(id: number) {
    return prisma.{name}.delete({ where: { id } });
  }
}

export const {name}Service = new {Name}Service();
```

**定制规则**：
- 如果列表不需要分页（如分类），`findAll` 改用 `prisma.{name}.findMany()` 直接返回数组
- 如果有关联查询，添加 `include` 子句
- 如果字段有 JSON 字符串（如 `images`），在 `findAll`/`findById` 中做 `JSON.parse()` 转换

### 2. Controller：`server/src/controllers/{name}.controller.ts`

```typescript
import { Request, Response, NextFunction } from "express";
import { {name}Service } from "../services/{name}.service";
import { AppError } from "../middlewares/errorHandler";

export class {Name}Controller {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize } = req.query;
      const result = await {name}Service.findAll({
        page: page ? Number(page) : undefined,
        pageSize: pageSize ? Number(pageSize) : undefined,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async detail(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await {name}Service.findById(Number(req.params.id));
      if (!item) {
        throw new AppError("{中文名}不存在", 404);
      }
      res.json(item);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await {name}Service.create(req.body);
      res.status(201).json(item);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await {name}Service.update(Number(req.params.id), req.body);
      res.json(item);
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await {name}Service.remove(Number(req.params.id));
      res.json({ message: "删除成功" });
    } catch (err) {
      next(err);
    }
  }
}

export const {name}Controller = new {Name}Controller();
```

**错误消息约定**：中文，格式为 `"{中文名}不存在"`。

### 3. Route：`server/src/routes/{name}.routes.ts`

```typescript
import { Router } from "express";
import { {name}Controller } from "../controllers/{name}.controller";
import { authenticate, requireAdmin } from "../middlewares/auth";

const router = Router();

// [根据认证要求选择以下模式之一]

// 模式A：读取公开，写入需管理员（适合大多数业务模块）
// router.get("/", {name}Controller.list.bind({name}Controller));
// router.get("/:id", {name}Controller.detail.bind({name}Controller));
// router.post("/", authenticate, requireAdmin, {name}Controller.create.bind({name}Controller));
// router.put("/:id", authenticate, requireAdmin, {name}Controller.update.bind({name}Controller));
// router.delete("/:id", authenticate, requireAdmin, {name}Controller.remove.bind({name}Controller));

// 模式B：全部需要登录（如地址、购物车）
// router.use(authenticate);
// router.get("/", {name}Controller.list.bind({name}Controller));
// router.get("/:id", {name}Controller.detail.bind({name}Controller));
// router.post("/", {name}Controller.create.bind({name}Controller));
// router.put("/:id", {name}Controller.update.bind({name}Controller));
// router.delete("/:id", {name}Controller.remove.bind({name}Controller));

// 模式C：管理员专用
// router.use(authenticate);
// router.use(requireAdmin);
// router.get("/", {name}Controller.list.bind({name}Controller));
// router.get("/:id", {name}Controller.detail.bind({name}Controller));
// router.post("/", {name}Controller.create.bind({name}Controller));
// router.put("/:id", {name}Controller.update.bind({name}Controller));
// router.delete("/:id", {name}Controller.remove.bind({name}Controller));

export default router;
```

**认证模式选择**：
- 用户说"公开" → 模式A：read 公开，write 需要 admin
- 用户说"需登录" → 模式B：全部加 `authenticate`
- 用户说"管理员" → 模式C：全部加 `authenticate` + `requireAdmin`

### 4. 更新 `server/src/app.ts`

**4a. 顶部添加 import**：
```typescript
import {name}Routes from "./routes/{name}.routes";
```
插入位置：在其他 `import xxxRoutes` 之后。

**4b. 路由注册**：
```typescript
app.use("/api/{name}", {name}Routes);
```
插入位置：在其他 `app.use("/api/..."` 之后。

### 5. Prisma Schema（可选，如果用户提供模型定义）

在 `server/prisma/schema.prisma` 中添加模型定义，然后提示用户运行：
```bash
cd server && npx prisma migrate dev --name add_{name}
```

## 命名约定

| 概念 | 命名规则 | 示例 |
|------|----------|------|
| 模型名 | PascalCase | `Coupon`、`Review` |
| 文件名/路由前缀 | 小写 | `coupon`、`review` |
| 数据库表名 | 小写复数 `@@map(...)` | `@@map("coupons")` |
| Service 变量 | `{name}Service` | `couponService` |
| Controller 变量 | `{name}Controller` | `couponController` |
| API 路径 | `/api/{name}s` | `/api/coupons` |
| 错误消息 | 中文 | `"优惠券不存在"` |

## 验证

生成代码后，运行以下命令确保编译通过：

```bash
cd server && npx tsc --noEmit
```

如有类型错误，根据 tsc 输出修复后再交付。
