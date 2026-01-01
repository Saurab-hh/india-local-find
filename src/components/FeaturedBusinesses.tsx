import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BusinessCard } from './BusinessCard';
import { businesses } from '@/data/mockData';

export function FeaturedBusinesses() {
  const featuredBusinesses = businesses.filter((b) => b.isFeatured).slice(0, 6);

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
          {featuredBusinesses.map((business, index) => (
            <div key={business.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <BusinessCard business={business} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
