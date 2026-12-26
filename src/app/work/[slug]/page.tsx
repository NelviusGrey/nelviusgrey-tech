import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FinalCta } from "@/components/sections/final-cta";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { getWorkCase, SITE_URL, siteConfig, workCases, workProof } from "@/lib/constants";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { workDemos } from "@/lib/work-demos";

export function generateStaticParams() {
  return workCases.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkCase(slug);

  if (!item) {
    return {};
  }

  return createPageMetadata({
    title: workDemos[item.slug]?.seoTitle ?? item.title,
    description: item.summary,
    path: `/work/${item.slug}`,
    image: item.image,
    imageAlt: item.title,
  });
}

export default async function WorkCasePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getWorkCase(slug);

  if (!item) {
    notFound();
  }

  const demo = workDemos[item.slug];
  const caseStudySchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": absoluteUrl(`/work/${item.slug}#case-study`),
    name: item.title,
    description: item.summary,
    url: absoluteUrl(`/work/${item.slug}`),
    image: absoluteUrl(item.image),
    creator: { "@id": `${SITE_URL}/#organization`, "@type": "Organization", name: siteConfig.name },
    ...(demo ? { about: { "@type": "WebSite", name: item.title, url: demo.liveUrl }, video: demo.videos.map((video) => ({
      "@type": "VideoObject",
      name: video.title,
      description: video.description,
      thumbnailUrl: absoluteUrl(video.poster),
      contentUrl: absoluteUrl(video.src),
      uploadDate: demo.recordedAt,
      duration: video.duration,
      inLanguage: "en",
    })) } : {}),
  };

  const sections = [
    ["Context", item.context],
    ["Challenge", item.challenge],
    ["Approach", item.approach],
    ["System or product delivered", item.delivered],
    ["Lessons", item.lessons],
  ] as const;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(caseStudySchema).replace(/</g, "\\u003c") }} />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Work", href: "/work" }, { label: item.title }]} />
      <PageHeader eyebrow={item.category} title={item.title} description={item.summary} variant="gallery" />

      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[88rem]">
          <div className="mb-5 flex flex-wrap gap-2">
            <span className="border border-[color:var(--brand-green)]/30 bg-[color:var(--brand-green-soft)] px-3 py-2 text-xs font-semibold text-white">
              {workProof[item.slug]?.ownership ?? "Project"}
            </span>
            <span className="border border-white/10 bg-white/[0.035] px-3 py-2 text-xs text-white/64">
              {workProof[item.slug]?.status ?? "Project direction"}
            </span>
          </div>
          {demo && (
            <div className="mb-8 flex flex-wrap items-center gap-5">
              <a href={demo.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 border border-[color:var(--brand-green)] bg-[color:var(--brand-green-soft)] px-5 py-3 text-sm font-semibold text-white">
                Visit the live website <span aria-hidden="true">↗</span>
              </a>
              <span className="text-sm text-white/54">Launched 26 December 2026 · Recorded from the live site</span>
            </div>
          )}
          <div className="relative min-h-[34rem] overflow-hidden border border-white/10 bg-[#060806]">
            <Image
              src={item.image}
              alt={`${item.title} product interface`}
              fill
              sizes="100vw"
              unoptimized={"gallery" in item}
              priority
              className={`${
                "gallery" in item ? "object-contain opacity-100" : "object-cover opacity-[0.62]"
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030504] via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-2">
              {item.capabilities.map((capability) => (
                <span key={capability} className="rounded-md border border-white/10 bg-black/35 px-3 py-1 text-xs text-white/68 backdrop-blur">
                  {capability}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {demo && (
        <section className="px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="live-demo-title">
          <div className="mx-auto max-w-[88rem]">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[color:var(--brand-green)]">Live interactions</p>
            <h2 id="live-demo-title" className="mt-5 font-display text-4xl font-light text-white sm:text-6xl">See the website in motion.</h2>
            <p className="mt-5 max-w-3xl text-base leading-8 text-white/64">These silent screen recordings show the production website in use. Play the desktop tour or watch the mobile animation. The recordings include on-screen descriptions.</p>
            <div className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.3fr)]">
              {demo.videos.map((video) => (
                <figure key={video.src} className="min-w-0 overflow-hidden border border-white/10 bg-[#060806] p-2">
                  <video controls playsInline preload="none" poster={video.poster} aria-label={video.title} width={video.portrait ? 390 : 1440} height={video.portrait ? 844 : 900} className="h-auto max-h-[44rem] w-full bg-black object-contain">
                    <source src={video.src} type="video/mp4" />
                    <track kind="captions" src={video.captions} srcLang="en" label="Feature descriptions" default />
                    Your browser does not support this video. <a href={video.src}>Download the recording</a>.
                  </video>
                  <figcaption className="px-3 py-4">
                    <h3 className="text-base font-semibold text-white">{video.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-white/54">{video.description}</p>
                    <a href={video.src} download className="mt-3 inline-block text-sm text-[color:var(--brand-green)]">Download MP4</a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {"gallery" in item && item.gallery.length > 1 && (
        <section className="px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="interface-gallery-title">
          <div className="mx-auto max-w-[88rem]">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[color:var(--brand-green)]">Product evidence</p>
            <h2 id="interface-gallery-title" className="mt-5 max-w-4xl font-display text-4xl font-light text-white sm:text-6xl">The system, shown through its real interfaces.</h2>
            <div className="mt-10 grid gap-5 lg:grid-cols-2">
              {item.gallery.slice(1).map((shot) => (
                <figure key={shot.src} className="overflow-hidden border border-white/10 bg-[#060806] p-2">
                  <Image src={shot.src} alt={shot.alt} width={1900} height={1100} sizes="(max-width: 1024px) 100vw, 50vw" className="h-auto w-full object-contain" />
                  <figcaption className="px-3 py-3 text-sm text-white/48">{shot.alt}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-[72rem] gap-5">
          {sections.map(([title, body]) => (
            <article key={title} className="grid gap-5 border-t border-white/10 py-8 md:grid-cols-[16rem_1fr]">
              <h2 className="font-mono text-xs uppercase tracking-[0.24em] text-[color:var(--brand-green)]">
                {title}
              </h2>
              <p className="text-lg leading-9 text-white/68">{body}</p>
            </article>
          ))}
          <article className="grid gap-5 border-t border-white/10 py-8 md:grid-cols-[16rem_1fr]">
            <h2 className="font-mono text-xs uppercase tracking-[0.24em] text-[color:var(--brand-green)]">
              Technology used
            </h2>
            <div className="flex flex-wrap gap-2">
              {item.technology.map((technology) => (
                <span key={technology} className="rounded-md border border-white/10 bg-white/[0.035] px-3 py-2 text-sm text-white/64">
                  {technology}
                </span>
              ))}
            </div>
          </article>
          <div className="border-t border-white/10 pt-8">
            <Link prefetch={false} href="/work" className="text-sm font-semibold text-[color:var(--brand-green)]">
              Back to all work
            </Link>
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
