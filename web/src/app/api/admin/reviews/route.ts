import { getAdminSession } from "@/lib/auth";
import { revalidateStorefront } from "@/lib/cache";
import { prisma } from "@/lib/prisma";
import { DEFAULT_REVIEWS } from "@/lib/reviews";
import { NextResponse } from "next/server";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let rows = await prisma.review.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  if (rows.length === 0) {
    await prisma.review.createMany({
      data: DEFAULT_REVIEWS.map((r, i) => ({
        author: r.author,
        text: r.text,
        rating: r.rating,
        visible: true,
        sortOrder: i,
      })),
    });
    rows = await prisma.review.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    author?: string;
    text?: string;
    rating?: number;
    visible?: boolean;
  };
  const author = body.author?.trim() || "";
  const text = body.text?.trim() || "";
  if (!author || !text) {
    return NextResponse.json({ error: "Author and review text are required" }, { status: 400 });
  }
  const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
  const max = await prisma.review.aggregate({ _max: { sortOrder: true } });
  const created = await prisma.review.create({
    data: {
      author,
      text,
      rating,
      visible: body.visible !== false,
      sortOrder: (max._max.sortOrder ?? -1) + 1,
    },
  });
  revalidateStorefront();
  return NextResponse.json(created);
}

export async function PUT(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id?: string;
    author?: string;
    text?: string;
    rating?: number;
    visible?: boolean;
  };
  if (!body.id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const existing = await prisma.review.findUnique({ where: { id: body.id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const updated = await prisma.review.update({
    where: { id: body.id },
    data: {
      author: body.author !== undefined ? body.author.trim() || existing.author : existing.author,
      text: body.text !== undefined ? body.text.trim() || existing.text : existing.text,
      rating:
        body.rating !== undefined
          ? Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)))
          : existing.rating,
      visible: body.visible !== undefined ? !!body.visible : existing.visible,
    },
  });
  revalidateStorefront();
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  await prisma.review.delete({ where: { id } });
  revalidateStorefront();
  return NextResponse.json({ ok: true });
}
