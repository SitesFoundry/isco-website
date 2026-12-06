/*
 * Blog index — /blog
 *
 * English-only interface, like the articles themselves (see BlogPost.tsx).
 * Cards are driven by sortedPosts(), so publishing a post is one data entry in
 * src/data/blogPosts.ts and nothing here changes.
 */
import { useEffect } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, ArrowRight, CalendarDays, Clock } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import { sortedPosts } from '@/data/blogPosts';
import { formatDate } from '@/pages/BlogPost';

export default function BlogIndex() {
  const posts = sortedPosts();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="container py-3 flex items-center justify-between">
          <Link
            href="/"
            className="text-forest hover:text-forest/80 inline-flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Home
          </Link>
          <Link
            href="/#contact"
            className="bg-forest text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-forest/90 transition-colors"
          >
            Request a quotation
          </Link>
        </div>
      </div>

      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]} />

      <section className="py-12 lg:py-16">
        <div className="container max-w-3xl">
          <span className="text-sm font-medium text-forest uppercase tracking-wider">
            Buying notes
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-foreground mt-3 mb-4">
            What distributors should check before they commit
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Short, practical pieces on sourcing solar modules, inverters and gas boilers in Europe:
            what the certificate actually covers, what the warranty actually pays for, and what the
            container actually costs.
          </p>
        </div>
      </section>

      <section className="pb-20">
        <div className="container max-w-3xl">
          <ul className="space-y-6">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group block rounded-2xl border border-gray-200 bg-white p-6 lg:p-8 transition-all hover:border-forest/30 hover:shadow-sm"
                >
                  <span className="text-xs font-medium text-forest uppercase tracking-wider">
                    {post.kicker}
                  </span>
                  <h2 className="font-heading font-semibold text-xl sm:text-2xl text-foreground mt-2 mb-3 group-hover:text-forest transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">{post.description}</p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      <time dateTime={post.published}>{formatDate(post.published)}</time>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      {post.readingMinutes} min read
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-forest font-medium">
                      Read <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
