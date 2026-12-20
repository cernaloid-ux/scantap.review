import { currentLocale } from "@/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";
import { ArticleReader } from "@/components/blog/article-reader";
import { BLOG_ARTICLES } from "@/data/articles";

export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ articleSlug: article.slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ articleSlug: string }>;
}): Promise<Metadata> {
  const { articleSlug } = await props.params;
  const found = BLOG_ARTICLES.find((a) => a.slug === articleSlug);
  if (!found) {
    return { title: "Статья не найдена" };
  }
  const locale = await currentLocale();
  return {
    title: found.title[locale],
    description: found.excerpt[locale],
  };
}

export default async function BlogArticlePage(props: {
  params: Promise<{ articleSlug: string }>;
}) {
  const { articleSlug } = await props.params;
  const article = BLOG_ARTICLES.find((a) => a.slug === articleSlug);

  if (!article) {
    notFound();
  }

  const related = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(
    0,
    2
  );

  return <ArticleReader article={article} related={related} />;
}
