'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="max-w-xl mx-auto px-6 py-20 text-center"><h1 className="text-2xl font-bold">We couldn&apos;t load this page</h1><p className="my-4">Please try again. If the problem continues, contact the store.</p><button className="underline" onClick={reset}>Try again</button></section>;
}
