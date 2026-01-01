import { useState } from 'react';
import { Search, MapPin, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cities } from '@/data/mockData';

interface HeroSearchProps {
  onSearch: (query: string, city: string) => void;
}

export function HeroSearch({ onSearch }: HeroSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Bangalore');
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);

  const handleSearch = () => {
    onSearch(query, selectedCity);
  };

  return (
    <section className="relative py-20 md:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-hero opacity-10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--primary)/0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--accent)/0.1),transparent_50%)]" />
      
      <div className="container mx-auto px-4 relative">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Trusted by 50,000+ businesses across India
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight animate-slide-up">
            Find Local Businesses &{' '}
            <span className="text-gradient">Products Near You</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Discover the best local businesses, shops, restaurants, and services in your city. Connect with verified businesses instantly.
          </p>

          {/* Search Box */}
          <div className="bg-card rounded-2xl p-3 shadow-card-hover border border-border/50 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search businesses, products, or services..."
                  className="pl-12 h-14 border-0 bg-muted/50 focus:bg-background"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>

              {/* City Selector */}
              <div className="relative">
                <button
                  onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                  className="flex items-center gap-2 h-14 px-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors w-full md:w-48"
                >
                  <MapPin className="w-5 h-5 text-primary" />
                  <span className="flex-1 text-left font-medium">{selectedCity}</span>
                  <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${cityDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {cityDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-card rounded-xl shadow-lg border border-border max-h-60 overflow-y-auto z-50 animate-fade-in">
                    {cities.map((city) => (
                      <button
                        key={city}
                        onClick={() => {
                          setSelectedCity(city);
                          setCityDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-muted transition-colors ${
                          city === selectedCity ? 'bg-primary/10 text-primary' : ''
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search Button */}
              <Button variant="hero" size="xl" onClick={handleSearch} className="md:w-auto">
                <Search className="w-5 h-5" />
                Search
              </Button>
            </div>
          </div>

          {/* Popular Searches */}
          <div className="mt-8 flex flex-wrap justify-center gap-2 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <span className="text-sm text-muted-foreground">Popular:</span>
            {['Restaurants', 'Electronics', 'Hospitals', 'Car Service', 'Salons'].map((term) => (
              <button
                key={term}
                onClick={() => setQuery(term)}
                className="px-3 py-1.5 rounded-full bg-muted text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
