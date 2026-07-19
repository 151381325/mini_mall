import { Request, Response, NextFunction } from "express";
import { productService } from "../services/product.service";
import { AppError } from "../middlewares/errorHandler";

export class ProductController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize, categoryId, keyword } = req.query;
      const result = await productService.findAll({
        page: page ? Number(page) : undefined,
        pageSize: pageSize ? Number(pageSize) : undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        keyword: keyword as string | undefined,
        status: "on", // Public API only shows active products
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, pageSize, categoryId, keyword, status } = req.query;
      const result = await productService.findAll({
        page: page ? Number(page) : undefined,
        pageSize: pageSize ? Number(pageSize) : undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        keyword: keyword as string | undefined,
        status: status as string | undefined,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  async detail(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await productService.findById(Number(req.params.id));
      if (!product) {
        throw new AppError("商品不存在", 404);
      }
      res.json(product);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await productService.create(req.body);
      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await productService.update(Number(req.params.id), req.body);
      res.json(product);
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await productService.remove(Number(req.params.id));
      res.json({ message: "删除成功" });
    } catch (err) {
      next(err);
    }
  }
}

export const productController = new ProductController();
