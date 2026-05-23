import HeroSlider from "@/components/home/HeroSlider";
import FeaturedCategories from "@/components/home/FeaturedCategories";
import ProductSection from "@/components/home/ProductSection";
import SaleBanners from "@/components/home/SaleBanners";
import InstagramFeed, { Newsletter } from "@/components/home/InstagramFeed";

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <FeaturedCategories />
      <ProductSection
        title="New Arrivals"
        viewAllHref="/shop?category=new-in"
        query={{ category: "new-in" }}
      />
      <SaleBanners />
      <ProductSection
        title="Featured Products"
        viewAllHref="/shop?featured=true"
        query={{ featured: "true" }}
      />
      <ProductSection
        title="Best Sellers"
        viewAllHref="/shop"
        query={{}}
      />
      <InstagramFeed />
      <Newsletter />
    </>
  );
}
