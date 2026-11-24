import { getBanners, getFeaturedCollection, getProducts } from "@/lib/data";
import { Banner } from "@/components/home/Banner";
import { Welcome } from "@/components/home/Welcome";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedCollection } from "@/components/home/FeaturedCollection";
import { CraftDetails } from "@/components/home/CraftDetails";
import { AboutUsOnHomePage } from "@/components/home/AboutUsOnHomePage";

/** Ballina: stacked full-width sections from design v3. The footer comes from the layout. */
export async function HomePage() {
  const [[hero], featured] = await Promise.all([getBanners("home_hero"), getFeaturedCollection()]);
  const featuredProducts = featured ? await getProducts({ collection: featured.slug }) : [];

  return (
    <>
      {hero && <Banner banner={hero} nextSectionId="mire-se-vini" />}
      <Welcome id="mire-se-vini" />
      <CategoryShowcase />
      {featured && <FeaturedCollection collection={featured} productCount={featuredProducts.length} />}
      <CraftDetails />
      <AboutUsOnHomePage />
    </>
  );
}
