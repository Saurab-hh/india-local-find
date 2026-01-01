import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  BadgeCheck, 
  Share2,
  Heart,
  ArrowLeft,
  ShoppingCart
} from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchBusiness, fetchProducts } from '@/lib/api';
import { BusinessWithCategory, ProductWithBusiness } from '@/types';

const BusinessDetail = () => {
  const { id } = useParams();
  const [business, setBusiness] = useState<BusinessWithCategory | null>(null);
  const [products, setProducts] = useState<ProductWithBusiness[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      try {
        const [businessData, productsData] = await Promise.all([
          fetchBusiness(id),
          fetchProducts({ businessId: id }),
        ]);
        setBusiness(businessData);
        setProducts(productsData);
      } catch (error) {
        console.error('Error loading business:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30">
          <Skeleton className="h-64 md:h-96 w-full" />
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <Skeleton className="h-48 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
              </div>
              <Skeleton className="h-96 rounded-xl" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Business Not Found</h1>
            <Button variant="hero" asChild>
              <Link to="/businesses">Browse Businesses</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const categoryName = business.categories?.name || 'Business';

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        {/* Hero Image */}
        <div className="relative h-64 md:h-96 overflow-hidden">
          <img
            src={business.image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800'}
            alt={business.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-transparent" />
          
          {/* Back Button */}
          <div className="absolute top-4 left-4">
            <Button variant="secondary" size="sm" asChild>
              <Link to="/businesses">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Link>
            </Button>
          </div>

          {/* Actions */}
          <div className="absolute top-4 right-4 flex gap-2">
            <Button variant="secondary" size="icon">
              <Heart className="w-4 h-4" />
            </Button>
            <Button variant="secondary" size="icon">
              <Share2 className="w-4 h-4" />
            </Button>
          </div>

          {/* Title Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
            <div className="container mx-auto">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {business.is_verified && (
                  <Badge variant="success" className="flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3" />
                    Verified
                  </Badge>
                )}
                {business.is_featured && (
                  <Badge variant="accent">Featured</Badge>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-background mb-2">
                {business.name}
              </h1>
              <p className="text-background/80 text-sm md:text-base">
                {business.subcategory || categoryName}
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* About */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="font-bold text-xl mb-4">About</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {business.description}
                  </p>
                  
                  {/* Tags */}
                  {business.tags && business.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-6">
                      {business.tags.map((tag) => (
                        <Badge key={tag} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Rating */}
              <Card>
                <CardContent className="p-6">
                  <h2 className="font-bold text-xl mb-4">Ratings & Reviews</h2>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-primary">{Number(business.rating).toFixed(1)}</div>
                      <div className="flex items-center gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.floor(Number(business.rating))
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {business.review_count} reviews
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Products */}
              {products.length > 0 && (
                <Card>
                  <CardContent className="p-6">
                    <h2 className="font-bold text-xl mb-6">Products & Services</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {products.map((product) => (
                        <div
                          key={product.id}
                          className="flex gap-4 p-4 rounded-xl border border-border hover:bg-muted/50 transition-colors"
                        >
                          <img
                            src={product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'}
                            alt={product.name}
                            className="w-20 h-20 rounded-lg object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">{product.name}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                              {product.description}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-primary">
                                {formatPrice(Number(product.price))}
                              </span>
                              <Badge variant={product.in_stock ? 'success' : 'secondary'}>
                                {product.in_stock ? 'In Stock' : 'Out of Stock'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact Card */}
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <h3 className="font-bold text-lg">Contact Information</h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium">Address</p>
                        <p className="text-sm text-muted-foreground">
                          {business.address}, {business.city}, {business.state} - {business.pincode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <a href={`tel:${business.phone}`} className="text-sm text-primary hover:underline">
                          {business.phone}
                        </a>
                      </div>
                    </div>

                    {business.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                          <p className="font-medium">Email</p>
                          <a href={`mailto:${business.email}`} className="text-sm text-primary hover:underline">
                            {business.email}
                          </a>
                        </div>
                      </div>
                    )}

                    {business.website && (
                      <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                          <p className="font-medium">Website</p>
                          <a href={business.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                            Visit Website
                          </a>
                        </div>
                      </div>
                    )}

                    {business.timings && (
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                          <p className="font-medium">Timings</p>
                          <p className="text-sm text-muted-foreground">{business.timings}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 space-y-3">
                    <Button variant="hero" className="w-full" asChild>
                      <a href={`tel:${business.phone}`}>
                        <Phone className="w-4 h-4" />
                        Call Now
                      </a>
                    </Button>
                    <Button variant="hero-outline" className="w-full">
                      <Mail className="w-4 h-4" />
                      Send Enquiry
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BusinessDetail;
