import prisma from "../utils/prisma";

export class CartService {
  async getCart(userId: number) {
    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        images: JSON.parse(item.product.images),
      },
    }));
  }

  async addItem(userId: number, productId: number, quantity: number = 1) {
    // Check if already in cart
    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      return prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
        include: { product: true },
      });
    }

    return prisma.cartItem.create({
      data: { userId, productId, quantity },
      include: { product: true },
    });
  }

  async updateQuantity(userId: number, productId: number, quantity: number) {
    if (quantity <= 0) {
      return this.removeItem(userId, productId);
    }
    return prisma.cartItem.update({
      where: { userId_productId: { userId, productId } },
      data: { quantity },
      include: { product: true },
    });
  }

  async removeItem(userId: number, productId: number) {
    return prisma.cartItem.delete({
      where: { userId_productId: { userId, productId } },
    });
  }

  async clearCart(userId: number) {
    return prisma.cartItem.deleteMany({ where: { userId } });
  }
}

export const cartService = new CartService();
