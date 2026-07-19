import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({
      data: { name: "手机数码", slug: "digital", icon: "📱", sortOrder: 1 },
    }),
    prisma.category.create({
      data: { name: "服装鞋包", slug: "fashion", icon: "👗", sortOrder: 2 },
    }),
    prisma.category.create({
      data: { name: "家居生活", slug: "home", icon: "🏠", sortOrder: 3 },
    }),
    prisma.category.create({
      data: { name: "食品生鲜", slug: "food", icon: "🍎", sortOrder: 4 },
    }),
  ]);

  console.log(`Created ${categories.length} categories`);

  // Create admin user
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const admin = await prisma.user.create({
    data: {
      username: "admin",
      email: "admin@minimall.com",
      password: adminPassword,
      role: "admin",
    },
  });
  console.log("Created admin user (see README for credentials)");

  // Create test customer
  const customerPassword = await bcrypt.hash("Test@1234", 10);
  await prisma.user.create({
    data: {
      username: "testuser",
      email: "test@minimall.com",
      password: customerPassword,
      role: "customer",
    },
  });
  console.log("Created test user (see README for credentials)");

  // Create sample products
  const products = [
    {
      name: "iPhone 15 Pro Max",
      slug: "iphone-15-pro-max",
      description: "Apple iPhone 15 Pro Max 256GB 原色钛金属，A17 Pro 芯片，4800 万像素主摄",
      price: 9999,
      stock: 50,
      images: JSON.stringify(["/uploads/demo/iphone15.svg"]),
      categoryId: categories[0].id,
    },
    {
      name: "MacBook Air 15",
      slug: "macbook-air-15",
      description: "Apple MacBook Air 15英寸 M2芯片 8GB+256GB 午夜色",
      price: 8999,
      stock: 30,
      images: JSON.stringify(["/uploads/demo/macbook.svg"]),
      categoryId: categories[0].id,
    },
    {
      name: "休闲连帽卫衣",
      slug: "hoodie-casual",
      description: "纯棉加绒连帽卫衣，男女同款，多色可选，秋冬保暖必备",
      price: 199,
      stock: 200,
      images: JSON.stringify(["/uploads/demo/hoodie.svg"]),
      categoryId: categories[1].id,
    },
    {
      name: "简约帆布双肩包",
      slug: "canvas-backpack",
      description: "大容量帆布双肩包，防泼水，适合通勤和短途旅行",
      price: 159,
      stock: 100,
      images: JSON.stringify(["/uploads/demo/backpack.svg"]),
      categoryId: categories[1].id,
    },
    {
      name: "北欧风台灯",
      slug: "nordic-lamp",
      description: "简约北欧风 LED 台灯，三档调光，护眼阅读灯",
      price: 89,
      stock: 80,
      images: JSON.stringify(["/uploads/demo/lamp.svg"]),
      categoryId: categories[2].id,
    },
    {
      name: "记忆棉枕头",
      slug: "memory-foam-pillow",
      description: "慢回弹记忆棉枕头，护颈设计，透气面料",
      price: 129,
      stock: 150,
      images: JSON.stringify(["/uploads/demo/pillow.svg"]),
      categoryId: categories[2].id,
    },
    {
      name: "云南普洱茶饼",
      slug: "puer-tea-cake",
      description: "云南大叶种古树普洱生茶 357g，陈香醇厚回甘",
      price: 268,
      stock: 60,
      images: JSON.stringify(["/uploads/demo/puer.svg"]),
      categoryId: categories[3].id,
    },
    {
      name: "有机混合坚果礼盒",
      slug: "organic-nuts-gift",
      description: "每日坚果混合装 750g，腰果、巴旦木、夏威夷果等 6 种坚果",
      price: 99,
      stock: 120,
      images: JSON.stringify(["/uploads/demo/nuts.svg"]),
      categoryId: categories[3].id,
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }
  console.log(`Created ${products.length} products`);

  // Create coupons
  const now = new Date();
  const future = new Date();
  future.setMonth(future.getMonth() + 1);

  const coupons = await Promise.all([
    prisma.coupon.create({
      data: {
        name: "新人满减券",
        type: "fixed",
        value: 50,
        minAmount: 200,
        totalCount: 100,
        startDate: now,
        endDate: future,
      },
    }),
    prisma.coupon.create({
      data: {
        name: "数码95折券",
        type: "percent",
        value: 0.95,
        minAmount: 1000,
        totalCount: 50,
        startDate: now,
        endDate: future,
      },
    }),
    prisma.coupon.create({
      data: {
        name: "全场满减30",
        type: "fixed",
        value: 30,
        minAmount: 100,
        totalCount: 200,
        startDate: now,
        endDate: future,
      },
    }),
    prisma.coupon.create({
      data: {
        name: "超级满减500",
        type: "fixed",
        value: 500,
        minAmount: 5000,
        totalCount: 10,
        startDate: now,
        endDate: future,
      },
    }),
  ]);
  console.log(`Created ${coupons.length} coupons`);

  // Give testuser some coupons
  await prisma.coupon.update({
    where: { id: coupons[0].id },
    data: { usedCount: 1 },
  });
  await prisma.userCoupon.create({
    data: { userId: 2, couponId: coupons[0].id },
  });
  console.log("Gave coupon to testuser");

  // Give admin some totalSpent for demo
  await prisma.user.update({
    where: { id: 1 },
    data: { totalSpent: 100000 },
  });
  console.log("Set admin totalSpent to ¥100,000 (铂金会员)");

  console.log("✅ Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
