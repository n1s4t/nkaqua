export const metadata = { title: 'Privacy | NK Aqua' };

export default function PrivacyPage() {
  return <article className="max-w-3xl mx-auto px-6 py-16 space-y-6 text-foreground">
    <h1 className="text-3xl font-bold">Privacy</h1>
    <p>NK Aqua uses Supabase to provide account sign-in and store product information. When you register, your email and authentication information are processed by Supabase. Authentication cookies keep you signed in.</p>
    <h2 className="text-xl font-semibold">Your browser</h2>
    <p>Your cart and theme preference are saved in this browser. Clearing site data removes those preferences. Cart prices are estimates; the store confirms availability, delivery charges, and the final amount before an order is accepted.</p>
    <h2 className="text-xl font-semibold">Orders and external services</h2>
    <p>Checkout opens a WhatsApp message for you to review and send. Opening WhatsApp does not place or pay for an order. Information you send there is handled under WhatsApp&apos;s policies. Product images may be served by Supabase or other image providers, which receive the requests needed to display them. Vercel hosts this website and processes operational request logs.</p>
    <h2 className="text-xl font-semibold">Site analytics</h2>
    <p>Vercel Web Analytics measures visits on public pages. We exclude account, cart, and administration pages, and remove query parameters before sending page URLs.</p>
    <h2 className="text-xl font-semibold">Questions or account removal</h2>
    <p>Contact the store through the <a className="underline" href="/contact">contact page</a> for questions about your information or to request removal of your account.</p>
  </article>;
}
