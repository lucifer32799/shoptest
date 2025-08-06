import { useState, useEffect, useCallback } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { useToast } from "@/hooks/use-toast";
import { EditableImage } from "./editable-image";
import { InlineEditableText } from "./inline-editable-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Filter, X, Plus, Trash2, Download } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { insertProductSchema, type InsertProduct } from "@shared/schema";

interface ProductFilters {
  category?: string;
  color?: string;
  size?: string;
  tag?: string;
  inStock?: string;
  featured?: string;
  search?: string;
}

interface ProductResponse {
  products: any[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export function EnhancedProductGrid() {
  const { isAdminMode } = useAdmin();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<ProductFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);

  // Add product form state
  const [productForm, setProductForm] = useState<InsertProduct>({
    name: '',
    price: '',
    image: '',
    sizes: [],
    category: 'hoodie',
    colors: [],
    tags: [],
    inStock: 'true',
    featured: 'false'
  });

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch
  } = useInfiniteQuery({
    queryKey: ['/api/products', filters],
    queryFn: async ({ pageParam = 1 }) => {
      const searchParams = new URLSearchParams();
      searchParams.append('page', pageParam.toString());
      searchParams.append('limit', '12');
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value) searchParams.append(key, value);
      });

      const response = await apiRequest('GET', `/api/products?${searchParams.toString()}`);
      return response.json() as Promise<ProductResponse>;
    },
    getNextPageParam: (lastPage) => lastPage.hasMore ? lastPage.page + 1 : undefined,
    initialPageParam: 1,
  });

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000
      ) {
        if (hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const handleFilterChange = useCallback((key: keyof ProductFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value || undefined
    }));
  }, []);

  const clearFilters = () => {
    setFilters({});
  };

  // Product mutations
  const updateProductMutation = useMutation({
    mutationFn: async ({ id, product }: { id: string; product: Partial<any> }) => {
      const response = await apiRequest('PUT', `/api/products/${id}`, product);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Product Updated",
        description: "Product has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update product. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/products/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Product Deleted",
        description: "Product has been removed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete product. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (product: InsertProduct) => {
      const response = await apiRequest('POST', '/api/products', product);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setShowAddProduct(false);
      resetForm();
      toast({
        title: "Product Created",
        description: "New product has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create product. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleProductUpdate = (productId: string, field: string, value: string) => {
    updateProductMutation.mutate({ 
      id: productId, 
      product: { [field]: value } 
    });
  };

  const handleDeleteProduct = (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProductMutation.mutate(productId);
    }
  };

  const resetForm = () => {
    setProductForm({
      name: '',
      price: '',
      image: '',
      sizes: [],
      category: 'hoodie',
      colors: [],
      tags: [],
      inStock: 'true',
      featured: 'false'
    });
  };

  const handleArrayInput = (field: 'sizes' | 'colors' | 'tags', value: string) => {
    const array = value.split(',').map(item => item.trim()).filter(Boolean);
    setProductForm(prev => ({ ...prev, [field]: array }));
  };

  const handleSubmit = () => {
    createProductMutation.mutate(productForm);
  };

  const downloadSampleTemplate = () => {
    const headers = [
      'product_name', 'price', 'description', 'image_url', 'category', 
      'stock_quantity', 'sizes', 'colors', 'tags', 'featured'
    ];
    const sampleData = [
      'Vintage Hoodie', '$199.00 USD', 'Classic vintage style hoodie', 
      'https://example.com/image.jpg', 'hoodie', 'true', 'S;M;L;XL', 
      'White;Grey', 'vintage;classic', 'true'
    ];
    
    const csvContent = [headers.join(','), sampleData.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product_import_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast({
      title: "Template Downloaded",
      description: "Sample CSV template has been downloaded.",
    });
  };

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;
  const allProducts = data?.pages.flatMap(page => page.products) || [];

  if (isLoading) {
    return (
      <div>
        <div className="mb-8 flex items-center justify-between">
          <div className="h-10 bg-gray-200 rounded w-64 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {Array.from({ length: 12 }).map((_, index) => (
            <Card key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="w-full h-80 bg-gray-200 animate-pulse"></div>
              <CardContent className="p-6">
                <div className="h-6 bg-gray-200 rounded mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded mb-4 animate-pulse"></div>
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
                  <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Admin Add Product Button */}
      {isAdminMode && (
        <div className="fixed bottom-6 right-6 z-30">
          <Button
            onClick={() => setShowAddProduct(true)}
            className="bg-sunset-orange hover:bg-sunset-orange/90 text-white rounded-full w-14 h-14 shadow-lg"
            data-testid="add-product-fab"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="mb-8 space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search products..."
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="pl-10"
              data-testid="product-search"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
            data-testid="filter-toggle"
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-1">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              onClick={clearFilters}
              className="flex items-center gap-2"
              data-testid="clear-filters"
            >
              <X className="w-4 h-4" />
              Clear
            </Button>
          )}
          {isAdminMode && (
            <Button
              variant="outline"
              onClick={downloadSampleTemplate}
              className="flex items-center gap-2"
              data-testid="download-template"
            >
              <Download className="w-4 h-4" />
              Template
            </Button>
          )}
        </div>

        {/* Filter Controls */}
        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 p-4 bg-gray-50 rounded-lg">
            <Select value={filters.category || 'all'} onValueChange={(value) => handleFilterChange('category', value)}>
              <SelectTrigger data-testid="category-filter">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="hoodie">Hoodies</SelectItem>
                <SelectItem value="sweatpants">Sweatpants</SelectItem>
                <SelectItem value="sweatshirt">Sweatshirts</SelectItem>
                <SelectItem value="joggers">Joggers</SelectItem>
                <SelectItem value="jacket">Jackets</SelectItem>
                <SelectItem value="tank">Tanks</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.color || 'all'} onValueChange={(value) => handleFilterChange('color', value)}>
              <SelectTrigger data-testid="color-filter">
                <SelectValue placeholder="Color" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Colors</SelectItem>
                <SelectItem value="White">White</SelectItem>
                <SelectItem value="Black">Black</SelectItem>
                <SelectItem value="Grey">Grey</SelectItem>
                <SelectItem value="Blue">Blue</SelectItem>
                <SelectItem value="Navy">Navy</SelectItem>
                <SelectItem value="Orange">Orange</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.size || 'all'} onValueChange={(value) => handleFilterChange('size', value)}>
              <SelectTrigger data-testid="size-filter">
                <SelectValue placeholder="Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sizes</SelectItem>
                <SelectItem value="XS">XS</SelectItem>
                <SelectItem value="S">S</SelectItem>
                <SelectItem value="M">M</SelectItem>
                <SelectItem value="L">L</SelectItem>
                <SelectItem value="XL">XL</SelectItem>
                <SelectItem value="XXL">XXL</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.inStock || 'all'} onValueChange={(value) => handleFilterChange('inStock', value)}>
              <SelectTrigger data-testid="stock-filter">
                <SelectValue placeholder="Availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="true">In Stock</SelectItem>
                <SelectItem value="false">Out of Stock</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.featured || 'all'} onValueChange={(value) => handleFilterChange('featured', value)}>
              <SelectTrigger data-testid="featured-filter">
                <SelectValue placeholder="Featured" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="true">Featured Only</SelectItem>
                <SelectItem value="false">Non-Featured</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.tag || 'all'} onValueChange={(value) => handleFilterChange('tag', value)}>
              <SelectTrigger data-testid="tag-filter">
                <SelectValue placeholder="Tag" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tags</SelectItem>
                <SelectItem value="vintage">Vintage</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
                <SelectItem value="comfortable">Comfortable</SelectItem>
                <SelectItem value="bestseller">Bestseller</SelectItem>
                <SelectItem value="retro">Retro</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {allProducts.map((product: any, index: number) => (
          <Card 
            key={product.id} 
            className="product-card bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow relative"
            data-testid={`product-card-${index}`}
          >
            {/* Admin Delete Button */}
            {isAdminMode && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDeleteProduct(product.id)}
                className="absolute top-2 right-2 z-20 w-8 h-8 p-0 rounded-full"
                data-testid={`delete-product-${index}`}
              >
                <X className="w-4 h-4" />
              </Button>
            )}

            <div className="relative group">
              <EditableImage
                contentKey={`product-img-${product.id}`}
                defaultSrc={product.image}
                className="w-full h-80 object-cover"
                data-testid={`product-image-${index}`}
              />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity"></div>
              {product.featured === "true" && (
                <Badge className="absolute top-3 left-3 bg-sunset-orange text-white">
                  Featured
                </Badge>
              )}
              {product.inStock === "false" && (
                <Badge variant="destructive" className="absolute top-3 right-3">
                  Out of Stock
                </Badge>
              )}
            </div>
            <CardContent className="p-6">
              <InlineEditableText
                value={product.name}
                onSave={(newValue) => handleProductUpdate(product.id, 'name', newValue)}
                className="font-retro font-bold text-lg mb-2 break-words"
                placeholder="Product name"
                testId={`product-name-${index}`}
              />
              
              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="flex gap-1 mb-2 flex-wrap">
                  {product.colors.map((color: string, colorIndex: number) => (
                    <Badge key={colorIndex} variant="outline" className="text-xs">
                      {color}
                    </Badge>
                  ))}
                </div>
              )}
              
              {/* Sizes */}
              <div className="text-sm text-warm-gray mb-4">
                {product.sizes?.map((size: string, sizeIndex: number) => (
                  <span key={sizeIndex} className="mr-2">
                    {size}
                  </span>
                ))}
              </div>
              
              <div className="flex justify-between items-center">
                <InlineEditableText
                  value={product.price}
                  onSave={(newValue) => handleProductUpdate(product.id, 'price', newValue)}
                  className="text-xl font-bold"
                  placeholder="Price"
                  testId={`product-price-${index}`}
                />
                <Button 
                  className="bg-classic-blue text-white px-4 py-2 rounded hover:bg-opacity-90 transition-colors"
                  disabled={product.inStock === "false"}
                  data-testid={`product-quick-shop-${index}`}
                >
                  {product.inStock === "false" ? "Out of Stock" : "Quick Shop"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Loading More Indicator */}
      {isFetchingNextPage && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-classic-blue"></div>
        </div>
      )}

      {/* No More Products */}
      {!hasNextPage && allProducts.length > 0 && (
        <div className="text-center py-8 text-warm-gray">
          You've seen all products
        </div>
      )}

      {/* No Products Found */}
      {allProducts.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-warm-gray text-lg">No products found matching your filters.</p>
          <Button 
            onClick={clearFilters} 
            className="mt-4 bg-classic-blue text-white"
            data-testid="no-products-clear-filters"
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Add Product Dialog */}
      <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="add-product-dialog">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Fill in the product details below to add a new item to your store.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="product-name">Product Name *</Label>
                <Input
                  id="product-name"
                  value={productForm.name}
                  onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., 5 STRIPE HOODIE - VINTAGE WHITE"
                  data-testid="add-product-name"
                />
              </div>

              <div>
                <Label htmlFor="product-price">Price *</Label>
                <Input
                  id="product-price"
                  value={productForm.price}
                  onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="e.g., $189.00 USD"
                  data-testid="add-product-price"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="product-image">Image URL *</Label>
                <Input
                  id="product-image"
                  value={productForm.image}
                  onChange={(e) => setProductForm(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                  data-testid="add-product-image"
                />
              </div>

              <div>
                <Label htmlFor="product-category">Category</Label>
                <Select 
                  value={productForm.category || ''} 
                  onValueChange={(value) => setProductForm(prev => ({ ...prev, category: value || 'hoodie' }))}
                >
                  <SelectTrigger data-testid="add-product-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hoodie">Hoodie</SelectItem>
                    <SelectItem value="sweatpants">Sweatpants</SelectItem>
                    <SelectItem value="sweatshirt">Sweatshirt</SelectItem>
                    <SelectItem value="joggers">Joggers</SelectItem>
                    <SelectItem value="jacket">Jacket</SelectItem>
                    <SelectItem value="tank">Tank</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="product-sizes">Sizes (comma-separated)</Label>
                <Input
                  id="product-sizes"
                  value={productForm.sizes?.join(', ') || ''}
                  onChange={(e) => handleArrayInput('sizes', e.target.value)}
                  placeholder="XS, S, M, L, XL"
                  data-testid="add-product-sizes"
                />
              </div>

              <div>
                <Label htmlFor="product-colors">Colors (comma-separated)</Label>
                <Input
                  id="product-colors"
                  value={productForm.colors?.join(', ') || ''}
                  onChange={(e) => handleArrayInput('colors', e.target.value)}
                  placeholder="White, Blue, Grey"
                  data-testid="add-product-colors"
                />
              </div>

              <div>
                <Label htmlFor="product-tags">Tags (comma-separated)</Label>
                <Input
                  id="product-tags"
                  value={productForm.tags?.join(', ') || ''}
                  onChange={(e) => handleArrayInput('tags', e.target.value)}
                  placeholder="vintage, classic, comfortable"
                  data-testid="add-product-tags"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleSubmit}
                disabled={createProductMutation.isPending || !productForm.name || !productForm.price || !productForm.image}
                className="bg-classic-blue text-white"
                data-testid="create-product-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Product
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddProduct(false);
                  resetForm();
                }}
                data-testid="cancel-add-product"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}