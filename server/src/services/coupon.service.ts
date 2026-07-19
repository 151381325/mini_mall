import prisma from "../utils/prisma";

export class CouponService {
  // Admin: list all coupons
  async findAll(params?: { page?: number; pageSize?: number }) {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const skip = (page - 1) * pageSize;

    const [items, total] = await Promise.all([
      prisma.coupon.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.coupon.count(),
    ]);

    return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  // Customer: available coupons for claiming
  async findAvailable(userId: number) {
    const now = new Date();
    const allCoupons = await prisma.coupon.findMany({
      where: {
        status: "on",
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: "desc" },
    });

    // Get user's already claimed coupon IDs
    const claimed = await prisma.userCoupon.findMany({
      where: { userId },
      select: { couponId: true },
    });
    const claimedIds = new Set(claimed.map((c) => c.couponId));

    // Filter: only show coupons user hasn't claimed yet
    return allCoupons
      .filter((c) => c.usedCount < c.totalCount && !claimedIds.has(c.id));
  }

  // Customer: get my coupons
  async findMyCoupons(userId: number) {
    return prisma.userCoupon.findMany({
      where: { userId },
      include: { coupon: true },
      orderBy: { createdAt: "desc" },
    });
  }

  // Customer: claim a coupon
  async claim(userId: number, couponId: number) {
    // Quick pre-check to avoid unnecessary transaction overhead
    const alreadyClaimed = await prisma.userCoupon.findUnique({
      where: { userId_couponId: { userId, couponId } },
    });
    if (alreadyClaimed) throw new Error("已领取过该优惠券");

    // #2: All checks + increment inside transaction to prevent race condition.
    // SQLite serializes write transactions, so check-then-act is atomic here.
    try {
      return await prisma.$transaction(async (tx) => {
        const coupon = await tx.coupon.findUnique({ where: { id: couponId } });
        if (!coupon) throw new Error("优惠券不存在");
        if (coupon.status !== "on") throw new Error("优惠券已下架");

        const now = new Date();
        if (coupon.startDate > now || coupon.endDate < now) {
          throw new Error("不在优惠券有效期内");
        }

        if (coupon.usedCount >= coupon.totalCount) {
          throw new Error("优惠券已被领完");
        }

        // Increment usedCount (atomic within transaction)
        await tx.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        });

        return tx.userCoupon.create({
          data: { userId, couponId },
          include: { coupon: true },
        });
      });
    } catch (err: any) {
      // Unique constraint violation (P2002) = double-claim in race
      if (err.code === "P2002") {
        throw new Error("已领取过该优惠券");
      }
      // Re-throw known user-facing errors
      if (err instanceof Error && err.message) {
        throw err;
      }
      throw new Error("领取失败，请稍后重试");
    }
  }

  // Admin CRUD
  async findById(id: number) {
    return prisma.coupon.findUnique({ where: { id } });
  }

  async create(data: {
    name: string;
    type: string;
    value: number;
    minAmount?: number;
    totalCount: number;
    startDate: string;
    endDate: string;
  }) {
    return prisma.coupon.create({
      data: {
        ...data,
        minAmount: data.minAmount || 0,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
      },
    });
  }

  async update(id: number, data: Partial<{
    name: string;
    type: string;
    value: number;
    minAmount: number;
    totalCount: number;
    startDate: string;
    endDate: string;
    status: string;
  }>) {
    const updateData: any = { ...data };
    if (data.startDate) updateData.startDate = new Date(data.startDate);
    if (data.endDate) updateData.endDate = new Date(data.endDate);
    return prisma.coupon.update({ where: { id }, data: updateData });
  }

  async remove(id: number) {
    return prisma.coupon.delete({ where: { id } });
  }
}

export const couponService = new CouponService();
