import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Package, DollarSign, Hash } from 'lucide-react';
import backend from '~backend/client';

export default function Products() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => backend.invoicing.listProducts(),
  });

  const createProductMutation = useMutation({
    mutationFn: backend.invoicing.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setIsDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Product created successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to create product:', error);
      toast({
        title: 'Error',
        description: 'Failed to create product',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createProductMutation.mutate({
      name: formData.get('name') as string,
      description: formData.get('description') as string || undefined,
      price: parseFloat(formData.get('price') as string),
      unit: formData.get('unit') as string || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl lg:text-4xl font-bold text-white">Products</h1>
          <p className="text-slate-400 text-lg">
            Manage your product catalog
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-lg mx-auto max-h-[90vh] overflow-y-auto bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-white">Add New Product</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-slate-300">Product Name *</Label>
                <Input id="name" name="name" required className="bg-slate-700/50 border-slate-600 text-white" />
              </div>
              
              <div>
                <Label htmlFor="description" className="text-slate-300">Description</Label>
                <Textarea id="description" name="description" className="min-h-[80px] bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400" />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price" className="text-slate-300">Price *</Label>
                  <Input 
                    id="price" 
                    name="price" 
                    type="number" 
                    step="0.01" 
                    min="0" 
                    required 
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="unit" className="text-slate-300">Unit</Label>
                  <Input id="unit" name="unit" placeholder="pcs" className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400" />
                </div>
              </div>
              
              <div className="flex flex-col-reverse sm:flex-row justify-end space-y-2 space-y-reverse sm:space-y-0 sm:space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
                  Cancel
                </Button>
                <Button type="submit" disabled={createProductMutation.isPending} className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                  {createProductMutation.isPending ? 'Creating...' : 'Create Product'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {products?.products.length ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
          {products.products.map((product) => (
            <Card key={product.id} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center mr-3 flex-shrink-0">
                    <Package className="h-5 w-5 text-white" />
                  </div>
                  <span className="truncate">{product.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {product.description && (
                  <p className="text-slate-300 break-words leading-relaxed">
                    {product.description}
                  </p>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-slate-600">
                  <div className="flex items-center text-2xl font-bold text-white">
                    <DollarSign className="h-5 w-5 text-green-400 mr-1" />
                    {product.price.toFixed(2)}
                  </div>
                  <div className="flex items-center text-slate-400">
                    <Hash className="h-4 w-4 mr-1" />
                    <span className="text-sm">per {product.unit}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardContent className="text-center py-16">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center mb-6">
              <Package className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">No products yet</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Start by adding your first product to the catalog and begin building your inventory.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
