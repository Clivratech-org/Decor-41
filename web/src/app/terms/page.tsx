import { LegalPage } from "@/components/LegalPage";
import { getCategories } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export const revalidate = 120;
export const metadata = {
  title: "Terms of service",
  description: "Terms for shopping and custom orders at Decor 41.",
};

export default async function TermsPage() {
  const [cats, settings] = await Promise.all([getCategories(), getSettings()]);

  return (
    <LegalPage
      title="Terms of service"
      updated="24 December 2026"
      categories={cats.filter((c) => !c.parentId)}
      settings={settings}
    >
      <p>
        These terms apply when you use decor41.com, place an order, or send a custom-order request
        to Decor 41. By using the shop you agree to these terms.
      </p>

      <h2>The shop</h2>
      <p>
        Decor 41 sells home décor, wall art, posters, frames, car accessories, and related
        products, and accepts custom-order requests. Product photos are for illustration. Colour
        and finish can vary slightly between pieces.
      </p>

      <h2>Orders and prices</h2>
      <ul>
        <li>Prices are in Indian Rupees and include the amount shown at checkout.</li>
        <li>An order is confirmed only after payment succeeds.</li>
        <li>We may cancel an order if an item is unavailable, a price was listed in error, or payment cannot be verified. If we cancel after payment, we refund the amount paid.</li>
        <li>
          A minimum order amount may apply. The cart shows the current minimum when one is set.
        </li>
      </ul>

      <h2>Payment</h2>
      <p>
        We accept UPI and cards through Razorpay. Cash on delivery is not offered. You authorise
        the charge for the order total, including shipping, when you pay.
      </p>

      <h2>Shipping</h2>
      <p>
        Delivery times shown on the site are estimates. Custom and made-to-order pieces need extra
        production time before dispatch. Risk passes to you when the courier delivers the order to
        the address you provided. Please check that the address and phone number are correct.
      </p>

      <h2>Returns</h2>
      <p>
        Unused items in original condition may be returned within {settings.returnPolicyDays} days
        of delivery, unless the product page says otherwise. Custom-made, personalised, and
        made-to-order items cannot be returned unless they arrive damaged or incorrect. Contact us
        before sending anything back.
      </p>

      <h2>Custom orders</h2>
      <p>
        Custom work starts after we confirm the design, price, and timeline with you. Files you
        upload must be yours to use. We may refuse a request that we cannot produce safely or
        lawfully.
      </p>

      <h2>Accounts</h2>
      <p>
        Customer sign-in uses Google. You are responsible for activity on your Google account.
        Admin access is limited to Decor 41 staff.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Do not misuse the site, attempt unauthorised access, or submit false orders. We may refuse
        service where we reasonably believe the terms have been broken.
      </p>

      <h2>Liability</h2>
      <p>
        Decor 41 is responsible for supplying the goods you ordered. We are not liable for delays
        caused by couriers, incorrect addresses, or events outside our reasonable control. Nothing
        in these terms limits rights you have under Indian consumer law.
      </p>

      <h2>Contact</h2>
      <p>
        Decor 41
        <br />
        {settings.contactAddress}
        <br />
        Email: <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
        <br />
        Phone / WhatsApp: +91 {settings.contactPhone}
      </p>
    </LegalPage>
  );
}
