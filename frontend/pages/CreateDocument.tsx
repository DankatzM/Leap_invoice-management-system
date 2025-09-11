import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, FileText, User, Calendar, Package, DollarSign, RefreshCw } from 'lucide-react';
import backend from '~backend/client';
import type { DocumentType, DocumentItem } from '~backend/invoicing/types';

export default function CreateDocument() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [documentType, setDocumentType] = useState<DocumentType>('invoice');
  const [customerId, setCustomerId] = useState<string>('');
  const [currencyId, setCurrencyId] = useState<string>('');
  const [exchangeRate, setExchangeRate] = useState<string>('1');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [taxRate, setTaxRate] = useState('0');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<DocumentItem[]>([
    { productName: '', description: '', quantity: 1, unitPrice: 0, lineTotal: 0, taxAmount: 0, discountType: 'none', discountValue: 0, discountAmount: 0 }
  ]);

  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => backend.invoicing.listCustomers(),
  });

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => backend.invoicing.listProducts(),
  });

  const { data: currencies } = useQuery({
    queryKey: ['currencies'],
    queryFn: () => backend.invoicing.listCurrencies(),
  });

  const createDocumentMutation = useMutation({
    mutationFn: backend.invoicing.createDocument,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast({
        title: 'Success',
        description: 'Document created successfully',
      });
      navigate(`/documents/${response.document.id}`);
    },
    onError: (error) => {
      console.error('Failed to create document:', error);
      toast({
        title: 'Error',
        description: 'Failed to create document',
        variant: 'destructive',
      });
    },
  });

  const fetchExchangeRateMutation = useMutation({
    mutationFn: ({ fromCurrencyId, toCurrencyId }: { fromCurrencyId: number; toCurrencyId: number }) =>
      backend.invoicing.getExchangeRate({ fromCurrencyId, toCurrencyId, date: new Date(issueDate) }),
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

  const updateItem = (index: number, field: keyof DocumentItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].lineTotal = newItems[index].quantity * newItems[index].unitPrice;
    }
    
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { 
      productName: '', 
      description: '', 
      quantity: 1, 
      unitPrice: 0, 
      lineTotal: 0,
      taxAmount: 0,
      discountType: 'none',
      discountValue: 0,
      discountAmount: 0
    }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const selectProduct = (index: number, productId: string) => {
    const newItems = [...items];
    
    if (!productId || productId === '') {
      newItems[index] = {
        ...newItems[index],
        productId: undefined,
        productName: '',
        description: '',
        unitPrice: 0,
        lineTotal: 0,
      };
    } else {
      const product = products?.products.find(p => p.id === parseInt(productId));
      if (product) {
        const currentQuantity = newItems[index].quantity;
        const newLineTotal = currentQuantity * product.price;
        
        newItems[index] = {
          ...newItems[index],
          productId: product.id,
          productName: product.name,
          description: product.description || '',
          unitPrice: product.price,
          lineTotal: newLineTotal,
        };
      }
    }
    
    setItems(newItems);
  };

  const handleCurrencyChange = (newCurrencyId: string) => {
    setCurrencyId(newCurrencyId);
    
    // Reset exchange rate when currency changes
    if (newCurrencyId) {
      const defaultCurrency = currencies?.currencies.find(c => c.isDefault);
      if (defaultCurrency && parseInt(newCurrencyId) !== defaultCurrency.id) {
        setExchangeRate('1');
      } else {
        setExchangeRate('1');
      }
    }
  };

  const fetchExchangeRate = () => {
    if (!currencyId) {
      toast({
        title: 'Error',
        description: 'Please select a currency first',
        variant: 'destructive',
      });
      return;
    }

    const defaultCurrency = currencies?.currencies.find(c => c.isDefault);
    if (!defaultCurrency) {
      toast({
        title: 'Error',
        description: 'Default currency not found',
        variant: 'destructive',
      });
      return;
    }

    const selectedCurrencyId = parseInt(currencyId);
    if (selectedCurrencyId === defaultCurrency.id) {
      setExchangeRate('1');
      return;
    }

    fetchExchangeRateMutation.mutate({
      fromCurrencyId: defaultCurrency.id,
      toCurrencyId: selectedCurrencyId,
    });
  };

  const selectedCurrency = currencies?.currencies.find(c => c.id === parseInt(currencyId));
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const taxAmount = subtotal * (parseFloat(taxRate) / 100);
  const total = subtotal + taxAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerId) {
      toast({
        title: 'Error',
        description: 'Please select a customer',
        variant: 'destructive',
      });
      return;
    }

    if (!currencyId) {
      toast({
        title: 'Error',
        description: 'Please select a currency',
        variant: 'destructive',
      });
      return;
    }

    if (items.some(item => !item.productName)) {
      toast({
        title: 'Error',
        description: 'Please fill in all product names',
        variant: 'destructive',
      });
      return;
    }

    createDocumentMutation.mutate({
      type: documentType,
      customerId: parseInt(customerId),
      currencyId: parseInt(currencyId),
      exchangeRate: parseFloat(exchangeRate),
      issueDate: new Date(issueDate),
      dueDate: dueDate ? new Date(dueDate) : undefined,
      taxRate: parseFloat(taxRate),
      notes: notes || undefined,
      items: items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
        taxAmount: item.taxAmount || 0,
        discountType: item.discountType || 'none',
        discountValue: item.discountValue || 0,
        discountAmount: item.discountAmount || 0,
      })),
    });
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-bold text-white">Create Document</h1>
        <p className="text-slate-400 text-lg">
          Create a new invoice, quotation, delivery note, or receipt
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Document Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type" className="text-slate-300">Document Type</Label>
                <Select value={documentType} onValueChange={(value) => setDocumentType(value as DocumentType)}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="invoice">Invoice</SelectItem>
                    <SelectItem value="quotation">Quotation</SelectItem>
                    <SelectItem value="delivery_note">Delivery Note</SelectItem>
                    <SelectItem value="receipt">Receipt</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="customer" className="text-slate-300">Customer</Label>
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {customers?.customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id.toString()}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="issueDate" className="text-slate-300">Issue Date</Label>
                <Input
                  id="issueDate"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  required
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              
              <div>
                <Label htmlFor="dueDate" className="text-slate-300">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>
              
              <div>
                <Label htmlFor="taxRate" className="text-slate-300">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>

              <div>
                <Label htmlFor="currency" className="text-slate-300">Currency</Label>
                <Select value={currencyId} onValueChange={handleCurrencyChange}>
                  <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {currencies?.currencies.map((currency) => (
                      <SelectItem key={currency.id} value={currency.id.toString()}>
                        {currency.code} - {currency.name} ({currency.symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {currencyId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="exchangeRate" className="text-slate-300 flex items-center">
                    <DollarSign className="mr-1 h-4 w-4" />
                    Exchange Rate
                  </Label>
                  <div className="flex space-x-2">
                    <Input
                      id="exchangeRate"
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
                    1 {currencies?.currencies.find(c => c.isDefault)?.code} = {exchangeRate} {selectedCurrency?.code}
                  </p>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="notes" className="text-slate-300">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes..."
                className="min-h-[80px] bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Package className="mr-2 h-5 w-5" />
              Items
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="border border-slate-600 rounded-lg p-4 space-y-4 bg-slate-700/30">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-slate-300">Product</Label>
                      <Select
                        value={item.productId?.toString() || ''}
                        onValueChange={(value) => selectProduct(index, value)}
                      >
                        <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="">-- Select a product --</SelectItem>
                          {products?.products.map((product) => (
                            <SelectItem key={product.id} value={product.id.toString()}>
                              {product.name} - {selectedCurrency?.symbol || '$'}{product.price.toFixed(2)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label className="text-slate-300">Product Name</Label>
                      <Input
                        value={item.productName}
                        onChange={(e) => updateItem(index, 'productName', e.target.value)}
                        placeholder="Product name"
                        required
                        className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-slate-300">Description</Label>
                      <Input
                        value={item.description || ''}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                        placeholder="Description"
                        className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-slate-300">Quantity</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                        className="bg-slate-700/50 border-slate-600 text-white"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-slate-300">Unit Price</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                        className="bg-slate-700/50 border-slate-600 text-white"
                      />
                    </div>
                    
                    <div>
                      <Label className="text-slate-300">Total</Label>
                      <Input
                        type="number"
                        value={item.lineTotal.toFixed(2)}
                        readOnly
                        className="bg-slate-600/50 border-slate-600 text-slate-300"
                      />
                    </div>
                    
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1}
                        className="w-full bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <Button type="button" variant="outline" onClick={addItem} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <DollarSign className="mr-2 h-5 w-5" />
              Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-right max-w-sm ml-auto">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal:</span>
                <span>{selectedCurrency?.symbol || '$'}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Tax ({taxRate}%):</span>
                <span>{selectedCurrency?.symbol || '$'}{taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t border-slate-600 pt-2 text-white">
                <span>Total:</span>
                <span>{selectedCurrency?.symbol || '$'}{total.toFixed(2)}</span>
              </div>
              {selectedCurrency && parseFloat(exchangeRate) !== 1 && (
                <p className="text-xs text-slate-400 mt-2">
                  Exchange Rate: 1 {currencies?.currencies.find(c => c.isDefault)?.code} = {exchangeRate} {selectedCurrency.code}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse sm:flex-row justify-end space-y-2 space-y-reverse sm:space-y-0 sm:space-x-2">
          <Button type="button" variant="outline" onClick={() => navigate('/documents')} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
            Cancel
          </Button>
          <Button type="submit" disabled={createDocumentMutation.isPending} className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
            {createDocumentMutation.isPending ? 'Creating...' : 'Create Document'}
          </Button>
        </div>
      </form>
    </div>
  );
}
