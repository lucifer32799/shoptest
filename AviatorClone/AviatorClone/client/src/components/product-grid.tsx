import { useState, useEffect, useCallback } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { EditableImage } from "./editable-image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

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

export function ProductGrid() {
  const [filters, setFilters] = useState<ProductFilters>({});
  const [showFilters, setShowFilters] = useState(false);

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
      [key]: value || undefined
    }));
  }, []);

  const clearFilters = () => {
    setFilters({});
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
        </div>

        {/* Filter Controls */}
        {showFilters && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 p-4 bg-gray-50 rounded-lg">
            <Select value={filters.category || ''} onValueChange={(value) => handleFilterChange('category', value)}>
              <SelectTrigger data-testid="category-filter">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                <SelectItem value="hoodie">Hoodies</SelectItem>
                <SelectItem value="sweatpants">Sweatpants</SelectItem>
                <SelectItem value="sweatshirt">Sweatshirts</SelectItem>
                <SelectItem value="joggers">Joggers</SelectItem>
                <SelectItem value="jacket">Jackets</SelectItem>
                <SelectItem value="tank">Tanks</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.color || ''} onValueChange={(value) => handleFilterChange('color', value)}>
              <SelectTrigger data-testid="color-filter">
                <SelectValue placeholder="Color" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Colors</SelectItem>
                <SelectItem value="White">White</SelectItem>
                <SelectItem value="Black">Black</SelectItem>
                <SelectItem value="Grey">Grey</SelectItem>
                <SelectItem value="Blue">Blue</SelectItem>
                <SelectItem value="Navy">Navy</SelectItem>
                <SelectItem value="Orange">Orange</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.size || ''} onValueChange={(value) => handleFilterChange('size', value)}>
              <SelectTrigger data-testid="size-filter">
                <SelectValue placeholder="Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Sizes</SelectItem>
                <SelectItem value="XS">XS</SelectItem>
                <SelectItem value="S">S</SelectItem>
                <SelectItem value="M">M</SelectItem>
                <SelectItem value="L">L</SelectItem>
                <SelectItem value="XL">XL</SelectItem>
                <SelectItem value="XXL">XXL</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.inStock || ''} onValueChange={(value) => handleFilterChange('inStock', value)}>
              <SelectTrigger data-testid="stock-filter">
                <SelectValue placeholder="Availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Products</SelectItem>
                <SelectItem value="true">In Stock</SelectItem>
                <SelectItem value="false">Out of Stock</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.featured || ''} onValueChange={(value) => handleFilterChange('featured', value)}>
              <SelectTrigger data-testid="featured-filter">
                <SelectValue placeholder="Featured" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Products</SelectItem>
                <SelectItem value="true">Featured Only</SelectItem>
                <SelectItem value="false">Non-Featured</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.tag || ''} onValueChange={(value) => handleFilterChange('tag', value)}>
              <SelectTrigger data-testid="tag-filter">
                <SelectValue placeholder="Tag" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Tags</SelectItem>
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
            className="product-card bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
            data-testid={`product-card-${index}`}
          >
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
              <h3 
                className="font-retro font-bold text-lg mb-2"
                data-testid={`product-name-${index}`}
              >
                {product.name}
              </h3>
              
              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="flex gap-1 mb-2">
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
                <span 
                  className="text-xl font-bold"
                  data-testid={`product-price-${index}`}
                >
                  {product.price}
                </span>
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
    </div>
  );
}