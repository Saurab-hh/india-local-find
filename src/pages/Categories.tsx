import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  UtensilsCrossed, 
  ShoppingBag, 
  Heart, 
  GraduationCap, 
  Wrench, 
  Smartphone, 
  Car, 
  Building2,
  ArrowRight 
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchCategoriesWithCount } from '@/lib/api';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  UtensilsCrossed,
  ShoppingBag,
  Heart,
  GraduationCap,
  Wrench,
  Smartphone,
  Car,
  Building2,
};

const Categories = () => {
  const [categories, setCategories] = useState<{ id: string; name: string; icon: string; color: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchCategoriesWithCount();
        setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        {/* Page Header */}
        <div className="bg-background border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              All Categories
            </h1>
            <p className="text-muted-foreground">
              Browse businesses by category
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-56 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categories.map((category, index) => {
                const Icon = iconMap[category.icon] || ShoppingBag;
                return (
                  <Link
                    key={category.id}
                    to={`/businesses?category=${category.id}`}
                    className="group animate-slide-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <Card variant="interactive" className="h-full">
                      <CardContent className="p-8 flex flex-col items-center text-center">
                        <div className={`w-20 h-20 rounded-2xl ${category.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                          <Icon className="w-10 h-10 text-white" />
                        </div>
                        <h3 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">
                          {category.name}
                        </h3>
                        <p className="text-muted-foreground mb-4">
                          {category.count.toLocaleString()} listings
                        </p>
                        <div className="flex items-center gap-2 text-primary font-medium">
                          Browse
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Categories;
