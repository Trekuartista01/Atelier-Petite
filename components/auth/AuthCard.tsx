import { Bow } from "@/components/brand/Logo";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";

/** Centered narrow card for the auth pages. */
export function AuthCard({ title, intro, children, wide }: { title: string; intro?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="container-site py-14 lg:py-20">
      <Reveal immediate className={`mx-auto ${wide ? "max-w-[34rem]" : "max-w-[28rem]"}`}>
        <div className="text-center">
          <Bow className="mx-auto h-7 w-auto fill-brand-rose" />
          <RevealText as="h1" text={title} className="mt-5 text-[2.125rem] leading-tight lg:text-[2.75rem]" />
          {intro && <RevealText text={intro} delay={0.2} className="mt-4 text-[1.25rem] leading-relaxed text-brand-mauve" />}
        </div>
        <div className="mt-10">{children}</div>
      </Reveal>
    </div>
  );
}
