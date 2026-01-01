import { TrendingUp, Users, Building2, MapPin } from 'lucide-react';

const stats = [
  { icon: Building2, value: '50,000+', label: 'Businesses Listed' },
  { icon: Users, value: '2M+', label: 'Monthly Users' },
  { icon: MapPin, value: '500+', label: 'Cities Covered' },
  { icon: TrendingUp, value: '10M+', label: 'Searches Monthly' },
];

export function StatsSection() {
  return (
    <section className="py-16 bg-gradient-hero text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div 
                key={stat.label} 
                className="text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-background/10 mb-4">
                  <Icon className="w-7 h-7" />
                </div>
                <div className="text-3xl md:text-4xl font-extrabold mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-primary-foreground/80">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
