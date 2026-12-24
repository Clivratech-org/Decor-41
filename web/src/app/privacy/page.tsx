import { LegalPage } from "@/components/LegalPage";
import { getCategories } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export const revalidate = 120;
export const metadata = {
  title: "Privacy policy",
  description: "How Decor 41 collects, uses, and protects your information.",
};

export default async function PrivacyPage() {
  const [cats, settings] = await Promise.all([getCategories(), getSettings()]);

  return (
    <LegalPage
      title="Privacy policy"
      updated="24 December 2026"
      categories={cats.filter((c) => !c.parentId)}
      settings={settings}
    >
      <p>
        Decor 41 (“we”, “us”) runs the online shop at decor41.com. This policy explains what
        information we collect when you browse, sign in, place an order, or send a custom-order
        request, and how we use it.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <b>Order details:</b> name, email, phone, delivery address, city, PIN, state, items
          ordered, and payment status.
        </li>
        <li>
          <b>Account details:</b> if you sign in with Google, we receive your name, email address,
          and profile photo from Google. We do not receive your Google password.
        </li>
        <li>
          <b>Custom orders and enquiries:</b> the name, contact details, notes, and any file you
          upload.
        </li>
        <li>
          <b>Technical data:</b> basic request information needed to run the site, such as pages
          visited and device type. The cart is stored in your browser.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To process payments, pack and ship orders, and send order updates.</li>
        <li>To reply to custom-order and support requests on email or WhatsApp.</li>
        <li>To keep the shop secure and prevent misuse of admin and checkout.</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>Payments</h2>
      <p>
        Card and UPI payments are processed by Razorpay. We store the Razorpay order and payment
        references needed to confirm the order. We do not store full card numbers or UPI PINs.
      </p>

      <h2>Google sign-in</h2>
      <p>
        Google sign-in is optional. We use it only to create your Decor 41 session and to remember
        your name and email for checkout. You can stop using Google sign-in at any time. To revoke
        access, use your Google Account permissions page.
      </p>

      <h2>Sharing</h2>
      <p>We share information only as needed to run the shop:</p>
      <ul>
        <li>Razorpay, to take payment.</li>
        <li>Delivery partners, to ship your order.</li>
        <li>Hosting and storage providers (Netlify, Neon, Cloudflare) that run the website.</li>
        <li>When required by law.</li>
      </ul>

      <h2>Retention</h2>
      <p>
        We keep order records for as long as needed for fulfilment, returns, tax, and accounting.
        Custom-order files are kept only as long as needed to complete the request.
      </p>

      <h2>Your choices</h2>
      <p>
        You may ask us to correct or delete personal information we hold about you, subject to
        records we must keep for orders and law. Contact us using the details below.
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
