import { PiEnvelopeSimpleLight, PiInstagramLogoLight, PiMapPinLight, PiPhoneLight, PiClockLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { shopConfig } from "@/lib/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { RevealText } from "@/components/ui/RevealText";
import { ContactForm } from "@/components/contact/ContactForm";
import { Map } from "@/components/contact/Map";

const t = sq.contact;
const c = shopConfig.contact;

/** /kontakt: ContactForm + contact details + Map. */
export function ContactPage() {
  const details = [
    { icon: PiEnvelopeSimpleLight, label: t.details.email, value: c.email, href: `mailto:${c.email}` },
    { icon: PiPhoneLight, label: t.details.phone, value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    { icon: PiMapPinLight, label: t.details.address, value: c.address },
    { icon: PiInstagramLogoLight, label: t.details.instagram, value: `@${c.instagram}`, href: c.instagramUrl, external: true },
  ];

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} titleAccent={t.titleAccent} intro={t.intro} />

      <div className="container-site pb-16 lg:pb-24">
        <div className="grid gap-14 border-t border-brand-burgundy/15 pt-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20 lg:pt-16">
          <Reveal as="section" className="min-w-0">
            <RevealText as="h2" text={t.form.heading} className="mb-8 text-[1.75rem] leading-tight lg:text-[2.125rem]" />
            <ContactForm />
          </Reveal>

          <Reveal as="section" delay={0.1} className="lg:pt-2">
            <h2 className="eyebrow text-[1rem] text-brand-mauve">{t.details.heading}</h2>
            <ul className="mt-6 space-y-6">
              {details.map(({ icon: Icon, label, value, href, external }) => (
                <li key={label} className="flex gap-4">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-mauve" aria-hidden />
                  <div>
                    <p className="text-[1rem] tracking-[0.08em] text-brand-mauve uppercase">{label}</p>
                    <p className="mt-1 text-[1.25rem]">
                      {href ? (
                        <a href={href} className="link-underline" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </p>
                  </div>
                </li>
              ))}
              <li className="flex gap-4">
                <PiClockLight className="mt-0.5 h-5 w-5 shrink-0 text-brand-mauve" aria-hidden />
                <div>
                  <p className="text-[1rem] tracking-[0.08em] text-brand-mauve uppercase">{t.details.hours}</p>
                  {t.details.hoursValue.map((line) => (
                    <p key={line} className="mt-1 text-[1.25rem]">
                      {line}
                    </p>
                  ))}
                </div>
              </li>
            </ul>
          </Reveal>
        </div>
      </div>

      <section aria-label={t.map.heading} className="rise-on-view pb-20 lg:px-14 lg:pb-28">
        <Map />
      </section>
    </>
  );
}
