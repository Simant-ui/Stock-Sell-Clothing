import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Stock Sell Clothing database...");

  // 1. Categories
  const dressesCategory = await prisma.productCategory.upsert({
    where: { slug: "dresses" },
    update: {},
    create: {
      name: "Dresses",
      slug: "dresses",
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop",
    },
  });

  const coordCategory = await prisma.productCategory.upsert({
    where: { slug: "coord-sets" },
    update: {},
    create: {
      name: "Co-ord Sets",
      slug: "coord-sets",
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop",
    },
  });

  const topsCategory = await prisma.productCategory.upsert({
    where: { slug: "tops-shirts" },
    update: {},
    create: {
      name: "Tops & Blouses",
      slug: "tops-shirts",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
    },
  });

  const bottomsCategory = await prisma.productCategory.upsert({
    where: { slug: "bottoms-pants" },
    update: {},
    create: {
      name: "Bottoms & Pants",
      slug: "bottoms-pants",
      image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=800&auto=format&fit=crop",
    },
  });

  // 2. Sample Products
  const p1 = await prisma.product.upsert({
    where: { slug: "serena-floral-chiffon-maxi-dress" },
    update: {},
    create: {
      name: "Serena Floral Chiffon Maxi Dress",
      slug: "serena-floral-chiffon-maxi-dress",
      categoryId: dressesCategory.id,
      price: 3499.00,
      offerPrice: 2899.00,
      sku: "DH-DR-001",
      quantity: 25,
      description: "Step into effortless feminine elegance with the Serena Floral Chiffon Maxi Dress. Crafted from breathable feather-light chiffon with a tiered flowing silhouette, subtle puffed sleeves, and a flattering cinch waist. Perfect for casual garden dates, daytime weddings, and celebrations.",
      colors: [
        {
          name: "Blush Rose",
          colorCode: "#f472b6",
          images: [
            "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=900&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=900&auto=format&fit=crop",
          ],
        },
        {
          name: "Dusty Peach",
          colorCode: "#fbcfe8",
          images: [
            "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=900&auto=format&fit=crop",
          ],
        },
        {
          name: "Champagne White",
          colorCode: "#faf5ff",
          images: [
            "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=900&auto=format&fit=crop",
          ],
        },
      ],
    },
  });

  const p2 = await prisma.product.upsert({
    where: { slug: "celeste-pastel-linen-coord-set" },
    update: {},
    create: {
      name: "Celeste Pastel Linen Co-ord Set",
      slug: "celeste-pastel-linen-coord-set",
      categoryId: coordCategory.id,
      price: 4299.00,
      offerPrice: 3699.00,
      sku: "DH-CD-002",
      quantity: 18,
      description: "Luxurious tailoring meets everyday comfort. The Celeste Co-ord features a double-breasted relaxed blazer and matching wide-leg trousers woven with premium natural linen blend. Designed for the modern empowered woman.",
      colors: [
        {
          name: "Soft Lavender Pink",
          colorCode: "#e879f9",
          images: [
            "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=900&auto=format&fit=crop",
          ],
        },
        {
          name: "Cream Beige",
          colorCode: "#fef3c7",
          images: [
            "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=900&auto=format&fit=crop",
          ],
        },
      ],
    },
  });

  const p3 = await prisma.product.upsert({
    where: { slug: "aurora-silk-ruffle-wrap-top" },
    update: {},
    create: {
      name: "Aurora Silk Ruffle Wrap Top",
      slug: "aurora-silk-ruffle-wrap-top",
      categoryId: topsCategory.id,
      price: 2199.00,
      offerPrice: 1799.00,
      sku: "DH-TP-003",
      quantity: 30,
      description: "A romantic wardrobe staple. Features a delicate wrap front, cascading flutter ruffles, and a soft satin sheen that pairs seamlessly with denim or tailored trousers.",
      colors: [
        {
          name: "Ruby Rose",
          colorCode: "#db2777",
          images: [
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=900&auto=format&fit=crop",
          ],
        },
        {
          name: "Pastel Ivory",
          colorCode: "#fff1f2",
          images: [
            "https://images.unsplash.com/photo-1551803091-e20673f15770?q=80&w=900&auto=format&fit=crop",
          ],
        },
      ],
    },
  });

  const p4 = await prisma.product.upsert({
    where: { slug: "paloma-pleated-high-rise-trousers" },
    update: {},
    create: {
      name: "Paloma Pleated High-Rise Trousers",
      slug: "paloma-pleated-high-rise-trousers",
      categoryId: bottomsCategory.id,
      price: 2899.00,
      offerPrice: null,
      sku: "DH-BT-004",
      quantity: 20,
      description: "Crisp front pleats and a structured high-rise waist give these trousers an impeccably sleek drape. Comes with hidden side pockets and a comfort stretch waistband.",
      colors: [
        {
          name: "Rosy Mauve",
          colorCode: "#be185d",
          images: [
            "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=900&auto=format&fit=crop",
          ],
        },
        {
          name: "Classic Khaki",
          colorCode: "#d6d3d1",
          images: [
            "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?q=80&w=900&auto=format&fit=crop",
          ],
        },
      ],
    },
  });

  // 3. Settings
  const existingSettings = await prisma.settings.findFirst();
  if (!existingSettings) {
    await prisma.settings.create({
      data: {
        districtCharges: {},
        homepageSections: [
          {
            sectionName: "Featured Collection",
            productIds: [p1.id, p2.id, p3.id, p4.id],
          },
          {
            sectionName: "New Arrivals",
            productIds: [p1.id, p3.id],
          },
          {
            sectionName: "Trending Now",
            productIds: [p2.id, p4.id],
          },
        ],
        fonepayConfig: {
          merchantCode: "",
          username: "",
          password: "",
          apiKey: "",
          isLive: false,
        },
        smtpConfig: {
          host: "smtp.gmail.com",
          port: 587,
          user: "",
          pass: "",
          fromEmail: "orders@stocksellclothing.com",
        },
      },
    });
  }

  console.log("Seeding complete! Categories, Products, and Settings populated.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
