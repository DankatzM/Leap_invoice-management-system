import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Users, Mail, Phone, MapPin } from 'lucide-react';
import backend from '~backend/client';

export default function Customers() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customers, isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => backend.invoicing.listCustomers(),
  });

  const createCustomerMutation = useMutation({
    mutationFn: backend.invoicing.createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setIsDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Customer created successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to create customer:', error);
      toast({
        title: 'Error',
        description: 'Failed to create customer',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createCustomerMutation.mutate({
      name: formData.get('name') as string,
      email: formData.get('email') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      address: formData.get('address') as string || undefined,
      city: formData.get('city') as string || undefined,
      postalCode: formData.get('postalCode') as string || undefined,
      country: formData.get('country') as string || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Loading customers...</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl lg:text-4xl font-bold text-white">Customers</h1>
          <p className="text-slate-400 text-lg">
            Manage your customer database
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-lg mx-auto max-h-[90vh] overflow-y-auto bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-white">Add New Customer</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name" className="text-slate-300">Name *</Label>
                  <Input id="name" name="name" required className="bg-slate-700/50 border-slate-600 text-white" />
                </div>
                <div>
                  <Label htmlFor="email" className="text-slate-300">Email</Label>
                  <Input id="email" name="email" type="email" className="bg-slate-700/50 border-slate-600 text-white" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone" className="text-slate-300">Phone</Label>
                  <Input id="phone" name="phone" className="bg-slate-700/50 border-slate-600 text-white" />
                </div>
                <div>
                  <Label htmlFor="city" className="text-slate-300">City</Label>
                  <Input id="city" name="city" className="bg-slate-700/50 border-slate-600 text-white" />
                </div>
              </div>
              
              <div>
                <Label htmlFor="address" className="text-slate-300">Address</Label>
                <Input id="address" name="address" className="bg-slate-700/50 border-slate-600 text-white" />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="postalCode" className="text-slate-300">Postal Code</Label>
                  <Input id="postalCode" name="postalCode" className="bg-slate-700/50 border-slate-600 text-white" />
                </div>
                <div>
                  <Label htmlFor="country" className="text-slate-300">Country</Label>
                  <Input id="country" name="country" className="bg-slate-700/50 border-slate-600 text-white" />
                </div>
              </div>
              
              <div className="flex flex-col-reverse sm:flex-row justify-end space-y-2 space-y-reverse sm:space-y-0 sm:space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
                  Cancel
                </Button>
                <Button type="submit" disabled={createCustomerMutation.isPending} className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                  {createCustomerMutation.isPending ? 'Creating...' : 'Create Customer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {customers?.customers.length ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
          {customers.customers.map((customer) => (
            <Card key={customer.id} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mr-3 flex-shrink-0">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <span className="truncate">{customer.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {customer.email && (
                  <div className="flex items-center text-sm text-slate-300">
                    <Mail className="h-4 w-4 mr-2 text-slate-400 flex-shrink-0" />
                    <span className="break-words">{customer.email}</span>
                  </div>
                )}
                {customer.phone && (
                  <div className="flex items-center text-sm text-slate-300">
                    <Phone className="h-4 w-4 mr-2 text-slate-400 flex-shrink-0" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-center text-sm text-slate-300">
                    <MapPin className="h-4 w-4 mr-2 text-slate-400 flex-shrink-0" />
                    <span className="break-words">{customer.address}</span>
                  </div>
                )}
                {customer.city && (
                  <div className="text-sm text-slate-400">
                    <strong>City:</strong> {customer.city}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardContent className="text-center py-16">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mb-6">
              <Users className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">No customers yet</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Start by adding your first customer to the system and begin managing your business relationships.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
