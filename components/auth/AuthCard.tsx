import { Bow } from "@/components/brand/Logo";
import { Reveal } from "@/components/ui/Reveal";

/** Centered narrow card for the auth pages. */
export function AuthCard({ title, intro, children, wide }: { title: string; intro?: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="container-site py-14 lg:py-20">
      <Reveal immediate className={`mx-auto ${wide ? "max-w-[34rem]" : "max-w-[28rem]"}`}>
        <div className="text-center">
          <Bow className="mx-auto h-7 w-auto fill-brand-rose" />
          <h1 className="mt-5 text-[2rem] leading-tight lg:text-[2.5rem]">{title}</h1>
          {intro && <p className="mt-4 text-[0.9375rem] leading-relaxed text-brand-mauve">{intro}</p>}
        </div>
        <div className="mt-10">{children}</div>
      </Reveal>
    </div>
  );
}
