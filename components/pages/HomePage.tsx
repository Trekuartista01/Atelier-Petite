import { getBanners, getFeaturedCollection, getProducts } from "@/lib/data";
import { routes } from "@/lib/routes";
import { Banner } from "@/components/home/Banner";
import { Welcome } from "@/components/home/Welcome";
import { CollectionSplit } from "@/components/home/CollectionSplit";
import { FestiveEdit } from "@/components/home/FestiveEdit";
import { CraftDetails } from "@/components/home/CraftDetails";
import { HomeCta } from "@/components/home/HomeCta";

/** Ballina: stacked full-width sections from design v4, ending in a CTA. The footer comes from the layout. */
export async function HomePage() {
  const [[hero], featured, newest] = await Promise.all([getBanners("home_hero"), getFeaturedCollection(), getProducts({ limit: 3 })]);

  return (
    <>
      {hero && <Banner banner={hero} />}
      <Welcome id="mire-se-vini" />
      <CollectionSplit />
      {newest.length > 0 && <FestiveEdit products={newest} eyebrow={featured?.eyebrow} href={featured ? routes.collection(featured.slug) : routes.shop} />}
      <CraftDetails />
      <HomeCta />
    </>
  );
}
