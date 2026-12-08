import type { Metadata } from "next";
import { getInnerTitle, ScienceNewsInnerPage } from "@/components/sites/sciencenews/InnerPages";

type RouteProps = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const title = await getInnerTitle(slug);
  return { title: `${title} | Science News` };
}

export default async function InnerPage({ params, searchParams }: RouteProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  return <ScienceNewsInnerPage segments={slug} searchParams={query} />;
}
