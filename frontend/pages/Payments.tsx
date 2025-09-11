import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Plus, CreditCard, Calendar, DollarSign, FileText, User, RefreshCw } from 'lucide-react';
import backend from '~backend/client';
import type { PaymentMethod } from '~backend/invoicing/types';

export default function Payments() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string>('');
  const [selectedCurrencyId, setSelectedCurrencyId] = useState<string>('');
  const [exchangeRate, setExchangeRate] = useState<string>('1');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: payments, isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () => backend.invoicing.listPayments(),
  });

  const { data: documents } = useQuery({
    queryKey: ['documents'],
    queryFn: () => backend.invoicing.listDocuments({ limit: 100 }),
  });

  const { data: currencies } = useQuery({
    queryKey: ['currencies'],
    queryFn: () => backend.invoicing.listCurrencies(),
  });

  const createPaymentMutation = useMutation({
    mutationFn: backend.invoicing.createPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsDialogOpen(false);
      setSelectedDocumentId('');
      setSelectedCurrencyId('');
      setExchangeRate('1');
      toast({
        title: 'Success',
        description: 'Payment recorded successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to record payment:', error);
      toast({
        title: 'Error',
        description: 'Failed to record payment',
        variant: 'destructive',
      });
    },
  });

  const fetchExchangeRateMutation = useMutation({
    mutationFn: ({ fromCurrencyId, toCurrencyId }: { fromCurrencyId: number; toCurrencyId: number }) =>
      backend.invoicing.getExchangeRate({ fromCurrencyId, toCurrencyId, date: new Date() }),
    onSuccess: (response) => {
      setExchangeRate(response.rate.toString());
      toast({
        title: 'Success',
        description: 'Exchange rate updated',
      });
    },
    onError: (error) => {
      console.error('Failed to fetch exchange rate:', error);
      toast({
        title: 'Warning',
        description: 'Could not fetch exchange rate, please enter manually',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const paymentData: any = {
      documentId: parseInt(formData.get('documentId') as string),
      paymentDate: new Date(formData.get('paymentDate') as string),
      amount: parseFloat(formData.get('amount') as string),
      paymentMethod: formData.get('paymentMethod') as PaymentMethod,
      referenceNumber: formData.get('referenceNumber') as string || undefined,
      notes: formData.get('notes') as string || undefined,
    };

    if (selectedCurrencyId) {
      paymentData.currencyId = parseInt(selectedCurrencyId);
      paymentData.exchangeRate = parseFloat(exchangeRate);
    }
    
    createPaymentMutation.mutate(paymentData);
  };

  const handleDocumentChange = (documentId: string) => {
    setSelectedDocumentId(documentId);
    // Reset currency and exchange rate when document changes
    setSelectedCurrencyId('');
    setExchangeRate('1');
  };

  const handleCurrencyChange = (currencyId: string) => {
    setSelectedCurrencyId(currencyId);
    setExchangeRate('1');
  };

  const fetchExchangeRate = () => {
    if (!selectedCurrencyId || !selectedDocumentId) {
      toast({
        title: 'Error',
        description: 'Please select both document and currency',
        variant: 'destructive',
      });
      return;
    }

    const selectedDocument = documents?.documents.find(d => d.id === parseInt(selectedDocumentId));
    if (!selectedDocument?.currencyId) {
      toast({
        title: 'Error',
        description: 'Document currency not found',
        variant: 'destructive',
      });
      return;
    }

    const paymentCurrencyId = parseInt(selectedCurrencyId);
    if (paymentCurrencyId === selectedDocument.currencyId) {
      setExchangeRate('1');
      return;
    }

    fetchExchangeRateMutation.mutate({
      fromCurrencyId: paymentCurrencyId,
      toCurrencyId: selectedDocument.currencyId,
    });
  };

  const unpaidDocuments = documents?.documents.filter(doc => 
    doc.status !== 'paid' && doc.status !== 'cancelled'
  ) || [];

  const selectedDocument = documents?.documents.find(d => d.id === parseInt(selectedDocumentId));
  const selectedCurrency = currencies?.currencies.find(c => c.id === parseInt(selectedCurrencyId));
  const documentCurrency = selectedDocument?.currency;

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Loading payments...</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl lg:text-4xl font-bold text-white">Payments</h1>
          <p className="text-slate-400 text-lg">
            Track and manage payment records
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Record Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-lg mx-auto max-h-[90vh] overflow-y-auto bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-white">Record New Payment</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="documentId" className="text-slate-300">Document *</Label>
                <Select name="documentId" value={selectedDocumentId} onValueChange={handleDocumentChange} required>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                    <SelectValue placeholder="Select document" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {unpaidDocuments.map((doc) => (
                      <SelectItem key={doc.id} value={doc.id.toString()}>
                        {doc.documentNumber} - {doc.customer?.name} ({doc.currency?.symbol || '$'}{doc.total.toFixed(2)} {doc.currency?.code || 'USD'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="amount" className="text-slate-300">Amount *</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="paymentDate" className="text-slate-300">Payment Date *</Label>
                  <Input
                    id="paymentDate"
                    name="paymentDate"
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    required
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="currencyId" className="text-slate-300">Payment Currency</Label>
                <Select name="currencyId" value={selectedCurrencyId} onValueChange={handleCurrencyChange}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                    <SelectValue placeholder="Select currency (optional)" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="">Use document currency</SelectItem>
                    {currencies?.currencies.map((currency) => (
                      <SelectItem key={currency.id} value={currency.id.toString()}>
                        {currency.code} - {currency.name} ({currency.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedDocument && (
                  <p className="text-xs text-slate-400 mt-1">
                    Document currency: {documentCurrency?.code || 'USD'} ({documentCurrency?.symbol || '$'})
                  </p>
                )}
              </div>

              {selectedCurrencyId && selectedDocument && parseInt(selectedCurrencyId) !== selectedDocument.currencyId && (
                <div>
                  <Label htmlFor="exchangeRate" className="text-slate-300 flex items-center">
                    <DollarSign className="mr-1 h-4 w-4" />
                    Exchange Rate
                  </Label>
                  <div className="flex space-x-2">
                    <Input
                      id="exchangeRate"
                      name="exchangeRate"
                      type="number"
                      step="0.000001"
                      min="0"
                      value={exchangeRate}
                      onChange={(e) => setExchangeRate(e.target.value)}
                      className="bg-slate-700/50 border-slate-600 text-white"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={fetchExchangeRate}
                      disabled={fetchExchangeRateMutation.isPending}
                      className="bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white"
                    >
                      {fetchExchangeRateMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    1 {selectedCurrency?.code} = {exchangeRate} {documentCurrency?.code}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="paymentMethod" className="text-slate-300">Payment Method *</Label>
                  <Select name="paymentMethod" required>
                    <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="stripe">Stripe</SelectItem>
                      <SelectItem value="razorpay">Razorpay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="referenceNumber" className="text-slate-300">Reference Number</Label>
                  <Input
                    id="referenceNumber"
                    name="referenceNumber"
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes" className="text-slate-300">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  className="min-h-[80px] bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>
              
              <div className="flex flex-col-reverse sm:flex-row justify-end space-y-2 space-y-reverse sm:space-y-0 sm:space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
                  Cancel
                </Button>
                <Button type="submit" disabled={createPaymentMutation.isPending} className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white border-0">
                  {createPaymentMutation.isPending ? 'Recording...' : 'Record Payment'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {payments?.payments.length ? (
        <div className="space-y-4">
          {payments.payments.map((payment) => (
            <Card key={payment.id} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                        <h3 className="text-lg font-semibold text-white">
                          Payment Received
                        </h3>
                        <div className="flex items-center space-x-2 text-sm text-slate-400">
                          <FileText className="h-4 w-4" />
                          <span>{payment.documentNumber}</span>
                        </div>
                        {payment.currency && (
                          <div className="flex items-center space-x-1 text-sm bg-slate-700/50 text-slate-300 px-2 py-1 rounded-md">
                            <DollarSign className="h-3 w-3" />
                            <span>{payment.currency.code}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-400">
                        <div className="flex items-center space-x-1">
                          <User className="h-4 w-4" />
                          <span>{payment.customerName}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(payment.paymentDate).toLocaleDateString()}</span>
                        </div>
                        <div className="capitalize">
                          {payment.paymentMethod.replace('_', ' ')}
                        </div>
                        {payment.referenceNumber && (
                          <div>Ref: {payment.referenceNumber}</div>
                        )}
                        {payment.exchangeRate && payment.exchangeRate !== 1 && (
                          <div>Rate: {payment.exchangeRate.toFixed(4)}</div>
                        )}
                      </div>
                      {payment.notes && (
                        <p className="text-slate-300 mt-2">{payment.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-left lg:text-right">
                    <div className="flex items-center text-2xl font-bold text-green-400">
                      <span>{payment.currency?.symbol || '$'}</span>
                      <span className="ml-1">{payment.amount.toFixed(2)}</span>
                    </div>
                    {payment.currency && (
                      <p className="text-sm text-slate-400">
                        {payment.currency.code}
                      </p>
                    )}
                    <p className="text-sm text-slate-400">
                      {new Date(payment.createdAt).toLocaleDateString()}
                    </p>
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
              <CreditCard className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">No payments recorded yet</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Start recording payments to track your revenue and manage your cash flow effectively.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Record Payment
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
