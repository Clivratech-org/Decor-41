import { CheckoutPageClient } from "@/components/CheckoutPage";
import { STOREFRONT_REVALIDATE_SECONDS } from "@/lib/cache";
import { getCategories } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export const revalidate = STOREFRONT_REVALIDATE_SECONDS;
export const metadata = { title: "Checkout" };

export default async function CheckoutRoute() {
  const [settings, cats] = await Promise.all([getSettings(), getCategories()]);
  return (
    <CheckoutPageClient
      settings={settings}
      categories={cats.filter((c) => !c.parentId).map((c) => ({ slug: c.slug, name: c.name }))}
      razorpayKey={process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || ""}
    />
  );
}
