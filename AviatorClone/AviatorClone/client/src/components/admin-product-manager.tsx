import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Upload, Edit, Trash2, Package } from "lucide-react";
import { insertProductSchema, type InsertProduct } from "@shared/schema";

interface AdminProductManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdminProductManager({ open, onOpenChange }: AdminProductManagerProps) {
  const { isAdminMode } = useAdmin();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'list' | 'add' | 'bulk'>('list');
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // Form state for adding/editing products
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

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['/api/products'],
    enabled: open && isAdminMode,
  });

  const createProductMutation = useMutation({
    mutationFn: async (product: InsertProduct) => {
      const response = await apiRequest('POST', '/api/products', product);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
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

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, product }: { id: string; product: Partial<InsertProduct> }) => {
      const response = await apiRequest('PUT', `/api/products/${id}`, product);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      setEditingProduct(null);
      resetForm();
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

  const bulkImportMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/products/bulk', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Bulk import failed');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
      toast({
        title: "Bulk Import Successful",
        description: data.message,
      });
    },
    onError: () => {
      toast({
        title: "Import Failed",
        description: "Failed to import products. Please try again.",
        variant: "destructive",
      });
    },
  });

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

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: product.price,
      image: product.image,
      sizes: product.sizes || [],
      category: product.category,
      colors: product.colors || [],
      tags: product.tags || [],
      inStock: product.inStock,
      featured: product.featured
    });
    setActiveTab('add');
  };

  const handleSubmit = () => {
    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, product: productForm });
    } else {
      createProductMutation.mutate(productForm);
    }
  };

  const handleBulkImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      bulkImportMutation.mutate(file);
    }
  };

  const handleArrayInput = (field: 'sizes' | 'colors' | 'tags', value: string) => {
    const array = value.split(',').map(item => item.trim()).filter(Boolean);
    setProductForm(prev => ({ ...prev, [field]: array }));
  };

  if (!isAdminMode) return null;

  const allProducts = productsData?.products || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden" data-testid="admin-product-manager">
        <DialogHeader>
          <DialogTitle className="text-2xl font-retro font-bold flex items-center gap-2">
            <Package className="w-6 h-6" />
            Product Management
          </DialogTitle>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'list' 
                ? 'border-b-2 border-classic-blue text-classic-blue' 
                : 'text-gray-600 hover:text-classic-blue'
            }`}
            data-testid="products-list-tab"
          >
            Products ({allProducts.length})
          </button>
          <button
            onClick={() => { setActiveTab('add'); setEditingProduct(null); resetForm(); }}
            className={`px-4 py-2 font-medium ${
              activeTab === 'add' 
                ? 'border-b-2 border-classic-blue text-classic-blue' 
                : 'text-gray-600 hover:text-classic-blue'
            }`}
            data-testid="add-product-tab"
          >
            {editingProduct ? 'Edit Product' : 'Add Product'}
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'bulk' 
                ? 'border-b-2 border-classic-blue text-classic-blue' 
                : 'text-gray-600 hover:text-classic-blue'
            }`}
            data-testid="bulk-import-tab"
          >
            Bulk Import
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {/* Products List Tab */}
          {activeTab === 'list' && (
            <div className="space-y-4">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <Card key={index} className="animate-pulse">
                      <div className="w-full h-48 bg-gray-200"></div>
                      <CardContent className="p-4">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded mb-2"></div>
                        <div className="h-6 bg-gray-200 rounded"></div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allProducts.map((product: any) => (
                    <Card key={product.id} className="overflow-hidden">
                      <div className="relative">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-48 object-cover"
                        />
                        {product.featured === "true" && (
                          <Badge className="absolute top-2 left-2 bg-sunset-orange text-white">
                            Featured
                          </Badge>
                        )}
                        {product.inStock === "false" && (
                          <Badge variant="destructive" className="absolute top-2 right-2">
                            Out of Stock
                          </Badge>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-1">{product.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{product.category}</p>
                        <p className="font-bold mb-3">{product.price}</p>
                        
                        {product.colors && product.colors.length > 0 && (
                          <div className="flex gap-1 mb-2">
                            {product.colors.map((color: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {color}
                              </Badge>
                            ))}
                          </div>
                        )}
                        
                        <div className="flex justify-between">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(product)}
                            data-testid={`edit-product-${product.id}`}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deleteProductMutation.mutate(product.id)}
                            disabled={deleteProductMutation.isPending}
                            data-testid={`delete-product-${product.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Add/Edit Product Tab */}
          {activeTab === 'add' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="product-name">Product Name *</Label>
                  <Input
                    id="product-name"
                    value={productForm.name}
                    onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., 5 STRIPE HOODIE - VINTAGE WHITE"
                    data-testid="product-name-input"
                  />
                </div>

                <div>
                  <Label htmlFor="product-price">Price *</Label>
                  <Input
                    id="product-price"
                    value={productForm.price}
                    onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="e.g., $189.00 USD"
                    data-testid="product-price-input"
                  />
                </div>

                <div>
                  <Label htmlFor="product-image">Image URL *</Label>
                  <Input
                    id="product-image"
                    value={productForm.image}
                    onChange={(e) => setProductForm(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                    data-testid="product-image-input"
                  />
                </div>

                <div>
                  <Label htmlFor="product-category">Category</Label>
                  <Select 
                    value={productForm.category} 
                    onValueChange={(value) => setProductForm(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger data-testid="product-category-select">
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
                    data-testid="product-sizes-input"
                  />
                </div>

                <div>
                  <Label htmlFor="product-colors">Colors (comma-separated)</Label>
                  <Input
                    id="product-colors"
                    value={productForm.colors?.join(', ') || ''}
                    onChange={(e) => handleArrayInput('colors', e.target.value)}
                    placeholder="White, Blue, Grey"
                    data-testid="product-colors-input"
                  />
                </div>

                <div>
                  <Label htmlFor="product-tags">Tags (comma-separated)</Label>
                  <Input
                    id="product-tags"
                    value={productForm.tags?.join(', ') || ''}
                    onChange={(e) => handleArrayInput('tags', e.target.value)}
                    placeholder="vintage, classic, comfortable"
                    data-testid="product-tags-input"
                  />
                </div>

                <div>
                  <Label htmlFor="product-stock">Stock Status</Label>
                  <Select 
                    value={productForm.inStock} 
                    onValueChange={(value) => setProductForm(prev => ({ ...prev, inStock: value }))}
                  >
                    <SelectTrigger data-testid="product-stock-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">In Stock</SelectItem>
                      <SelectItem value="false">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="product-featured">Featured</Label>
                  <Select 
                    value={productForm.featured} 
                    onValueChange={(value) => setProductForm(prev => ({ ...prev, featured: value }))}
                  >
                    <SelectTrigger data-testid="product-featured-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">No</SelectItem>
                      <SelectItem value="true">Yes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleSubmit}
                  disabled={createProductMutation.isPending || updateProductMutation.isPending}
                  className="bg-classic-blue text-white"
                  data-testid="save-product-button"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </Button>
                {editingProduct && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditingProduct(null);
                      resetForm();
                      setActiveTab('list');
                    }}
                    data-testid="cancel-edit-button"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Bulk Import Tab */}
          {activeTab === 'bulk' && (
            <div className="space-y-6">
              <div className="text-center">
                <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Bulk Product Import</h3>
                <p className="text-gray-600 mb-6">
                  Upload a CSV or Excel file to import multiple products at once.
                </p>
                
                <div className="max-w-md mx-auto">
                  <Label htmlFor="bulk-file" className="block mb-2">
                    Select File
                  </Label>
                  <Input
                    id="bulk-file"
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleBulkImport}
                    disabled={bulkImportMutation.isPending}
                    data-testid="bulk-import-file"
                  />
                  {bulkImportMutation.isPending && (
                    <p className="text-sm text-gray-600 mt-2">Importing products...</p>
                  )}
                </div>

                <div className="mt-6 p-4 bg-gray-50 rounded-lg text-left">
                  <h4 className="font-semibold mb-2">Expected File Format:</h4>
                  <p className="text-sm text-gray-600 mb-2">
                    Your CSV/Excel file should contain the following columns:
                  </p>
                  <code className="text-xs bg-white p-2 rounded block">
                    name, price, image, sizes, category, colors, tags, inStock, featured
                  </code>
                  <p className="text-xs text-gray-500 mt-2">
                    * For arrays (sizes, colors, tags), use semicolon-separated values
                    <br />
                    * Example: "S;M;L;XL" for sizes
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}