import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BusinessCard } from './BusinessCard';
import { fetchBusinesses } from '@/lib/api';
import { BusinessWithCategory } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export function FeaturedBusinesses() {
  const [businesses, setBusinesses] = useState<BusinessWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchBusinesses({ featured: true, limit: 6 });
        setBusinesses(data);
      } catch (error) {
        console.error('Error loading featured businesses:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Featured Businesses</h2>
              <p className="text-muted-foreground">Top-rated and verified businesses handpicked for you</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-96 rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (businesses.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Businesses</h2>
            <p className="text-muted-foreground mb-6">
              No featured businesses yet. Be the first to list yours!
            </p>
            <Link 
              to="/auth" 
              className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all"
            >
              List Your Business
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              Featured Businesses
            </h2>
            <p className="text-muted-foreground">
              Top-rated and verified businesses handpicked for you
            </p>
          </div>
          <Link 
            to="/businesses" 
            className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all"
          >
            View All Businesses
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.map((business, index) => (
            <div key={business.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <BusinessCard business={business} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
