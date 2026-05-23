import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("admin123", 12);
  const customerPassword = await bcrypt.hash("customer123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@limelight.pk" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@limelight.pk",
      password: adminPassword,
      role: "ADMIN",
      phone: "+92 300 1234567",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      name: "Sarah Ahmed",
      email: "customer@example.com",
      password: customerPassword,
      role: "CUSTOMER",
      phone: "+92 321 9876543",
    },
  });

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: "women" },
      update: {},
      create: {
        name: "Women",
        slug: "women",
        image: "https://images.unsplash.com/photo-1483985988355-763728e9125?w=800&q=80",
      },
    }),
    prisma.category.upsert({
      where: { slug: "men" },
      update: {},
      create: {
        name: "Men",
        slug: "men",
        image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&q=80",
      },
    }),
    prisma.category.upsert({
      where: { slug: "girls" },
      update: {},
      create: {
        name: "Girls",
        slug: "girls",
        image: "https://images.unsplash.com/photo-1519238263530-99d27d2a8f11?w=800&q=80",
      },
    }),
    prisma.category.upsert({
      where: { slug: "accessories" },
      update: {},
      create: {
        name: "Accessories",
        slug: "accessories",
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844cdb?w=800&q=80",
      },
    }),
    prisma.category.upsert({
      where: { slug: "new-in" },
      update: {},
      create: {
        name: "New In",
        slug: "new-in",
        image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80",
      },
    }),
    prisma.category.upsert({
      where: { slug: "sale" },
      update: {},
      create: {
        name: "Sale",
        slug: "sale",
        image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80",
      },
    }),
  ]);

  const womenCat = categories[0];
  const menCat = categories[1];
  const girlsCat = categories[2];
  const accessoriesCat = categories[3];

  const products = [
    {
      title: "Embroidered Lawn Suit",
      slug: "embroidered-lawn-suit",
      description: "Exquisite embroidered lawn suit featuring intricate thread work and delicate motifs. Perfect for summer occasions and festive gatherings. Includes matching dupatta and trousers.",
      shortDescription: "Premium embroidered lawn with matching dupatta",
      categoryId: womenCat.id,
      sku: "LL-W-001",
      price: 8990,
      salePrice: 7190,
      stock: 45,
      featured: true,
      sizes: "S,M,L,XL",
      colors: "Mint Green,Ivory,Rose Pink",
      images: [
        "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
        "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
      ],
    },
    {
      title: "Silk Formal Dress",
      slug: "silk-formal-dress",
      description: "Luxurious silk formal dress with elegant draping and contemporary silhouette. Ideal for weddings and formal events.",
      shortDescription: "Luxury silk formal wear",
      categoryId: womenCat.id,
      sku: "LL-W-002",
      price: 15990,
      salePrice: null,
      stock: 20,
      featured: true,
      sizes: "S,M,L",
      colors: "Emerald,Black,Gold",
      images: [
        "https://images.unsplash.com/photo-1572804013309-59a8663041a3?w=800&q=80",
      ],
    },
    {
      title: "Printed Khaddar Suit",
      slug: "printed-khaddar-suit",
      description: "Comfortable printed khaddar suit perfect for everyday elegance. Soft fabric with vibrant prints.",
      shortDescription: "Everyday printed khaddar",
      categoryId: womenCat.id,
      sku: "LL-W-003",
      price: 5990,
      salePrice: 4490,
      stock: 60,
      featured: false,
      sizes: "S,M,L,XL,XXL",
      colors: "Navy,Maroon,Teal",
      images: [
        "https://images.unsplash.com/photo-1581047132436-5c2f5a4b4b4b?w=800&q=80",
      ],
    },
    {
      title: "Men's Kurta Shalwar",
      slug: "mens-kurta-shalwar",
      description: "Classic men's kurta shalwar in premium cotton blend. Traditional elegance meets modern comfort.",
      shortDescription: "Classic cotton kurta shalwar",
      categoryId: menCat.id,
      sku: "LL-M-001",
      price: 7490,
      salePrice: null,
      stock: 35,
      featured: true,
      sizes: "S,M,L,XL,XXL",
      colors: "White,Cream,Navy",
      images: [
        "https://images.unsplash.com/photo-1620799140408-edc6dcb0886a?w=800&q=80",
      ],
    },
    {
      title: "Men's Waistcoat Set",
      slug: "mens-waistcoat-set",
      description: "Sophisticated waistcoat set for formal occasions. Includes kurta and matching waistcoat.",
      shortDescription: "Formal waistcoat ensemble",
      categoryId: menCat.id,
      sku: "LL-M-002",
      price: 12990,
      salePrice: 9990,
      stock: 15,
      featured: true,
      sizes: "M,L,XL",
      colors: "Charcoal,Black,Burgundy",
      images: [
        "https://images.unsplash.com/photo-1594938298600-c8148c4dae35?w=800&q=80",
      ],
    },
    {
      title: "Girls Festive Dress",
      slug: "girls-festive-dress",
      description: "Adorable festive dress for girls with beautiful embellishments. Perfect for Eid and celebrations.",
      shortDescription: "Festive dress for girls",
      categoryId: girlsCat.id,
      sku: "LL-G-001",
      price: 4990,
      salePrice: 3990,
      stock: 40,
      featured: true,
      sizes: "4-5Y,6-7Y,8-9Y,10-11Y",
      colors: "Pink,Lavender,Gold",
      images: [
        "https://images.unsplash.com/photo-1519238263530-99d27d2a8f11?w=800&q=80",
      ],
    },
    {
      title: "Embroidered Clutch",
      slug: "embroidered-clutch",
      description: "Handcrafted embroidered clutch with traditional motifs. Perfect accessory for formal wear.",
      shortDescription: "Handcrafted embroidered clutch",
      categoryId: accessoriesCat.id,
      sku: "LL-A-001",
      price: 2990,
      salePrice: null,
      stock: 50,
      featured: false,
      sizes: "One Size",
      colors: "Gold,Silver,Red",
      images: [
        "https://images.unsplash.com/photo-1584917865442-de89d76ddb68?w=800&q=80",
      ],
    },
    {
      title: "Chiffon Evening Gown",
      slug: "chiffon-evening-gown",
      description: "Flowing chiffon evening gown with delicate embellishments. A statement piece for special occasions.",
      shortDescription: "Elegant chiffon evening gown",
      categoryId: womenCat.id,
      sku: "LL-W-004",
      price: 18990,
      salePrice: 14990,
      stock: 12,
      featured: true,
      sizes: "S,M,L",
      colors: "Champagne,Blush,Navy",
      images: [
        "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
      ],
    },
  ];

  for (const productData of products) {
    const { images, ...product } = productData;
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        images: {
          create: images.map((url, i) => ({
            imageUrl: url,
            altText: product.title,
            sortOrder: i,
          })),
        },
      },
    });
  }

  await prisma.coupon.upsert({
    where: { code: "WELCOME20" },
    update: {},
    create: {
      code: "WELCOME20",
      discount: 20,
      type: "PERCENTAGE",
      minOrder: 5000,
      expiryDate: new Date("2027-12-31"),
      active: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "FLAT1000" },
    update: {},
    create: {
      code: "FLAT1000",
      discount: 1000,
      type: "FIXED",
      minOrder: 10000,
      expiryDate: new Date("2027-12-31"),
      active: true,
    },
  });

  const banners = [
    {
      title: "Summer Collection 2026",
      subtitle: "Discover the new season essentials",
      imageUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&q=80",
      link: "/shop?category=new-in",
      position: 0,
    },
    {
      title: "Eid Festive Edit",
      subtitle: "Up to 40% off on selected styles",
      imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1920&q=80",
      link: "/shop?sale=true",
      position: 1,
    },
    {
      title: "Luxury Pret",
      subtitle: "Timeless elegance redefined",
      imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e9125?w=1920&q=80",
      link: "/shop?category=women",
      position: 2,
    },
  ];

  for (const banner of banners) {
    await prisma.banner.create({ data: banner });
  }

  const firstProduct = await prisma.product.findFirst();
  if (firstProduct) {
    await prisma.review.upsert({
      where: {
        productId_userId: {
          productId: firstProduct.id,
          userId: customer.id,
        },
      },
      update: {},
      create: {
        productId: firstProduct.id,
        userId: customer.id,
        rating: 5,
        comment: "Absolutely stunning quality! The embroidery is exquisite and the fabric is premium.",
      },
    });
  }

  console.log("Seed completed!");
  console.log("Admin: admin@limelight.pk / admin123");
  console.log("Customer: customer@example.com / customer123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
