import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, Download, Building2, Calendar, Hash, User, DollarSign } from 'lucide-react';
import backend from '~backend/client';
import type { DocumentStatus } from '~backend/invoicing/types';

export default function DocumentView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documentData, isLoading } = useQuery({
    queryKey: ['document', id],
    queryFn: () => backend.invoicing.getDocument({ id: parseInt(id!) }),
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: DocumentStatus) => 
      backend.invoicing.updateDocumentStatus({ id: parseInt(id!), status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document', id] });
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast({
        title: 'Success',
        description: 'Document status updated successfully',
      });
    },
    onError: (error) => {
      console.error('Failed to update status:', error);
      toast({
        title: 'Error',
        description: 'Failed to update document status',
        variant: 'destructive',
      });
    },
  });

  const handleStatusChange = (status: DocumentStatus) => {
    updateStatusMutation.mutate(status);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Loading document...</div>
      </div>
    );
  }

  if (!documentData) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Document not found</div>
      </div>
    );
  }

  const { document } = documentData;
  const currencySymbol = document.currency?.symbol || '$';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'partially_paid': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'sent': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'overdue': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'cancelled': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'invoice': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'quotation': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'delivery_note': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'receipt': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="p-4 lg:p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button variant="outline" onClick={() => navigate('/documents')} className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Documents
            </Button>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white">{document.documentNumber}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge className={`${getTypeColor(document.type)} border`}>
                  {document.type.replace('_', ' ')}
                </Badge>
                <Badge className={`${getStatusColor(document.status)} border`}>
                  {document.status.replace('_', ' ')}
                </Badge>
                {document.currency && (
                  <Badge variant="outline" className="border-slate-600 text-slate-300">
                    {document.currency.code}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
            <Select value={document.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full sm:w-40 bg-slate-700/50 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="partially_paid">Partially Paid</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            
            <Button onClick={handlePrint} className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
              <Download className="mr-2 h-4 w-4" />
              Print
            </Button>
          </div>
        </div>

        {/* Document Template */}
        <div className="bg-white text-black print:shadow-none shadow-2xl rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold mb-2">InvoiceHub</h1>
                <p className="text-blue-100">Professional Invoicing System</p>
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-bold capitalize">{document.type.replace('_', ' ')}</h2>
                <p className="text-blue-100 text-lg">{document.documentNumber}</p>
              </div>
            </div>
          </div>

          {/* Document Info & Customer Info */}
          <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <Hash className="mr-2 h-5 w-5 text-blue-600" />
                  Document Information
                </h3>
                <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-600">Document Number:</span>
                    <span className="text-gray-800">{document.documentNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-600">Issue Date:</span>
                    <span className="text-gray-800">{new Date(document.issueDate).toLocaleDateString()}</span>
                  </div>
                  {document.dueDate && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Due Date:</span>
                      <span className="text-gray-800">{new Date(document.dueDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-600">Status:</span>
                    <span className="px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 capitalize">
                      {document.status.replace('_', ' ')}
                    </span>
                  </div>
                  {document.currency && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Currency:</span>
                      <span className="text-gray-800">{document.currency.code} - {document.currency.name}</span>
                    </div>
                  )}
                  {document.exchangeRate !== 1 && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">Exchange Rate:</span>
                      <span className="text-gray-800">{document.exchangeRate.toFixed(6)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <User className="mr-2 h-5 w-5 text-blue-600" />
                  Bill To
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-bold text-gray-800 text-lg mb-2">{document.customer?.name}</h4>
                  {document.customer?.email && (
                    <p className="text-gray-600 mb-1">{document.customer.email}</p>
                  )}
                  {document.customer?.phone && (
                    <p className="text-gray-600 mb-1">{document.customer.phone}</p>
                  )}
                  {document.customer?.address && (
                    <p className="text-gray-600 mb-1">{document.customer.address}</p>
                  )}
                  {document.customer?.city && (
                    <p className="text-gray-600">{document.customer.city}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="px-8 pb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Building2 className="mr-2 h-5 w-5 text-blue-600" />
              Items & Services
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Description</th>
                    <th className="text-center py-4 px-4 font-semibold text-gray-700">Qty</th>
                    <th className="text-right py-4 px-4 font-semibold text-gray-700">Unit Price</th>
                    <th className="text-right py-4 px-4 font-semibold text-gray-700">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {document.items.map((item, index) => (
                    <tr key={item.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-medium text-gray-800">{item.productName}</div>
                          {item.description && (
                            <div className="text-sm text-gray-600 mt-1">{item.description}</div>
                          )}
                        </div>
                      </td>
                      <td className="text-center py-4 px-4 text-gray-800">{item.quantity}</td>
                      <td className="text-right py-4 px-4 text-gray-800">{currencySymbol}{item.unitPrice.toFixed(2)}</td>
                      <td className="text-right py-4 px-4 font-medium text-gray-800">{currencySymbol}{item.lineTotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary */}
          <div className="px-8 pb-8">
            <div className="flex justify-end">
              <div className="w-full max-w-sm">
                <div className="bg-gray-50 rounded-lg p-6 space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>{currencySymbol}{document.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax ({document.taxRate}%):</span>
                    <span>{currencySymbol}{document.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-gray-300 pt-3">
                    <div className="flex justify-between text-xl font-bold text-gray-800">
                      <span>Total:</span>
                      <span>{currencySymbol}{document.total.toFixed(2)}</span>
                    </div>
                    {document.currency && (
                      <p className="text-sm text-gray-600 mt-1">
                        Amount in {document.currency.name} ({document.currency.code})
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            {document.notes && (
              <div className="mt-8 p-6 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-blue-600" />
                  Notes & Comments
                </h4>
                <p className="text-gray-600 leading-relaxed">{document.notes}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-100 p-6 text-center">
            <p className="text-gray-600 text-sm">
              Thank you for your business! For any questions, please contact us.
            </p>
            <p className="text-gray-500 text-xs mt-2">
              Generated by InvoiceHub • Professional Invoicing System
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
