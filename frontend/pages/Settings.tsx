import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Building2, CreditCard, Globe, Phone, Mail, MapPin, Hash, Banknote } from 'lucide-react';
import backend from '~backend/client';

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: businessData } = useQuery({
    queryKey: ['business-info'],
    queryFn: () => backend.invoicing.getBusinessInfo(),
  });

  const updateBusinessMutation = useMutation({
    mutationFn: backend.invoicing.updateBusinessInfo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-info'] });
      toast({
        title: 'Success',
        description: 'Business information updated successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to update business info:', error);
      toast({
        title: 'Error',
        description: 'Failed to update business information',
        variant: 'destructive',
      });
    },
  });

  const businessInfo = businessData?.businessInfo;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    updateBusinessMutation.mutate({
      companyName: formData.get('companyName') as string,
      companyLogo: formData.get('companyLogo') as string || undefined,
      address: formData.get('address') as string || undefined,
      city: formData.get('city') as string || undefined,
      state: formData.get('state') as string || undefined,
      postalCode: formData.get('postalCode') as string || undefined,
      country: formData.get('country') as string || undefined,
      phone: formData.get('phone') as string || undefined,
      email: formData.get('email') as string || undefined,
      website: formData.get('website') as string || undefined,
      taxNumber: formData.get('taxNumber') as string || undefined,
      gstNumber: formData.get('gstNumber') as string || undefined,
      bankName: formData.get('bankName') as string || undefined,
      bankAccountNumber: formData.get('bankAccountNumber') as string || undefined,
      bankIfsc: formData.get('bankIfsc') as string || undefined,
    });
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-lg">
          Manage your business information and preferences
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company Information */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Building2 className="mr-2 h-5 w-5" />
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="companyName" className="text-slate-300">Company Name *</Label>
                <Input
                  id="companyName"
                  name="companyName"
                  defaultValue={businessInfo?.companyName || ''}
                  required
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="companyLogo" className="text-slate-300">Company Logo URL</Label>
                <Input
                  id="companyLogo"
                  name="companyLogo"
                  type="url"
                  defaultValue={businessInfo?.companyLogo || ''}
                  placeholder="https://example.com/logo.png"
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="address" className="text-slate-300">Address</Label>
              <Textarea
                id="address"
                name="address"
                defaultValue={businessInfo?.address || ''}
                className="min-h-[80px] bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="city" className="text-slate-300">City</Label>
                <Input
                  id="city"
                  name="city"
                  defaultValue={businessInfo?.city || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="state" className="text-slate-300">State</Label>
                <Input
                  id="state"
                  name="state"
                  defaultValue={businessInfo?.state || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="postalCode" className="text-slate-300">Postal Code</Label>
                <Input
                  id="postalCode"
                  name="postalCode"
                  defaultValue={businessInfo?.postalCode || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="country" className="text-slate-300">Country</Label>
                <Input
                  id="country"
                  name="country"
                  defaultValue={businessInfo?.country || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Phone className="mr-2 h-5 w-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="phone" className="text-slate-300 flex items-center">
                  <Phone className="mr-1 h-4 w-4" />
                  Phone
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  defaultValue={businessInfo?.phone || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-slate-300 flex items-center">
                  <Mail className="mr-1 h-4 w-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={businessInfo?.email || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="website" className="text-slate-300 flex items-center">
                  <Globe className="mr-1 h-4 w-4" />
                  Website
                </Label>
                <Input
                  id="website"
                  name="website"
                  type="url"
                  defaultValue={businessInfo?.website || ''}
                  placeholder="https://example.com"
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tax Information */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Hash className="mr-2 h-5 w-5" />
              Tax Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="taxNumber" className="text-slate-300">Tax Number</Label>
                <Input
                  id="taxNumber"
                  name="taxNumber"
                  defaultValue={businessInfo?.taxNumber || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="gstNumber" className="text-slate-300">GST Number</Label>
                <Input
                  id="gstNumber"
                  name="gstNumber"
                  defaultValue={businessInfo?.gstNumber || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Banking Information */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Banknote className="mr-2 h-5 w-5" />
              Banking Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="bankName" className="text-slate-300">Bank Name</Label>
                <Input
                  id="bankName"
                  name="bankName"
                  defaultValue={businessInfo?.bankName || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="bankAccountNumber" className="text-slate-300">Account Number</Label>
                <Input
                  id="bankAccountNumber"
                  name="bankAccountNumber"
                  defaultValue={businessInfo?.bankAccountNumber || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="bankIfsc" className="text-slate-300">IFSC Code</Label>
                <Input
                  id="bankIfsc"
                  name="bankIfsc"
                  defaultValue={businessInfo?.bankIfsc || ''}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={updateBusinessMutation.isPending}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg"
          >
            {updateBusinessMutation.isPending ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
