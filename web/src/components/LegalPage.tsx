import Link from "next/link";
import { Footer } from "@/components/Footer";
import type { ShippingSettings } from "@/lib/settings";

export function LegalPage({
  title,
  updated,
  categories,
  settings,
  children,
}: {
  title: string;
  updated: string;
  categories: { slug: string; name: string; parentId?: string | null }[];
  settings: ShippingSettings;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="w">
        <div className="crumb">
          <Link href="/">Home</Link> / {title}
        </div>
        <div className="pgh">
          <h1>{title}</h1>
        </div>
        <p className="mut">Last updated: {updated}</p>
        <div className="panel legal" style={{ margin: "18px 0 48px", lineHeight: 1.65 }}>
          {children}
        </div>
      </div>
      <Footer categories={categories} settings={settings} />
    </>
  );
}
