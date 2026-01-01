import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUpload } from '@/components/ImageUpload';
import { fetchCategories, createBusiness, updateBusiness, cities } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { BusinessWithCategory, DbCategory } from '@/types';

const businessSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  category_id: z.string().min(1, 'Please select a category'),
  subcategory: z.string().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  address: z.string().min(5, 'Address is required').max(200),
  city: z.string().min(1, 'Please select a city'),
  state: z.string().min(2, 'State is required').max(50),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  phone: z.string().regex(/^[\d\s+\-()]{10,15}$/, 'Please enter a valid phone number'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  timings: z.string().optional(),
});

interface BusinessFormProps {
  business?: BusinessWithCategory | null;
  onClose: () => void;
  onSave: () => void;
}

export function BusinessForm({ business, onClose, onSave }: BusinessFormProps) {
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { user } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: business?.name || '',
    category_id: business?.category_id || '',
    subcategory: business?.subcategory || '',
    description: business?.description || '',
    address: business?.address || '',
    city: business?.city || '',
    state: business?.state || '',
    pincode: business?.pincode || '',
    phone: business?.phone || '',
    email: business?.email || '',
    website: business?.website || '',
    timings: business?.timings || '',
    image: business?.image || '',
    tags: business?.tags?.join(', ') || '',
  });

  useEffect(() => {
    async function loadCategories() {
      const data = await fetchCategories();
      setCategories(data);
    }
    loadCategories();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validate
    const result = businessSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const businessData = {
        ...formData,
        user_id: user.id,
        email: formData.email || undefined,
        website: formData.website || undefined,
        image: formData.image || undefined,
        timings: formData.timings || undefined,
        subcategory: formData.subcategory || undefined,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };

      if (business) {
        await updateBusiness(business.id, businessData);
        toast({
          title: 'Business updated',
          description: 'Your business has been updated successfully',
        });
      } else {
        await createBusiness(businessData);
        toast({
          title: 'Business created',
          description: 'Your business has been listed successfully',
        });
      }
      onSave();
    } catch (error) {
      console.error('Error saving business:', error);
      toast({
        title: 'Error',
        description: 'Failed to save business. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 flex items-start justify-center overflow-y-auto py-8">
      <Card className="w-full max-w-2xl mx-4 my-8">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{business ? 'Edit Business' : 'Add New Business'}</CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload */}
            <div>
              <label className="text-sm font-medium mb-2 block">Business Image</label>
              <ImageUpload
                currentImage={formData.image}
                onImageChange={(url) => setFormData(prev => ({ ...prev, image: url || '' }))}
                folder="businesses"
              />
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Business Name *</label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your Business Name"
                />
                {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Category *</label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                {errors.category_id && <p className="text-sm text-destructive mt-1">{errors.category_id}</p>}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Subcategory</label>
              <Input
                name="subcategory"
                value={formData.subcategory}
                onChange={handleChange}
                placeholder="e.g., North Indian Cuisine"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your business..."
                rows={4}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
              {errors.description && <p className="text-sm text-destructive mt-1">{errors.description}</p>}
            </div>

            {/* Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="text-sm font-medium mb-2 block">Address *</label>
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street address"
                />
                {errors.address && <p className="text-sm text-destructive mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">City *</label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full h-12 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select City</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                {errors.city && <p className="text-sm text-destructive mt-1">{errors.city}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">State *</label>
                <Input
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="State"
                />
                {errors.state && <p className="text-sm text-destructive mt-1">{errors.state}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Pincode *</label>
                <Input
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pincode"
                />
                {errors.pincode && <p className="text-sm text-destructive mt-1">{errors.pincode}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Phone *</label>
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                />
                {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
              </div>
            </div>

            {/* Contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Email</label>
                <Input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="business@example.com"
                />
                {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Website</label>
                <Input
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />
                {errors.website && <p className="text-sm text-destructive mt-1">{errors.website}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Timings</label>
                <Input
                  name="timings"
                  value={formData.timings}
                  onChange={handleChange}
                  placeholder="e.g., 10:00 AM - 9:00 PM"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Tags (comma-separated)</label>
                <Input
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="Delivery, Dine-in, Takeaway"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="hero-outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" variant="hero" disabled={loading} className="flex-1">
                {loading ? 'Saving...' : business ? 'Update Business' : 'Create Business'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
