/*
 * Blog article — /blog/:slug
 *
 * Copy is English-only for now, unlike the rest of the site, which runs on the
 * six-language i18n table. The article body therefore comes from
 * src/data/blogPosts.ts and the interface labels below are English literals
 * rather than translation keys: a language switch would otherwise promise a
 * German article that does not exist.
 */
import { useEffect } from 'react';
import { Link, useRoute } from 'wouter';
import { ArrowLeft, ArrowRight, CalendarDays, Clock } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import { findPost, type BlogBlock } from '@/data/blogPosts';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-12-06" → "6 December 2026", without relying on the host locale. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** Only **bold** is supported; anything richer needs a new block kind. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function Block({ block }: { block: BlogBlock }) {
  switch (block.kind) {
    case 'h2':
      return (
        <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-foreground mt-12 mb-4 scroll-mt-28">
          {block.text}
        </h2>
      );
    case 'p':
      return (
        <p className="text-lg leading-relaxed text-muted-foreground mb-5">
          <Inline text={block.text} />
        </p>
      );
    case 'ul':
      return (
        <ul className="space-y-3 mb-6 pl-1">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-lg leading-relaxed text-muted-foreground">
              <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-forest/60" />
              <span><Inline text={item} /></span>
            </li>
          ))}
        </ul>
      );
    case 'ol':
      return (
        <ol className="space-y-4 mb-6">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-lg leading-relaxed text-muted-foreground">
              <span className="font-heading font-semibold text-forest shrink-0 tabular-nums">{i + 1}.</span>
              <span><Inline text={item} /></span>
            </li>
          ))}
        </ol>
      );
    case 'note':
      return (
        <aside className="my-8 border-l-4 border-forest bg-sage/50 px-5 py-4 rounded-r-lg">
          <p className="text-base leading-relaxed text-foreground/80">
            <Inline text={block.text} />
          </p>
        </aside>
      );
    case 'table':
      return (
        <div className="my-8 overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left text-base">
            <thead className="bg-sage/60">
              <tr>
                {block.head.map((cell, i) => (
                  <th key={i} className="px-4 py-3 font-heading font-semibold text-foreground whitespace-nowrap">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r} className="border-t border-gray-200 align-top">
                  {row.map((cell, c) => (
                    <td
                      key={c}
                      className={`px-4 py-3 ${c === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
                    >
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return null;
  }
}

export default function BlogPost() {
  const [, params] = useRoute('/blog/:slug');
  const slug = params?.slug ?? '';
  const post = findPost(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Article not found</h1>
          <Link href="/blog" className="text-forest hover:underline inline-flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> All articles
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <Link
            href="/blog"
            className="text-forest hover:text-forest/80 inline-flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> All articles
          </Link>
          <Link
            href="/#contact"
            className="bg-forest text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-forest/90 transition-colors"
          >
            Request a quotation
          </Link>
        </div>
      </div>

      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: post.kicker },
        ]}
      />

      <article className="container py-12 lg:py-16">
        <header className="max-w-3xl mb-10">
          <span className="text-sm font-medium text-forest uppercase tracking-wider">
            {post.kicker}
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-foreground mt-3 mb-5 leading-tight">
            {post.title}
          </h1>
          <p className="text-xl leading-relaxed text-muted-foreground mb-6">
            {post.standfirst}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground border-t border-gray-200 pt-5">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              <time dateTime={post.published}>{formatDate(post.published)}</time>
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4" aria-hidden="true" />
              {post.readingMinutes} min read
            </span>
            <span>ISCO GmbH, Frankfurt am Main</span>
          </div>
        </header>

        <div className="max-w-3xl">
          {post.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </div>

        <div className="max-w-3xl mt-14 rounded-2xl bg-forest text-white p-8 lg:p-10">
          <h2 className="font-heading font-semibold text-2xl mb-3">Ask for a boiler quotation</h2>
          <p className="text-white/80 leading-relaxed mb-6">
            Tell us your market, the outputs you need and the build you want to price, and we will
            send the technical file, the spare parts list and a quotation against your volumes.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/#contact"
              className="inline-flex items-center gap-2 bg-white text-forest px-6 py-3 rounded-full font-medium hover:bg-cream transition-colors"
            >
              Contact sales <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/#hvac"
              className="inline-flex items-center gap-2 border border-white/40 px-6 py-3 rounded-full font-medium hover:bg-white/10 transition-colors"
            >
              Boiler range
            </Link>
          </div>
        </div>

        <div className="max-w-3xl mt-10">
          <Link href="/blog" className="text-forest hover:underline inline-flex items-center gap-2 text-sm font-medium">
            <ArrowLeft className="w-4 h-4" /> All articles
          </Link>
        </div>
      </article>
    </div>
  );
}
