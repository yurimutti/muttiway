import { buttonVariants } from "@acme/ui/components/button";

const PRODUCT_URL = process.env["NEXT_PUBLIC_WEB_URL"] ?? "http://localhost:5173";

export function LandingPage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-6 p-6 py-24">
      <h1 className="text-4xl font-semibold">acme</h1>
      <p className="text-muted-foreground">One sentence: what this does, and for whom.</p>
      <a className={buttonVariants()} href={PRODUCT_URL}>
        Open the app
      </a>
    </main>
  );
}
