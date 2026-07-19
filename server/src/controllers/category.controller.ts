import { Request, Response, NextFunction } from "express";
import { categoryService } from "../services/category.service";
import { AppError } from "../middlewares/errorHandler";

export class CategoryController {
  async list(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await categoryService.findAll();
      res.json(categories);
    } catch (err) {
      next(err);
    }
  }

  async detail(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.findById(Number(req.params.id));
      if (!category) {
        throw new AppError("分类不存在", 404);
      }
      res.json(category);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.create(req.body);
      res.status(201).json(category);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.update(Number(req.params.id), req.body);
      res.json(category);
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await categoryService.remove(Number(req.params.id));
      res.json({ message: "删除成功" });
    } catch (err) {
      next(err);
    }
  }
}

export const categoryController = new CategoryController();
