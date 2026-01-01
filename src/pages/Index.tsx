import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HeroSearch } from '@/components/HeroSearch';
import { CategoryGrid } from '@/components/CategoryGrid';
import { FeaturedBusinesses } from '@/components/FeaturedBusinesses';
import { ProductShowcase } from '@/components/ProductShowcase';
import { StatsSection } from '@/components/StatsSection';
import { CTASection } from '@/components/CTASection';

const Index = () => {
  const navigate = useNavigate();

  const handleSearch = (query: string, city: string) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (city) params.set('city', city);
    navigate(`/businesses?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <HeroSearch onSearch={handleSearch} />
        <CategoryGrid />
        <FeaturedBusinesses />
        <StatsSection />
        <ProductShowcase />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
