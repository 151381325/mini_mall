import prisma from "../utils/prisma";

export class AddressService {
  async findByUser(userId: number) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
  }

  async findById(id: number, userId: number) {
    return prisma.address.findFirst({
      where: { id, userId },
    });
  }

  async create(userId: number, data: {
    name: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    detail: string;
    isDefault?: boolean;
  }) {
    // 如果设为默认，先取消其他默认
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }
    return prisma.address.create({
      data: { ...data, userId },
    });
  }

  async update(id: number, userId: number, data: Partial<{
    name: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    detail: string;
    isDefault: boolean;
  }>) {
    // 如果设为默认，先取消其他默认
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }
    return prisma.address.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, userId: number) {
    return prisma.address.delete({ where: { id, userId } });
  }
}

export const addressService = new AddressService();
