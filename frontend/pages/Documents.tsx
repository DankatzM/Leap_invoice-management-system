import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, FileText, Eye, Filter } from 'lucide-react';
import backend from '~backend/client';
import type { DocumentType } from '~backend/invoicing/types';

export default function Documents() {
  const [filterType, setFilterType] = useState<DocumentType | 'all'>('all');

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents', filterType],
    queryFn: () => backend.invoicing.listDocuments(
      filterType === 'all' ? {} : { type: filterType }
    ),
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500/20 text-green-400 border-green-500/30';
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

  if (isLoading) {
    return (
      <div className="p-4 lg:p-6">
        <div className="text-center text-slate-400">Loading documents...</div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl lg:text-4xl font-bold text-white">Documents</h1>
          <p className="text-slate-400 text-lg">
            Manage invoices, quotations, delivery notes, and receipts
          </p>
        </div>
        
        <Link to="/documents/new">
          <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
            <Plus className="mr-2 h-4 w-4" />
            New Document
          </Button>
        </Link>
      </div>

      <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Filter className="mr-2 h-5 w-5" />
            Filter Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={filterType} onValueChange={(value) => setFilterType(value as DocumentType | 'all')}>
            <SelectTrigger className="w-full sm:w-48 bg-slate-700/50 border-slate-600 text-white">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all">All Documents</SelectItem>
              <SelectItem value="invoice">Invoices</SelectItem>
              <SelectItem value="quotation">Quotations</SelectItem>
              <SelectItem value="delivery_note">Delivery Notes</SelectItem>
              <SelectItem value="receipt">Receipts</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {documents?.documents.length ? (
        <div className="space-y-4">
          {documents.documents.map((document) => (
            <Card key={document.id} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                        <h3 className="text-lg lg:text-xl font-semibold text-white truncate">
                          {document.documentNumber}
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <Badge className={`${getTypeColor(document.type)} border`}>
                            {document.type.replace('_', ' ')}
                          </Badge>
                          <Badge className={`${getStatusColor(document.status)} border`}>
                            {document.status}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-slate-400 mt-1">
                        {document.customer?.name} • {new Date(document.issueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                    <div className="text-left sm:text-right">
                      <p className="text-2xl font-bold text-white">
                        ${document.total.toFixed(2)}
                      </p>
                      {document.dueDate && (
                        <p className="text-sm text-slate-400">
                          Due: {new Date(document.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    
                    <Link to={`/documents/${document.id}`}>
                      <Button variant="outline" size="sm" className="w-full sm:w-auto bg-slate-700/50 border-slate-600 text-white hover:bg-slate-700 hover:text-white">
                        <Eye className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">View</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardContent className="text-center py-16">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mb-6">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">No documents yet</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Create your first invoice, quotation, delivery note, or receipt to get started with your business.
            </p>
            <Link to="/documents/new">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg">
                <Plus className="mr-2 h-4 w-4" />
                New Document
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
