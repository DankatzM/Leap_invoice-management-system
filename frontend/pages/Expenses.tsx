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
import { Plus, Receipt, Calendar, DollarSign, Building, Tag, FileText } from 'lucide-react';
import backend from '~backend/client';

export default function Expenses() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: expenses, isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: () => backend.invoicing.listExpenses(),
  });

  const createExpenseMutation = useMutation({
    mutationFn: backend.invoicing.createExpense,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Expense recorded successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to record expense:', error);
      toast({
        title: 'Error',
        description: 'Failed to record expense',
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createExpenseMutation.mutate({
      vendorName: formData.get('vendorName') as string,
      expenseDate: new Date(formData.get('expenseDate') as string),
      category: formData.get('category') as string || undefined,
      amount: parseFloat(formData.get('amount') as string),
      taxAmount: parseFloat(formData.get('taxAmount') as string) || 0,
      paymentMethod: formData.get('paymentMethod') as string || undefined,
      referenceNumber: formData.get('referenceNumber') as string || undefined,
      description: formData.get('description') as string || undefined,
      receiptUrl: formData.get('receiptUrl') as string || undefined,
    });
  };

  const expenseCategories = [
    'Office Supplies', 'Travel', 'Meals & Entertainment', 'Professional Services',
    'Software & Subscriptions', 'Equipment', 'Marketing', 'Utilities', 'Rent',
    'Insurance', 'Bank Fees', 'Other'
  ];

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Loading expenses...</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl lg:text-4xl font-bold text-white">Expenses</h1>
          <p className="text-slate-400 text-lg">
            Track and manage business expenses
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-lg mx-auto max-h-[90vh] overflow-y-auto bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle className="text-white">Add New Expense</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="vendorName" className="text-slate-300">Vendor Name *</Label>
                  <Input
                    id="vendorName"
                    name="vendorName"
                    required
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="expenseDate" className="text-slate-300">Expense Date *</Label>
                  <Input
                    id="expenseDate"
                    name="expenseDate"
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    required
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category" className="text-slate-300">Category</Label>
                  <Select name="category">
                    <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {expenseCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="taxAmount" className="text-slate-300">Tax Amount</Label>
                  <Input
                    id="taxAmount"
                    name="taxAmount"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue="0"
                    className="bg-slate-700/50 border-slate-600 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="paymentMethod" className="text-slate-300">Payment Method</Label>
                  <Select name="paymentMethod">
                    <SelectTrigger className="bg-slate-700/50 border-slate-600 text-white">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="check">Check</SelectItem>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="debit_card">Debit Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="referenceNumber" className="text-slate-300">Reference Number</Label>
                <Input
                  id="referenceNumber"
                  name="referenceNumber"
                  className="bg-slate-700/50 border-slate-600 text-white"
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-slate-300">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  className="min-h-[80px] bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <Label htmlFor="receiptUrl" className="text-slate-300">Receipt URL</Label>
                <Input
                  id="receiptUrl"
                  name="receiptUrl"
                  type="url"
                  placeholder="https://example.com/receipt.pdf"
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                />
              </div>
              
              <div className="flex flex-col-reverse sm:flex-row justify-end space-y-2 space-y-reverse sm:space-y-0 sm:space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
                  Cancel
                </Button>
                <Button type="submit" disabled={createExpenseMutation.isPending} className="w-full sm:w-auto bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white border-0">
                  {createExpenseMutation.isPending ? 'Adding...' : 'Add Expense'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {expenses?.expenses.length ? (
        <div className="space-y-4">
          {expenses.expenses.map((expense) => (
            <Card key={expense.id} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-red-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                      <Receipt className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                        <h3 className="text-lg font-semibold text-white">
                          {expense.expenseNumber}
                        </h3>
                        {expense.category && (
                          <div className="flex items-center space-x-1 text-sm bg-slate-700/50 text-slate-300 px-2 py-1 rounded-md">
                            <Tag className="h-3 w-3" />
                            <span>{expense.category}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-400">
                        <div className="flex items-center space-x-1">
                          <Building className="h-4 w-4" />
                          <span>{expense.vendorName}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(expense.expenseDate).toLocaleDateString()}</span>
                        </div>
                        {expense.paymentMethod && (
                          <div className="capitalize">
                            {expense.paymentMethod.replace('_', ' ')}
                          </div>
                        )}
                        {expense.referenceNumber && (
                          <div>Ref: {expense.referenceNumber}</div>
                        )}
                      </div>
                      {expense.description && (
                        <p className="text-slate-300 mt-2">{expense.description}</p>
                      )}
                      {expense.receiptUrl && (
                        <div className="mt-2">
                          <a
                            href={expense.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-blue-400 hover:text-blue-300 text-sm"
                          >
                            <FileText className="h-4 w-4" />
                            <span>View Receipt</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-left lg:text-right">
                    <div className="flex items-center text-2xl font-bold text-red-400">
                      <DollarSign className="h-6 w-6 mr-1" />
                      {expense.totalAmount.toFixed(2)}
                    </div>
                    {expense.taxAmount > 0 && (
                      <p className="text-sm text-slate-400">
                        +${expense.taxAmount.toFixed(2)} tax
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardContent className="text-center py-16">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-red-500 to-orange-600 flex items-center justify-center mb-6">
              <Receipt className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">No expenses recorded yet</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Start recording your business expenses to track costs and manage your finances better.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white border-0 shadow-lg">
              <Plus className="mr-2 h-4 w-4" />
              Add Expense
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
