import type { Metadata } from "next";
import Link from "next/link";

import { FinalCta } from "@/components/sections/final-cta";
import { ProjectExhibition } from "@/components/sections/project-exhibition";
import { PageHeader } from "@/components/ui/page-header";
import { createPageMetadata } from "@/lib/seo";
import { workCases } from "@/lib/constants";

export const metadata: Metadata = createPageMetadata({
  title: "Work",
  description:
    "Selected work and internal product concepts from NelviusGrey Tech across digital products, data systems, automation and web experiences.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Work"
        title="Selected work and solution concepts, presented with honest context."
        description="A filterable index of product directions, data systems, social-impact systems, business tools and web experiences."
        variant="gallery"
      />

      <section className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[88rem]">
          <ProjectExhibition />
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="case-study-index">
        <div className="mx-auto max-w-[88rem]">
          <h2 id="case-study-index" className="font-display text-3xl font-light text-white">Browse every case study</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workCases.map((item) => (
              <Link key={item.slug} href={`/work/${item.slug}`} className="border border-white/10 bg-white/[0.025] p-6 transition hover:border-[color:var(--brand-green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--brand-green)]">
                <p className="text-xs uppercase tracking-widest text-[color:var(--brand-green)]">{item.category}</p>
                <h3 className="mt-3 text-xl text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/54">{item.summary}</p>
                <span className="mt-5 inline-block text-sm font-semibold text-[color:var(--brand-green)]">Read case study <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
