import prisma from "../utils/prisma";

export class ProductService {
  async findAll(params: {
    page?: number;
    pageSize?: number;
    categoryId?: number;
    keyword?: string;
    status?: string;
  }) {
    const { page = 1, pageSize = 12, categoryId, keyword, status } = params;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (status) where.status = status;
    if (keyword) {
      where.OR = [
        { name: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: { category: true },
      }),
      prisma.product.count({ where }),
    ]);

    // Parse images JSON string to array
    const parsed = products.map((p) => ({
      ...p,
      images: JSON.parse(p.images),
    }));

    return {
      items: parsed,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findById(id: number) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) return null;
    return {
      ...product,
      images: JSON.parse(product.images),
    };
  }

  async create(data: {
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    images: string[];
    categoryId: number;
  }) {
    return prisma.product.create({
      data: {
        ...data,
        images: JSON.stringify(data.images),
      },
      include: { category: true },
    });
  }

  async update(
    id: number,
    data: Partial<{
      name: string;
      slug: string;
      description: string;
      price: number;
      stock: number;
      images: string[];
      categoryId: number;
      status: string;
    }>
  ) {
    const updateData: any = { ...data };
    if (data.images) {
      updateData.images = JSON.stringify(data.images);
    }
    return prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });
  }

  async remove(id: number) {
    return prisma.product.delete({ where: { id } });
  }
}

export const productService = new ProductService();
