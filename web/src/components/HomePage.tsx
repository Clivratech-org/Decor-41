"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { CustomOrderForm } from "@/components/CustomOrderForm";
import type { ProductCard as P } from "@/lib/products";
import type { ReviewItem } from "@/lib/reviews";
import type { ShippingSettings } from "@/lib/settings";
import { useCart } from "@/context/CartContext";

const HERO_FALLBACKS = ["/brand/hero-1.jpg", "/brand/hero-2.jpg", "/brand/hero-3.jpg"] as const;

function CollectThumb({ src }: { src: string | null }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!src) {
      setOk(false);
      return;
    }
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (alive) setOk(true);
    };
    img.onerror = () => {
      if (alive) setOk(false);
    };
    img.src = src;
    return () => {
      alive = false;
    };
  }, [src]);
  if (!src || !ok) {
    return <span className="art-empty" aria-hidden />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" />
  );
}

type HomeCategory = {
  slug: string;
  name: string;
  description: string;
  imageUrl?: string | null;
  customOrderEnabled?: boolean;
  customOrderTitle?: string;
  customOrderBody?: string;
};

export function HomePage({
  categories,
  products,
  settings,
  coupons,
  reviews,
}: {
  categories: HomeCategory[];
  products: P[];
  settings: ShippingSettings;
  coupons: { code: string; discountPercent: number }[];
  reviews: ReviewItem[];
}) {
  const { showToast } = useCart();
  const [lead, setLead] = useState({ name: "", contact: "", interest: "", notes: "" });
  const [sending, setSending] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const firstShop = categories[0]?.slug || "laser";
  const hero1 = settings.heroImage1 || HERO_FALLBACKS[0];
  const hero2 = settings.heroImage2 || HERO_FALLBACKS[1];
  const hero3 = settings.heroImage3 || HERO_FALLBACKS[2];
  const hero1m = settings.heroImage1Mobile || hero1;
  const hero2m = settings.heroImage2Mobile || hero2;
  const hero3m = settings.heroImage3Mobile || hero3;

  useEffect(() => {
    const id = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <section
        className="hero-bleed hero-cinematic"
        style={
          {
            ["--hero-a" as string]: `url(${hero1})`,
            ["--hero-b" as string]: `url(${hero2})`,
            ["--hero-c" as string]: `url(${hero3})`,
            ["--hero-a-m" as string]: `url(${hero1m})`,
            ["--hero-b-m" as string]: `url(${hero2m})`,
            ["--hero-c-m" as string]: `url(${hero3m})`,
          } as CSSProperties
        }
      >
        <div className="hero-photo" aria-hidden>
          <span className={`hero-slide a${heroIdx === 0 ? " on" : ""}`} />
          <span className={`hero-slide b${heroIdx === 1 ? " on" : ""}`} />
          <span className={`hero-slide c${heroIdx === 2 ? " on" : ""}`} />
        </div>
        <div className="hero-veil" aria-hidden />
        <div className="hero-inner">
          <div className="logo lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/decor41-logo-clear.png" alt="Decor41" />
          </div>
          <h1>
            <em>Spaces that feel like you.</em>
          </h1>
          <p className="mut">
            From posters, metal art, photo frames, and wallpapers to 3D car frames, die-cast cars, spoiler
            stands, and artificial plants—find your style at Decor41.
          </p>
          <div className="hero-cta">
            <a className="btn" href="#collections">
              Explore Collection →
            </a>
            <Link className="btn g" href="/custom">
              Custom orders
            </Link>
          </div>
          <div className="hero-dots" role="tablist" aria-label="Hero slides">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                className={heroIdx === idx ? "on" : ""}
                aria-label={`Show slide ${idx + 1}`}
                aria-selected={heroIdx === idx}
                onClick={() => setHeroIdx(idx)}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="w collections" id="collections">
        <div className="sh">
          <h2>Shop collections</h2>
        </div>
        <div className="collect-grid">
          {categories.map((c) => {
            const sample = products.find((p) => p.categorySlug === c.slug) || products[0];
            const thumb = c.imageUrl || sample?.imageUrl || null;
            return (
              <Link key={c.slug} className="collect" href={`/c/${c.slug}`}>
                <div className="art">
                  <CollectThumb src={thumb} />
                </div>
                <b>
                  {c.name}
                  {c.description ? <small>{c.description}</small> : null}
                </b>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="strip">
        <div>
          {(
            "★ Free shipping over ₹" +
            settings.freeShippingThreshold +
            " · ★ Dispatch in 5–9 working days · ★ Secure UPI & card payments · ★ 7-day returns · "
          ).repeat(6)}
        </div>
      </div>

      <div className="w">
        <div className="sh">
          <h2>Bestsellers</h2>
          <Link href={`/c/${firstShop}`}>View all →</Link>
        </div>
        <div className="g4">
          {products.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <h2>Custom orders</h2>
        <CustomOrderForm
          embedded
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          customCategories={categories
            .filter((c) => c.customOrderEnabled)
            .map((c) => ({
              slug: c.slug,
              name: c.name,
              customOrderEnabled: c.customOrderEnabled,
              customOrderTitle: c.customOrderTitle,
              customOrderBody: c.customOrderBody,
            }))}
          settings={settings}
        />

        <h2>How it works</h2>
        <div className="steps">
          <div>
            <div className="ic">1</div>
            <h3>Pick or upload</h3>
            <p className="mut">Choose a ready design or send your own.</p>
          </div>
          <div>
            <div className="ic">2</div>
            <h3>We craft it</h3>
            <p className="mut">Cut, printed and quality-checked in-house.</p>
          </div>
          <div>
            <div className="ic">3</div>
            <h3>Delivered</h3>
            <p className="mut">Packed safely and tracked to your door.</p>
          </div>
        </div>

        <div className="g4" style={{ marginTop: 70 }}>
          {[
            ["12000", "+", "Orders delivered"],
            ["850", "+", "Custom orders crafted"],
            ["7", "", "Product lines"],
            ["4.9", "★", "Average rating"],
          ].map((x) => (
            <div className="k2" key={x[2]}>
              <b>
                <span data-n={x[0]}>0</span>
                {x[1]}
              </b>
              <br />
              {x[2]}
            </div>
          ))}
        </div>

        {reviews.length > 0 ? (
          <>
            <h2>Loved by customers</h2>
            {reviews.length > 4 ? (
              <div className="tm-marquee">
                <div className="tm-track">
                  {[...reviews, ...reviews].map((t, idx) => (
                    <div className="tm" key={`${t.id}-${idx}`}>
                      <div className="stars">{"★".repeat(Math.min(5, Math.max(1, t.rating)))}</div>
                      <p>{t.text}</p>
                      <span className="av">{(t.author || "?")[0]}</span>
                      <b>{t.author}</b>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="g4">
                {reviews.map((t) => (
                  <div className="tm" key={t.id}>
                    <div className="stars">{"★".repeat(Math.min(5, Math.max(1, t.rating)))}</div>
                    <p>{t.text}</p>
                    <span className="av">{(t.author || "?")[0]}</span>
                    <b>{t.author}</b>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}

        <div className="nl">
          <h2 style={{ margin: "0 0 10px", color: "#FAF6F0" }}>
            {coupons[0] ? `Get ${coupons[0].discountPercent}% off with ${coupons[0].code}` : "Tell us what you need"}
          </h2>
          <p style={{ margin: "0 0 18px" }}>
            {coupons.length
              ? `Use ${coupons.map((c) => c.code).join(", ")} at checkout, or send a request and we will reply.`
              : "Send a request and the Decor 41 team will reply."}
          </p>
          <form
            className="lead-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setSending(true);
              const res = await fetch("/api/leads", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(lead),
              });
              setSending(false);
              if (!res.ok) {
                showToast("Please fill name, contact and what you need");
                return;
              }
              setLead({ name: "", contact: "", interest: "", notes: "" });
              showToast("Request sent. We will contact you.");
            }}
          >
            <input
              placeholder="Your name"
              aria-label="Your name"
              value={lead.name}
              onChange={(e) => setLead({ ...lead, name: e.target.value })}
              required
            />
            <input
              placeholder="Phone or email"
              aria-label="Phone or email"
              value={lead.contact}
              onChange={(e) => setLead({ ...lead, contact: e.target.value })}
              required
            />
            <input
              placeholder="What are you looking for?"
              aria-label="What are you looking for?"
              value={lead.interest}
              onChange={(e) => setLead({ ...lead, interest: e.target.value })}
              required
            />
            <input
              placeholder="Notes (optional)"
              aria-label="Notes"
              value={lead.notes}
              onChange={(e) => setLead({ ...lead, notes: e.target.value })}
            />
            <button className="btn" type="submit" disabled={sending}>
              {sending ? "Sending…" : "Send request"}
            </button>
          </form>
        </div>
      </div>
      <Footer categories={categories} settings={settings} />
    </>
  );
}
