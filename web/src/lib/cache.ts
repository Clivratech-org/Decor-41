import { revalidatePath } from "next/cache";

/** Default ISR window for public catalog pages (seconds). Keep in sync with `export const revalidate = 120` on storefront pages (Next.js requires a literal there). */
export const STOREFRONT_REVALIDATE_SECONDS = 120;

/**
 * Bust cached storefront pages after admin content changes
 * (products, categories, settings, reviews, coupons).
 */
export function revalidateStorefront(opts?: { productSlug?: string; categorySlug?: string }) {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/custom");
  revalidatePath("/privacy");
  revalidatePath("/terms");
  revalidatePath("/s");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  if (opts?.productSlug) {
    revalidatePath(`/p/${opts.productSlug}`);
  } else {
    revalidatePath("/p", "layout");
  }
  if (opts?.categorySlug) {
    revalidatePath(`/c/${opts.categorySlug}`);
  } else {
    revalidatePath("/c", "layout");
  }
}
