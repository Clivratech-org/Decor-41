import { HomePage } from "@/components/HomePage";
import { STOREFRONT_REVALIDATE_SECONDS } from "@/lib/cache";
import { getCategories, getProducts } from "@/lib/products";
import { getVisibleReviews } from "@/lib/reviews";
import { getFeaturedCoupons, getSettings } from "@/lib/settings";

export const revalidate = STOREFRONT_REVALIDATE_SECONDS;

export default async function Page() {
  const [categories, products, settings, coupons, reviews] = await Promise.all([
    getCategories(),
    getProducts(),
    getSettings(),
    getFeaturedCoupons(),
    getVisibleReviews(),
  ]);

  return (
    <HomePage
      categories={categories
        .filter((c) => !c.parentId)
        .map((c) => ({
          slug: c.slug,
          name: c.name,
          description: c.description,
          imageUrl: c.imageUrl,
          customOrderEnabled: c.customOrderEnabled,
          customOrderTitle: c.customOrderTitle,
          customOrderBody: c.customOrderBody,
        }))}
      products={products}
      settings={settings}
      coupons={coupons}
      reviews={reviews}
    />
  );
}
