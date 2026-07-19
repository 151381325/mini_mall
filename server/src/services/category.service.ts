import prisma from "../utils/prisma";

export class CategoryService {
  async findAll() {
    return prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: true } },
      },
    });
  }

  async findById(id: number) {
    return prisma.category.findUnique({ where: { id } });
  }

  async create(data: { name: string; slug: string; icon?: string; sortOrder?: number }) {
    return prisma.category.create({ data });
  }

  async update(id: number, data: Partial<{ name: string; slug: string; icon: string; sortOrder: number }>) {
    return prisma.category.update({ where: { id }, data });
  }

  async remove(id: number) {
    return prisma.category.delete({ where: { id } });
  }
}

export const categoryService = new CategoryService();
