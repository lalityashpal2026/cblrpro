import type { ReactNode } from "react";

// The navy + amber band used at the top of every inner page (same as the home page hero).
export default function PageHero({
  tag,
  title,
  accent,
  children,
}: {
  tag?: string;
  title: string;
  accent?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {tag && (
            <span className="mb-4 inline-block rounded-full bg-brand-500/20 px-3.5 py-[5px] text-[0.85rem] font-semibold text-brand-500">
              {tag}
            </span>
          )}
          <h1 className="text-3xl font-normal leading-[1.15] sm:text-[2.6rem]">
            {title}
            {accent && <> <span className="text-brand-500">{accent}</span></>}
          </h1>
          {children && <p className="mt-4 text-[1.05rem] leading-relaxed text-slate-300">{children}</p>}
        </div>
      </div>
    </section>
  );
}
