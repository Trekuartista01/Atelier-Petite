import { sq } from "@/content/sq";
import { getCollections } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CollectionCard } from "@/components/collections/CollectionCard";

/** /koleksionet: all collections, editorial cards. */
export async function CollectionsPage() {
  const collections = await getCollections();
  // Three or more: a full-width row of three. Fewer: two wider cards, centred on the page.
  const few = collections.length < 3;

  return (
    <>
      <PageHeader eyebrow={sq.collections.eyebrow} title={sq.collections.title} intro={sq.collections.intro} />
      <div className="container-site pb-20 lg:pb-28">
        {collections.length === 0 && <p className="py-16 text-center text-brand-mauve">{sq.collections.noneYet}</p>}
        <ul
          className={
            few
              ? "mx-auto grid max-w-[64rem] gap-x-8 gap-y-16 md:grid-cols-2 lg:gap-x-14 xl:max-w-[72rem] xl:gap-x-20"
              : "grid gap-x-6 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8"
          }
        >
          {collections.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.1}>
              <CollectionCard
                collection={c}
                sizes={few ? "(min-width: 1280px) 34rem, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"}
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </>
  );
}
