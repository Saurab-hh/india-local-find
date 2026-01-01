import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Package, Building2, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BusinessForm } from '@/components/BusinessForm';
import { ProductForm } from '@/components/ProductForm';
import { useAuth } from '@/contexts/AuthContext';
import { fetchUserBusinesses, fetchProducts, deleteBusiness, deleteProduct } from '@/lib/api';
import { BusinessWithCategory, ProductWithBusiness, DbProduct } from '@/types';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [businesses, setBusinesses] = useState<BusinessWithCategory[]>([]);
  const [products, setProducts] = useState<Record<string, ProductWithBusiness[]>>({});
  const [expandedBusiness, setExpandedBusiness] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showBusinessForm, setShowBusinessForm] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<BusinessWithCategory | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DbProduct | null>(null);
  const [productBusinessId, setProductBusinessId] = useState<string | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'business' | 'product'; id: string; name: string } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      loadBusinesses();
    }
  }, [user]);

  const loadBusinesses = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await fetchUserBusinesses(user.id);
      setBusinesses(data);
    } catch (error) {
      console.error('Error loading businesses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async (businessId: string) => {
    try {
      const data = await fetchProducts({ businessId });
      setProducts(prev => ({ ...prev, [businessId]: data }));
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const toggleBusiness = (businessId: string) => {
    if (expandedBusiness === businessId) {
      setExpandedBusiness(null);
    } else {
      setExpandedBusiness(businessId);
      if (!products[businessId]) {
        loadProducts(businessId);
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.type === 'business') {
        await deleteBusiness(deleteTarget.id);
        setBusinesses(prev => prev.filter(b => b.id !== deleteTarget.id));
        toast({ title: 'Business deleted', description: 'Your business has been removed' });
      } else {
        await deleteProduct(deleteTarget.id);
        // Reload products for the expanded business
        if (expandedBusiness) {
          loadProducts(expandedBusiness);
        }
        toast({ title: 'Product deleted', description: 'Your product has been removed' });
      }
    } catch (error) {
      console.error('Error deleting:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-10 w-64 mb-8" />
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        {/* Page Header */}
        <div className="bg-background border-b border-border">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">My Businesses</h1>
                <p className="text-muted-foreground">
                  Manage your business listings and products
                </p>
              </div>
              <Button
                variant="hero"
                onClick={() => {
                  setEditingBusiness(null);
                  setShowBusinessForm(true);
                }}
              >
                <Plus className="w-4 h-4" />
                Add Business
              </Button>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {businesses.length === 0 ? (
            <Card className="text-center py-16">
              <CardContent>
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                  <Building2 className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">No businesses yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start by adding your first business listing
                </p>
                <Button
                  variant="hero"
                  onClick={() => {
                    setEditingBusiness(null);
                    setShowBusinessForm(true);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Add Your First Business
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {businesses.map((business) => (
                <Card key={business.id} className="overflow-hidden">
                  {/* Business Header */}
                  <div
                    className="flex items-center gap-4 p-6 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleBusiness(business.id)}
                  >
                    <img
                      src={business.image || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200'}
                      alt={business.name}
                      className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg truncate">{business.name}</h3>
                        {business.is_verified && (
                          <Badge variant="success">Verified</Badge>
                        )}
                        {business.is_featured && (
                          <Badge variant="accent">Featured</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {business.categories?.name} • {business.city}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/business/${business.id}`);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingBusiness(business);
                          setShowBusinessForm(true);
                        }}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget({ type: 'business', id: business.id, name: business.name });
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                      {expandedBusiness === business.id ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Products Section */}
                  {expandedBusiness === business.id && (
                    <div className="border-t border-border bg-muted/20 p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold flex items-center gap-2">
                          <Package className="w-4 h-4" />
                          Products ({products[business.id]?.length || 0})
                        </h4>
                        <Button
                          variant="hero-outline"
                          size="sm"
                          onClick={() => {
                            setEditingProduct(null);
                            setProductBusinessId(business.id);
                            setShowProductForm(true);
                          }}
                        >
                          <Plus className="w-4 h-4" />
                          Add Product
                        </Button>
                      </div>

                      {products[business.id]?.length ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {products[business.id].map((product) => (
                            <div
                              key={product.id}
                              className="flex gap-3 p-4 rounded-xl bg-card border border-border"
                            >
                              <img
                                src={product.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200'}
                                alt={product.name}
                                className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <h5 className="font-semibold truncate">{product.name}</h5>
                                <p className="text-sm text-primary font-bold">
                                  {formatPrice(Number(product.price))}
                                </p>
                                <Badge variant={product.in_stock ? 'success' : 'secondary'} className="mt-1">
                                  {product.in_stock ? 'In Stock' : 'Out of Stock'}
                                </Badge>
                              </div>
                              <div className="flex flex-col gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => {
                                    setEditingProduct(product as DbProduct);
                                    setProductBusinessId(business.id);
                                    setShowProductForm(true);
                                  }}
                                >
                                  <Pencil className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => {
                                    setDeleteTarget({ type: 'product', id: product.id, name: product.name });
                                  }}
                                >
                                  <Trash2 className="w-3 h-3 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
                          <p>No products added yet</p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />

      {/* Business Form Modal */}
      {showBusinessForm && (
        <BusinessForm
          business={editingBusiness}
          onClose={() => {
            setShowBusinessForm(false);
            setEditingBusiness(null);
          }}
          onSave={() => {
            setShowBusinessForm(false);
            setEditingBusiness(null);
            loadBusinesses();
          }}
        />
      )}

      {/* Product Form Modal */}
      {showProductForm && productBusinessId && (
        <ProductForm
          product={editingProduct}
          businessId={productBusinessId}
          onClose={() => {
            setShowProductForm(false);
            setEditingProduct(null);
            setProductBusinessId(null);
          }}
          onSave={() => {
            setShowProductForm(false);
            setEditingProduct(null);
            if (productBusinessId) {
              loadProducts(productBusinessId);
            }
            setProductBusinessId(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.type}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteTarget?.name}"? This action cannot be undone.
              {deleteTarget?.type === 'business' && ' All associated products will also be deleted.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Dashboard;
