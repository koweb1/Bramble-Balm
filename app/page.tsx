import BottleHost from "@/components/sections/BottleHost";
import HomeLineup from "@/components/sections/HomeLineup";
import HomeStory from "@/components/sections/HomeStory";
import { getActiveProducts } from "@/services/products";
import { formatNaira } from "@/utils/money";
import { HERO_SLUG } from "@/utils/products";

export default async function Home() {
  const products = await getActiveProducts();
  const hero = products.find((product) => product.slug === HERO_SLUG);

  return (
    <>
      <HomeStory price={hero ? formatNaira(hero.price) : undefined} />
      <BottleHost>
        <HomeLineup products={products} />
      </BottleHost>
    </>
  );
}
