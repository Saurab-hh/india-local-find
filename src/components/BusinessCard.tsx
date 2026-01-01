import { Link } from 'react-router-dom';
import { Star, MapPin, Phone, Clock, BadgeCheck, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Business } from '@/types';

interface BusinessCardProps {
  business: Business;
}

export function BusinessCard({ business }: BusinessCardProps) {
  return (
    <Card variant="interactive" className="overflow-hidden group">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={business.image}
          alt={business.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {business.isFeatured && (
            <Badge variant="accent" className="text-xs">Featured</Badge>
          )}
          {business.isVerified && (
            <Badge variant="success" className="text-xs flex items-center gap-1">
              <BadgeCheck className="w-3 h-3" />
              Verified
            </Badge>
          )}
        </div>

        {/* Rating */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <Badge variant="rating" className="flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" />
            {business.rating.toFixed(1)}
          </Badge>
          <span className="text-xs text-background/90">
            ({business.reviewCount} reviews)
          </span>
        </div>

        {/* Open Status */}
        {business.openNow !== undefined && (
          <div className="absolute top-3 right-3">
            <Badge variant={business.openNow ? 'success' : 'secondary'}>
              {business.openNow ? 'Open Now' : 'Closed'}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-5">
        {/* Category */}
        <p className="text-xs text-primary font-medium uppercase tracking-wide mb-2">
          {business.subcategory || business.category}
        </p>

        {/* Name */}
        <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors line-clamp-1">
          {business.name}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {business.description}
        </p>

        {/* Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 flex-shrink-0" />
            <span className="line-clamp-1">{business.address}, {business.city}</span>
          </div>
          {business.timings && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <span>{business.timings}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {business.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="hero-outline" size="sm" className="flex-1" asChild>
            <a href={`tel:${business.phone}`}>
              <Phone className="w-4 h-4" />
              Call
            </a>
          </Button>
          <Button variant="hero" size="sm" className="flex-1" asChild>
            <Link to={`/business/${business.id}`}>
              View Details
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
