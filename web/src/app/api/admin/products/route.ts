import { getAdminSession } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { cleanProductPhotos, productPhotoList } from "@/lib/photos";
import { cleanSizeOptions, parseSizeOptions, type SizeOption } from "@/lib/sizes";
import { NextResponse } from "next/server";

const PLACEHOLDER_FEATURES = JSON.stringify([["Quality build", "Crafted for everyday use."]]);
const PLACEHOLDER_SPECS = JSON.stringify([["Material", "See product description"]]);
const DEFAULT_SIZES = JSON.stringify(["Standard"]);

function parseVariantNames(raw: string) {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

type VariantInput = {
  id?: string;
  name: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  sizesEnabled?: boolean;
  sizes?: SizeOption[];
};

function normalizeVariants(raw: unknown, fallbackPrice: number, fallbackStock = 0): VariantInput[] {
  if (Array.isArray(raw)) {
    const rows = raw
      .map((item) => {
        const row = item as {
          id?: string;
          name?: string;
          price?: number;
          stock?: number;
          imageUrl?: string | null;
          sizesEnabled?: boolean;
          sizes?: unknown;
        };
        const price = Math.max(0, Math.round(Number(row.price) || 0));
        return {
          id: row.id,
          name: String(row.name || "").trim(),
          price,
          stock: Math.max(0, Math.round(Number(row.stock) || 0)),
          imageUrl: row.imageUrl?.trim() || null,
          sizesEnabled: !!row.sizesEnabled,
          sizes: cleanSizeOptions(row.sizes, price),
        };
      })
      .filter((row) => row.name);
    if (rows.length) return rows;
  }
  if (typeof raw === "string") {
    const names = parseVariantNames(raw);
    if (names.length) {
      return names.map((name) => ({
        name,
        price: Math.max(0, Math.round(fallbackPrice)),
        stock: Math.max(0, Math.round(fallbackStock)),
        imageUrl: null,
        sizesEnabled: false,
        sizes: [] as SizeOption[],
      }));
    }
  }
  return [
    {
      name: "Standard",
      price: Math.max(0, Math.round(fallbackPrice)),
      stock: Math.max(0, Math.round(fallbackStock)),
      imageUrl: null,
      sizesEnabled: false,
      sizes: [] as SizeOption[],
    },
  ];
}

const COLORS = ["#8B5E3C", "#5C4030", "#C4A484", "#6B5748", "#A67C52", "#3D2B1F"];

function mapProduct(p: {
  id: number;
  slug: string;
  name: string;
  categoryId: string;
  tagline: string;
  description: string;
  stock: number;
  imageUrl: string | null;
  images: string;
  visible: boolean;
  artKey: number;
  category: { name: string };
  customOrderEnabled?: boolean;
  variants: {
    id: string;
    name: string;
    price: number;
    stock: number;
    imageUrl?: string | null;
    sizesEnabled?: boolean;
    sizes?: string;
  }[];
}) {
  const prices = p.variants.map((v) => v.price);
  const images = productPhotoList(p.images, p.imageUrl);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    tagline: p.tagline,
    description: p.description,
    price: prices.length ? Math.min(...prices) : 0,
    stock: p.variants.reduce((sum, v) => sum + v.stock, 0),
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      price: v.price,
      stock: v.stock,
      imageUrl: v.imageUrl || null,
      sizesEnabled: !!v.sizesEnabled,
      sizes: parseSizeOptions(v.sizes, v.price),
    })),
    imageUrl: images[0] || null,
    images,
    visible: p.visible,
    artKey: p.artKey,
    customOrderEnabled: !!p.customOrderEnabled,
  };
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, variants: { orderBy: { sortOrder: "asc" } } },
      orderBy: { id: "asc" },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return NextResponse.json({
    categories: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    products: products.map(mapProduct),
  });
}

