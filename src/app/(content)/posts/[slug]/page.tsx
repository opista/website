import { Metadata } from "next";
import { notFound } from "next/navigation";

import { BackToTop } from "@/components/back-to-top";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Heading } from "@/components/heading";
import { ArticleJsonLd } from "@/components/json-ld";
import { PostBody } from "@/components/post-body";
import { ReadingTime } from "@/components/reading-time";
import { BASE_SITE_URL } from "@/constant";
import { formatDate } from "@/lib/format-date";
import { getAllPageSlugs, getPageContentBySlug } from "@/lib/pages";

type PostPageParams = {
  slug: string;
};

export function generateStaticParams() {
  return getAllPageSlugs("posts");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PostPageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPageContentBySlug("posts", slug);

  if (!page) {
    return {};
  }

  const title = page.metaTitle ?? page.title;
  const description = page.metaDescription ?? page.description;
  const url = `${BASE_SITE_URL}/posts/${page.slug}`;

  return {
    alternates: {
      canonical: url,
    },
    description,
    openGraph: {
      description,
      modifiedTime: page.modifiedAt.toISOString(),
      publishedTime: page.createdAt.toISOString(),
      title,
      type: "article",
      url,
    },
    title: page.metaTitle ?? `${page.title} - OPISTA`,
    twitter: {
      card: "summary_large_image",
      description,
      title,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<PostPageParams> }) {
  const { slug } = await params;
  const page = await getPageContentBySlug("posts", slug);

  if (!page) {
    return notFound();
  }

  const pageWasUpdated = page.createdAt.getTime() !== page.modifiedAt.getTime();

  return (
    <article className="prose prose-invert">
      <ArticleJsonLd
        dateModified={page.modifiedAt.toISOString()}
        datePublished={page.createdAt.toISOString()}
        description={page.description}
        title={page.title}
        url={`${BASE_SITE_URL}/posts/${page.slug}`}
      />
      <Breadcrumbs items={[{ href: "/posts", label: "Posts" }, { label: page.title }]} />
      <Heading className="mb-0" level="h1">
        {page.title}
      </Heading>

      <div className="mb-8">
      <p className="text-xs m-0!" title={formatDate(page.createdAt, { time: true })}>
        First posted: {formatDate(page.createdAt)} • <ReadingTime minutes={page.readingTime} />
      </p>
      {pageWasUpdated && (
        <p className="text-xs m-0!" title={formatDate(page.modifiedAt, { time: true })}>
          Last updated: {formatDate(page.modifiedAt)}
        </p>
      )}
      </div>
      <PostBody page={page} />
      <BackToTop />
    </article>
  );
}
