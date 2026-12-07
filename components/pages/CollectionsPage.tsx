import { sq } from "@/content/sq";
import { getCollections } from "@/lib/data";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CollectionCard } from "@/components/collections/CollectionCard";

/** /koleksionet: all collections, editorial cards. */
export async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <>
      <PageHeader eyebrow={sq.collections.eyebrow} title={sq.collections.title} intro={sq.collections.intro} />
      <div className="container-site pb-20 lg:pb-28">
        {collections.length === 0 && <p className="py-16 text-center text-brand-mauve">{sq.collections.noneYet}</p>}
        <ul className="grid gap-x-6 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {collections.map((c, i) => (
            <Reveal as="li" key={c.id} delay={i * 0.1}>
              <CollectionCard collection={c} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
            </Reveal>
          ))}
        </ul>
      </div>
    </>
  );
}
