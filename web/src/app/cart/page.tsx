import { CartPageClient } from "@/components/CartPage";
import { STOREFRONT_REVALIDATE_SECONDS } from "@/lib/cache";
import { getCategories, getProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export const revalidate = STOREFRONT_REVALIDATE_SECONDS;
export const metadata = { title: "Cart" };

export default async function CartRoute() {
  const [products, cats, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  return (
    <CartPageClient
      products={products}
      categories={cats.filter((c) => !c.parentId).map((c) => ({ slug: c.slug, name: c.name }))}
      settings={settings}
    />
  );
}