export async function POST(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    name?: string;
    categoryId?: string;
    tagline?: string;
    description?: string;
    price?: number;
    stock?: number;
    variants?: unknown;
    imageUrl?: string;
    images?: unknown;
    visible?: boolean;
    customOrderEnabled?: boolean;
  };
  const name = body.name?.trim() || "Untitled";
  const categoryId = body.categoryId;
  if (!categoryId) {
    return NextResponse.json({ error: "categoryId required" }, { status: 400 });
  }
  const variants = normalizeVariants(body.variants, Number(body.price) || 0, Number(body.stock) || 0);
  const stock = variants.reduce((sum, variant) => sum + variant.stock, 0);
  const images = body.images !== undefined ? cleanProductPhotos(body.images) : cleanProductPhotos(body.imageUrl ? [body.imageUrl] : []);
  const max = await prisma.product.aggregate({ _max: { id: true } });
  const id = (max._max.id ?? 0) + 1;
  let slug = slugify(name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${id}`;

  const product = await prisma.product.create({
    data: {
      id,
      slug,
      name,
      categoryId,
      tagline: body.tagline?.trim() || name,
      description: body.description?.trim() || `${name} — available from Decor 41.`,
      features: PLACEHOLDER_FEATURES,
      specs: PLACEHOLDER_SPECS,
      sizes: DEFAULT_SIZES,
      stock,
      visible: body.visible !== false,
      customOrderEnabled: !!body.customOrderEnabled,
      imageUrl: images[0] || null,
      images: JSON.stringify(images),
      artKey: id,
      variants: {
        create: variants.map((variant, i) => ({
          name: variant.name,
          price: variant.price,
          stock: variant.stock,
          imageUrl: variant.imageUrl || null,
          sizesEnabled: !!variant.sizesEnabled,
          sizes: JSON.stringify(variant.sizesEnabled ? variant.sizes || [] : []),
          color: COLORS[i % COLORS.length],
          sortOrder: i,
        })),
      },
    },
    include: { category: true, variants: true },
  });
  revalidateStorefront({ productSlug: product.slug });
  return NextResponse.json({ ok: true, id: product.id });
}

export async function PUT(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id?: number;
    name?: string;
    categoryId?: string;
    tagline?: string;
    description?: string;
    price?: number;
    stock?: number;
    variants?: unknown;
    imageUrl?: string;
    images?: unknown;
    visible?: boolean;
    customOrderEnabled?: boolean;
  };
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const existing = await prisma.product.findUnique({
    where: { id },
    include: { variants: { orderBy: { sortOrder: "asc" } } },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const variants = normalizeVariants(
    body.variants ??
      existing.variants.map((v) => ({
        id: v.id,
        name: v.name,
        price: v.price,
        stock: v.stock,
        imageUrl: v.imageUrl,
        sizesEnabled: v.sizesEnabled,
        sizes: parseSizeOptions(v.sizes, v.price),
      })),
    (existing.variants[0]?.price ?? Number(body.price)) || 0,
    existing.stock,
  );
  const stock = variants.reduce((sum, variant) => sum + variant.stock, 0);
  const images =
    body.images !== undefined ? cleanProductPhotos(body.images) : productPhotoList(existing.images, existing.imageUrl);
  const name = body.name?.trim() || existing.name;
  const categoryId = body.categoryId || existing.categoryId;

  await prisma.product.update({
    where: { id },
    data: {
      name,
      categoryId,
      tagline: body.tagline !== undefined ? body.tagline.trim() || name : existing.tagline,
      description: body.description !== undefined ? body.description.trim() || existing.description : existing.description,
      stock,
      visible: body.visible !== undefined ? !!body.visible : existing.visible,
      customOrderEnabled:
        body.customOrderEnabled !== undefined ? !!body.customOrderEnabled : existing.customOrderEnabled,
      imageUrl: images[0] || null,
      images: JSON.stringify(images),
    },
  });

  const kept = new Set<string>();

  for (let i = 0; i < variants.length; i++) {
    const variant = variants[i];
    const prev = variant.id ? existing.variants.find((row) => row.id === variant.id) : undefined;
    if (prev) {
      kept.add(prev.id);
      await prisma.productVariant.update({
        where: { id: prev.id },
        data: {
          name: variant.name,
          price: variant.price,
          stock: variant.stock,
          imageUrl: variant.imageUrl || null,
          sizesEnabled: !!variant.sizesEnabled,
          sizes: JSON.stringify(variant.sizesEnabled ? variant.sizes || [] : []),
          sortOrder: i,
        },
      });
    } else {
      const created = await prisma.productVariant.create({
        data: {
          productId: id,
          name: variant.name,
          price: variant.price,
          stock: variant.stock,
          imageUrl: variant.imageUrl || null,
          sizesEnabled: !!variant.sizesEnabled,
          sizes: JSON.stringify(variant.sizesEnabled ? variant.sizes || [] : []),
          color: COLORS[i % COLORS.length],
          sortOrder: i,
        },
      });
      kept.add(created.id);
    }
  }

  for (const v of existing.variants) {
    if (!kept.has(v.id)) {
      await prisma.productVariant.delete({ where: { id: v.id } });
    }
  }

  revalidateStorefront({ productSlug: existing.slug });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const existing = await prisma.product.findUnique({ where: { id }, select: { slug: true } });
  await prisma.product.delete({ where: { id } });
  revalidateStorefront({ productSlug: existing?.slug });
  return NextResponse.json({ ok: true });
}
