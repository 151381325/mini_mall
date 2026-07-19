import prisma from "../utils/prisma";
import { cartService } from "./cart.service";
import { getVipInfo } from "../utils/vip";

// #18: Allowed order status transitions (state machine)
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["completed"],
  completed: [],
  cancelled: [],
};

export class OrderService {
  async createOrder(userId: number, addressId: number, couponId?: number) {
    // Get cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      throw new Error("购物车为空");
    }

    // Get address
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new Error("收货地址不存在");
    }

    // Get user for VIP level
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error("用户不存在");

    // Calculate raw total
    let totalAmount = 0;
    const orderItems: { productId: number; price: number; quantity: number }[] = [];

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        throw new Error(`商品 "${item.product.name}" 库存不足`);
      }
      totalAmount += item.product.price * item.quantity;
      orderItems.push({
        productId: item.productId,
        price: item.product.price,
        quantity: item.quantity,
      });
    }

    // --- VIP Discount ---
    const vip = getVipInfo(user.totalSpent);
    let discountAmount = totalAmount * (1 - vip.discount);

    // --- Coupon Discount (stackable) ---
    let appliedCouponId: number | undefined;
    let couponDiscountName = "";

    if (couponId) {
      const userCoupon = await prisma.userCoupon.findFirst({
        where: { id: couponId, userId, used: false },
        include: { coupon: true },
      });

      if (!userCoupon) {
        throw new Error("优惠券不存在或已使用");
      }

      const coupon = userCoupon.coupon;
      const now = new Date();

      if (coupon.status !== "on" || coupon.startDate > now || coupon.endDate < now) {
        throw new Error("优惠券已过期或已下架");
      }

      if (totalAmount < coupon.minAmount) {
        throw new Error(`不满足优惠券最低消费 ¥${coupon.minAmount}`);
      }

      // Calculate coupon discount after VIP discount
      const afterVip = totalAmount - discountAmount;

      if (coupon.type === "fixed") {
        discountAmount += coupon.value;
        couponDiscountName = `${coupon.name}(-¥${coupon.value})`;
      } else {
        // percent: value is like 0.95 = 95折
        discountAmount += afterVip * (1 - coupon.value);
        couponDiscountName = `${coupon.name}(${(coupon.value * 100).toFixed(0)}折)`;
      }

      appliedCouponId = userCoupon.id;
      // #2: coupon will be marked inside the $transaction below
    }

    const finalAmount = Math.round((totalAmount - discountAmount) * 100) / 100;

    // Generate order number
    const orderNo = `MM${Date.now()}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNo,
          userId,
          totalAmount,
          discountAmount,
          finalAmount,
          vipLevel: vip.level,
          couponId: appliedCouponId,
          addressJson: JSON.stringify({
            name: address.name,
            phone: address.phone,
            province: address.province,
            city: address.city,
            district: address.district,
            detail: address.detail,
          }),
          items: {
            create: orderItems,
          },
        },
        include: { items: { include: { product: true } } },
      });

      // Deduct stock
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Increment user's totalSpent
      await tx.user.update({
        where: { id: userId },
        data: { totalSpent: { increment: finalAmount } },
      });

      // #2: Mark coupon as used INSIDE the transaction (atomic with order)
      if (appliedCouponId) {
        await tx.userCoupon.update({
          where: { id: appliedCouponId },
          data: { used: true, usedAt: new Date() },
        });
      }

      return newOrder;
    });

    // Clear cart
    await cartService.clearCart(userId);

    return {
      ...order,
      vipDiscount: `${vip.name}(${(vip.discount * 10).toFixed(0)}折)`,
      couponDiscount: couponDiscountName || "未使用",
    };
  }

  async findByUser(userId: number, page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId },
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: { items: { include: { product: true } } },
      }),
      prisma.order.count({ where: { userId } }),
    ]);

    return {
      items: orders,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findAll(page: number = 1, pageSize: number = 10, status?: string) {
    const skip = (page - 1) * pageSize;
    const where: any = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, username: true, email: true } },
          items: { include: { product: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      items: orders,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async updateStatus(id: number, status: string) {
    // #18: Validate status transition
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error("订单不存在");

    const allowed = ALLOWED_TRANSITIONS[order.status];
    if (!allowed || !allowed.includes(status)) {
      throw new Error(`不允许从 "${order.status}" 变更为 "${status}"`);
    }

    const updateData: any = { status };
    if (status === "paid") updateData.paidAt = new Date();
    if (status === "shipped") updateData.shippedAt = new Date();

    return prisma.order.update({
      where: { id },
      data: updateData,
      include: { items: { include: { product: true } } },
    });
  }

  async pay(id: number, userId: number, method: string) {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error("订单不存在");
    if (order.userId !== userId) throw new Error("无权操作此订单");
    if (order.status !== "pending") throw new Error("订单状态不允许支付");

    return prisma.order.update({
      where: { id },
      data: { status: "paid", paidAt: new Date() },
      include: { items: { include: { product: true } } },
    });
  }

  async cancel(id: number, userId: number) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) throw new Error("订单不存在");
    if (order.userId !== userId) throw new Error("无权操作此订单");
    if (order.status !== "pending") throw new Error("仅待付款订单可取消");

    return prisma.$transaction(async (tx) => {
      // Restore stock
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
      return tx.order.update({
        where: { id },
        data: { status: "cancelled" },
        include: { items: { include: { product: true } } },
      });
    });
  }

  async remove(id: number, userId: number) {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new Error("订单不存在");
    if (order.userId !== userId) throw new Error("无权操作此订单");
    if (order.status !== "cancelled" && order.status !== "completed") {
      throw new Error("仅已取消或已完成的订单可删除");
    }
    return prisma.order.delete({ where: { id } });
  }
}

export const orderService = new OrderService();
