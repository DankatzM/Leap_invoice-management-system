import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Building2, CreditCard, Globe, Phone, Mail, MapPin, Hash, Banknote, Plus, DollarSign, TrendingUp } from 'lucide-react';
import backend from '~backend/client';

export default function Settings() {
  const [isExchangeRateDialogOpen, setIsExchangeRateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: businessData } = useQuery({
    queryKey: ['business-info'],
    queryFn: () => backend.invoicing.getBusinessInfo(),
  });

  const { data: currencies } = useQuery({
    queryKey: ['currencies'],
    queryFn: () => backend.invoicing.listCurrencies(),
  });

  const { data: exchangeRates } = useQuery({
    queryKey: ['exchange-rates'],
    queryFn: () => backend.invoicing.listExchangeRates(),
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

  const createExchangeRateMutation = useMutation({
    mutationFn: backend.invoicing.createExchangeRate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exchange-rates'] });
      setIsExchangeRateDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Exchange rate created successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to create exchange rate:', error);
      toast({
        title: 'Error',
        description: 'Failed to create exchange rate',
        variant: 'destructive',
      });
    },
  });

  const businessInfo = businessData?.businessInfo;

  const handleBusinessSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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

  const handleExchangeRateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createExchangeRateMutation.mutate({
      fromCurrencyId: parseInt(formData.get('fromCurrencyId') as string),
      toCurrencyId: parseInt(formData.get('toCurrencyId') as string),
      rate: parseFloat(formData.get('rate') as string),
      effectiveDate: new Date(formData.get('effectiveDate') as string),
    });
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-lg">
          Manage your business information and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <form onSubmit={handleBusinessSubmit} className="space-y-6">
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

        {/* Currency & Exchange Rates */}
        <div className="space-y-6">
          {/* Available Currencies */}
          <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Currencies
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currencies?.currencies.length ? (
                <div className="space-y-3">
                  {currencies.currencies.map((currency) => (
                    <div key={currency.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-white">{currency.code}</span>
                          {currency.isDefault && (
                            <Badge variant="outline" className="border-green-500 text-green-400 text-xs">
                              Default
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-400">{currency.name}</p>
                      </div>
                      <span className="text-xl text-slate-300">{currency.symbol}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-center py-4">No currencies available</p>
              )}
            </CardContent>
          </Card>

          {/* Exchange Rates */}
          <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <div className="flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5" />
                  Exchange Rates
                </div>
                <Dialog open={isExchangeRateDialogOpen} onOpenChange={setIsExchangeRateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                      <Plus className="mr-1 h-3 w-3" />
                      Add Rate
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-slate-800 border-slate-700 text-white">
                    <DialogHeader>
                      <DialogTitle className="text-white">Add Exchange Rate</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleExchangeRateSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="fromCurrencyId" className="text-slate-300">From Currency *</Label>
                          <Select name="fromCurrencyId" required>
                            <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              {currencies?.currencies.map((currency) => (
                                <SelectItem key={currency.id} value={currency.id.toString()}>
                                  {currency.code} - {currency.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="toCurrencyId" className="text-slate-300">To Currency *</Label>
                          <Select name="toCurrencyId" required>
                            <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-slate-700">
                              {currencies?.currencies.map((currency) => (
                                <SelectItem key={currency.id} value={currency.id.toString()}>
                                  {currency.code} - {currency.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="rate" className="text-slate-300">Exchange Rate *</Label>
                          <Input
                            id="rate"
                            name="rate"
                            type="number"
                            step="0.000001"
                            min="0"
                            required
                            className="bg-slate-700/50 border-slate-600 text-white"
                          />
                        </div>
                        <div>
                          <Label htmlFor="effectiveDate" className="text-slate-300">Effective Date *</Label>
                          <Input
                            id="effectiveDate"
                            name="effectiveDate"
                            type="date"
                            defaultValue={new Date().toISOString().split('T')[0]}
                            required
                            className="bg-slate-700/50 border-slate-600 text-white"
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setIsExchangeRateDialogOpen(false)} className="bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
                          Cancel
                        </Button>
                        <Button type="submit" disabled={createExchangeRateMutation.isPending} className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                          {createExchangeRateMutation.isPending ? 'Adding...' : 'Add Rate'}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {exchangeRates?.exchangeRates.length ? (
                <div className="space-y-3">
                  {exchangeRates.exchangeRates.slice(0, 10).map((rate) => (
                    <div key={rate.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30">
                      <div>
                        <div className="flex items-center space-x-2 text-sm">
                          <span className="font-medium text-white">
                            {rate.fromCurrency.code} → {rate.toCurrency.code}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {new Date(rate.effectiveDate).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-mono text-white">{rate.rate.toFixed(6)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-center py-4">No exchange rates configured</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
