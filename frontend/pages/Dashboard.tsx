import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Users, Package, DollarSign, TrendingUp, ArrowUpRight, CreditCard, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import backend from '~backend/client';

export default function Dashboard() {
  const { data: statsData } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => backend.invoicing.getDashboardStats(),
  });

  const stats = statsData?.stats;

  const mainStats = [
    {
      title: 'Total Revenue',
      value: `$${(stats?.totalRevenue || 0).toFixed(2)}`,
      icon: DollarSign,
      gradient: 'from-green-500 to-emerald-500',
      change: '+15%',
    },
    {
      title: 'Total Invoices',
      value: stats?.totalInvoices || 0,
      icon: FileText,
      gradient: 'from-blue-500 to-cyan-500',
      change: '+12%',
    },
    {
      title: 'Customers',
      value: stats?.totalCustomers || 0,
      icon: Users,
      gradient: 'from-purple-500 to-pink-500',
      change: '+8%',
    },
    {
      title: 'Products',
      value: stats?.totalProducts || 0,
      icon: Package,
      gradient: 'from-orange-500 to-red-500',
      change: '+5%',
    },
  ];

  const invoiceStats = [
    {
      title: 'Paid Invoices',
      value: stats?.paidInvoices || 0,
      icon: CheckCircle,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
    },
    {
      title: 'Pending Invoices',
      value: stats?.pendingInvoices || 0,
      icon: Clock,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20',
    },
    {
      title: 'Overdue Invoices',
      value: stats?.overdueInvoices || 0,
      icon: AlertTriangle,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
    },
    {
      title: 'Total Expenses',
      value: `$${(stats?.totalExpenses || 0).toFixed(2)}`,
      icon: CreditCard,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
    },
  ];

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

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-lg">
          Welcome back! Here's what's happening with your business.
        </p>
      </div>

      {/* Main Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {mainStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center justify-between space-y-0 pb-2">
                  <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-gradient-to-r ${stat.gradient} flex items-center justify-center`}>
                    <Icon className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
                  </div>
                  <div className="flex items-center space-x-1 text-green-400 text-xs lg:text-sm">
                    <TrendingUp className="h-3 w-3 lg:h-4 lg:w-4" />
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs lg:text-sm font-medium text-slate-400">
                    {stat.title}
                  </p>
                  <p className="text-xl lg:text-3xl font-bold text-white break-words">
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Invoice Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {invoiceStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50 hover:bg-slate-800/70 transition-all duration-200">
              <CardContent className="p-4 lg:p-6">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-xs lg:text-sm font-medium text-slate-400">
                      {stat.title}
                    </p>
                    <p className="text-lg lg:text-2xl font-bold text-white">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-xl lg:text-2xl text-white flex items-center justify-between">
              Recent Documents
              <Link to="/documents">
                <ArrowUpRight className="h-5 w-5 text-slate-400 hover:text-white transition-colors" />
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.recentDocuments && stats.recentDocuments.length > 0 ? (
              <div className="space-y-4">
                {stats.recentDocuments.map((doc) => (
                  <Link key={doc.id} to={`/documents/${doc.id}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-200 space-y-2 sm:space-y-0">
                      <div className="flex items-center space-x-4">
                        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex-shrink-0"></div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <p className="font-medium text-white">{doc.documentNumber}</p>
                            <Badge className={`${getTypeColor(doc.type)} border text-xs`}>
                              {doc.type.replace('_', ' ')}
                            </Badge>
                            <Badge className={`${getStatusColor(doc.status)} border text-xs`}>
                              {doc.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-400">
                            {doc.customer?.name}
                          </p>
                        </div>
                      </div>
                      <div className="text-left sm:text-right flex-shrink-0">
                        <p className="font-bold text-white text-lg">${doc.total.toFixed(2)}</p>
                        <p className="text-sm text-slate-400">
                          {new Date(doc.issueDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                <p className="text-slate-400 text-lg">
                  No documents created yet. Create your first document to get started.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Customers */}
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-xl lg:text-2xl text-white flex items-center justify-between">
              Top Customers
              <Link to="/customers">
                <ArrowUpRight className="h-5 w-5 text-slate-400 hover:text-white transition-colors" />
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.topCustomers && stats.topCustomers.length > 0 ? (
              <div className="space-y-4">
                {stats.topCustomers.map((item, index) => (
                  <div key={item.customer.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-white truncate">{item.customer.name}</p>
                        {item.customer.email && (
                          <p className="text-sm text-slate-400 truncate">{item.customer.email}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-white">${item.totalAmount.toFixed(2)}</p>
                      <p className="text-sm text-slate-400">Total Revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                <p className="text-slate-400 text-lg">
                  No customer data available yet.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Payments */}
      {stats?.recentPayments && stats.recentPayments.length > 0 && (
        <Card className="bg-slate-800/50 backdrop-blur-xl border-slate-700/50">
          <CardHeader>
            <CardTitle className="text-xl lg:text-2xl text-white flex items-center justify-between">
              Recent Payments
              <Link to="/payments">
                <ArrowUpRight className="h-5 w-5 text-slate-400 hover:text-white transition-colors" />
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentPayments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-200">
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></div>
                    <div>
                      <p className="font-medium text-white">Payment Received</p>
                      <p className="text-sm text-slate-400 capitalize">
                        {payment.paymentMethod.replace('_', ' ')} • {new Date(payment.paymentDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-400">+${payment.amount.toFixed(2)}</p>
                    {payment.referenceNumber && (
                      <p className="text-sm text-slate-400">{payment.referenceNumber}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
