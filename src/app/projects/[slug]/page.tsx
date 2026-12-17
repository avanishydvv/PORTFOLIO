import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailView } from "@/components/projects/ProjectDetailView";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";
import { getVisibleProjects } from "@/lib/projects";
import { buildProjectJsonLd, serializeJsonLd, SITE_URL } from "@/lib/seo";
import { getPublicProjectBySlug } from "@/lib/services/portfolioReader";

export const dynamic = "force-dynamic";

interface ProjectPageParams {
  slug: string;
}

export function generateStaticParams(): ProjectPageParams[] {
  return getVisibleProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ProjectPageParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await getPublicProjectBySlug(slug);

  if (!project) {
    return {
      title: `Project Not Found — ${PORTFOLIO_PROFILE.name}`,
      robots: { index: false, follow: false },
    };
  }

  const title = `${project.title} — ${project.fullTitle} | ${PORTFOLIO_PROFILE.name}`;
  const description = project.shortDescription;
  const canonicalUrl = `${SITE_URL}/projects/${project.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<ProjectPageParams>;
}) {
  const { slug } = await params;
  const { project, related } = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const jsonLd = serializeJsonLd(buildProjectJsonLd(project));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      <ProjectDetailView project={project} relatedProjects={related} />
    </>
  );
}
