import { getStaticPage } from "@/lib/data/catalog";

interface StaticPageViewProps {
  slug: string;
  extra?: React.ReactNode;
}

export async function StaticPageView({ slug, extra }: StaticPageViewProps) {
  const page = await getStaticPage(slug);

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-cream-card border border-olive-border rounded p-6">
          <h1 className="font-serif text-xl font-semibold">Page Not Found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 py-6">
      <article className="bg-cream-card border border-olive-border rounded p-5 sm:p-6 space-y-4">
        <h1 className="font-serif text-xl sm:text-2xl font-semibold text-olive-text border-b border-olive-border pb-2">
          {page.title}
        </h1>
        <div className="text-xs sm:text-sm text-olive-text leading-relaxed whitespace-pre-line">
          {page.content}
        </div>
        {extra}
      </article>
    </div>
  );
}
