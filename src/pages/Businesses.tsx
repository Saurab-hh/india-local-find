import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Star, BadgeCheck } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BusinessCard } from '@/components/BusinessCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchBusinesses, fetchCategories, cities } from '@/lib/api';
import { BusinessWithCategory, DbCategory } from '@/types';

const Businesses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [businesses, setBusinesses] = useState<BusinessWithCategory[]>([]);
  const [categories, setCategories] = useState<DbCategory[]>([]);

  // Get initial values from URL
  const initialQuery = searchParams.get('q') || '';
  const initialCity = searchParams.get('city') || '';
  const initialCategory = searchParams.get('category') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'name' | 'reviews'>('rating');

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await fetchCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    async function loadBusinesses() {
      setLoading(true);
      try {
        const data = await fetchBusinesses({
          query: searchQuery || undefined,
          city: selectedCity || undefined,
          categoryId: selectedCategory || undefined,
          minRating: minRating || undefined,
          verified: verifiedOnly || undefined,
          sortBy,
        });
        setBusinesses(data);
      } catch (error) {
        console.error('Error loading businesses:', error);
      } finally {
        setLoading(false);
      }
    }
    loadBusinesses();
  }, [searchQuery, selectedCity, selectedCategory, minRating, verifiedOnly, sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCity('');
    setSelectedCategory('');
    setMinRating(null);
    setVerifiedOnly(false);
    setSearchParams({});
  };

  const hasActiveFilters = searchQuery || selectedCity || selectedCategory || minRating || verifiedOnly;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        {/* Page Header */}
        <div className="bg-background border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Explore Businesses
            </h1>
            <p className="text-muted-foreground">
              {businesses.length} businesses found
              {selectedCity && ` in ${selectedCity}`}
              {selectedCategory && ` • ${categories.find((c) => c.id === selectedCategory)?.name}`}
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <aside className={`lg:w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <div className="bg-card rounded-xl border border-border p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg">Filters</h3>
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      Clear All
                    </Button>
                  )}
                </div>

                {/* Search */}
                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Search businesses..."
                      className="pl-10 h-11"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                {/* City */}
                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">City</label>
                  <select
                    className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                  >
                    <option value="">All Cities</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                {/* Category */}
                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <select
                    className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Minimum Rating */}
                <div className="mb-6">
                  <label className="text-sm font-medium mb-2 block">Minimum Rating</label>
                  <div className="flex gap-2">
                    {[4, 3, 2, 1].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setMinRating(minRating === rating ? null : rating)}
                        className={`flex-1 h-10 rounded-lg border flex items-center justify-center gap-1 text-sm transition-colors ${
                          minRating === rating
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'border-input hover:bg-muted'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        {rating}+
                      </button>
                    ))}
                  </div>
                </div>

                {/* Verified Only */}
                <div className="mb-6">
                  <button
                    onClick={() => setVerifiedOnly(!verifiedOnly)}
                    className={`w-full h-11 rounded-xl border flex items-center justify-center gap-2 text-sm font-medium transition-colors ${
                      verifiedOnly
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-input hover:bg-muted'
                    }`}
                  >
                    <BadgeCheck className="w-4 h-4" />
                    Verified Only
                  </button>
                </div>

                {/* Sort By */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Sort By</label>
                  <select
                    className="w-full h-11 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'rating' | 'name' | 'reviews')}
                  >
                    <option value="rating">Highest Rated</option>
                    <option value="reviews">Most Reviews</option>
                    <option value="name">Name (A-Z)</option>
                  </select>
                </div>
              </div>
            </aside>

            {/* Results */}
            <div className="flex-1">
              {/* Mobile Filter Toggle */}
              <div className="lg:hidden mb-6 flex gap-3">
                <Button
                  variant="hero-outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex-1"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {showFilters ? 'Hide Filters' : 'Show Filters'}
                </Button>
              </div>

              {/* Active Filters */}
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {searchQuery && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1.5">
                      Search: {searchQuery}
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                    </Badge>
                  )}
                  {selectedCity && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1.5">
                      City: {selectedCity}
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCity('')} />
                    </Badge>
                  )}
                  {selectedCategory && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1.5">
                      {categories.find((c) => c.id === selectedCategory)?.name}
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategory('')} />
                    </Badge>
                  )}
                  {minRating && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1.5">
                      {minRating}+ Stars
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setMinRating(null)} />
                    </Badge>
                  )}
                  {verifiedOnly && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1.5">
                      Verified Only
                      <X className="w-3 h-3 cursor-pointer" onClick={() => setVerifiedOnly(false)} />
                    </Badge>
                  )}
                </div>
              )}

              {/* Loading State */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-96 rounded-xl" />
                  ))}
                </div>
              ) : businesses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {businesses.map((business) => (
                    <BusinessCard key={business.id} business={business} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-card rounded-xl border border-border">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-bold text-xl mb-2">No businesses found</h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your filters or search terms
                  </p>
                  <Button variant="hero" onClick={clearFilters}>
                    Clear All Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Businesses;
