import { getHomepageData } from "@/lib/data/catalog";
import { Navbar } from "@/components/navigation/navbar";
import { HeroSection } from "@/components/home/hero-section";
import { TrustStrip } from "@/components/home/trust-strip";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { FeaturedProducts } from "@/components/home/featured-products";
import { SpecialDeals } from "@/components/home/special-deals";
import { NewArrivals } from "@/components/home/new-arrivals";
import { PopularStores } from "@/components/home/popular-stores";
import { FeaturedStores } from "@/components/home/featured-stores";
import { CustomerReviews } from "@/components/home/customer-reviews";
import { VendorCTA } from "@/components/home/vendor-cta";
import { Newsletter } from "@/components/home/newsletter";
import { Footer } from "@/components/footer/footer";

export const revalidate = 60;

export default async function Home() {
  const data = await getHomepageData();

  return (
    <div className="min-h-screen bg-africart-ivory">
      <Navbar />
      <main>
        <HeroSection products={data.featuredProducts.length > 0 ? data.featuredProducts : data.newArrivals} />
        <TrustStrip />
        <FeaturedCategories initialCategories={data.categories} />
        <FeaturedProducts initialProducts={data.featuredProducts} />
        <SpecialDeals />
        <NewArrivals categories={data.categories} products={data.newArrivals} />
        <PopularStores initialStores={data.popularStores} />
        <FeaturedStores stores={data.popularStores} />
        <CustomerReviews initialReviews={data.recentReviews} />
        <VendorCTA />
        <Newsletter />
      </main>
      <Footer />
    </div>
  );
}
