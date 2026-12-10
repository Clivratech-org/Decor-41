import { prisma } from "./prisma";

export type ReviewItem = {
  id: string;
  author: string;
  text: string;
  rating: number;
  visible: boolean;
  sortOrder: number;
};

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: "default-1",
    author: "Meera S.",
    text: "The mandala looks stunning in our living room.",
    rating: 5,
    visible: true,
    sortOrder: 0,
  },
  {
    id: "default-2",
    author: "Arjun K.",
    text: "Spoiler fit perfectly, great finish.",
    rating: 5,
    visible: true,
    sortOrder: 1,
  },
  {
    id: "default-3",
    author: "Rahul V.",
    text: "Wallpaper was easy to apply and looks premium.",
    rating: 5,
    visible: true,
    sortOrder: 2,
  },
];

export async function getVisibleReviews(): Promise<ReviewItem[]> {
  try {
    const count = await prisma.review.count();
    if (count === 0) return DEFAULT_REVIEWS;
    const rows = await prisma.review.findMany({
      where: { visible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return rows.map((r) => ({
      id: r.id,
      author: r.author,
      text: r.text,
      rating: r.rating,
      visible: r.visible,
      sortOrder: r.sortOrder,
    }));
  } catch {
    return DEFAULT_REVIEWS;
  }
}
