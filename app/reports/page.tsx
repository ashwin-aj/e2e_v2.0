'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { DateRange } from 'react-day-picker';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Download,
  Filter,
  Calendar,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
  DollarSign,
  FileText,
  PieChart,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { MetricCard } from '@/components/MetricCard';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Cell,
  Area,
  AreaChart,
  Pie,
} from 'recharts';
import { addDays } from 'date-fns';

// Mock data
const mockReportData = {
  metrics: {
    totalExecutions: 1247,
    successRate: 87.3,
    totalCost: 2456.78,
    averageDuration: 4.2,
  },
  executionTrends: [
    { date: '2025-01-06', successful: 45, failed: 8, pending: 3, cost: 234.56 },
    { date: '2025-01-07', successful: 52, failed: 5, pending: 2, cost: 287.43 },
    { date: '2025-01-08', successful: 38, failed: 12, pending: 5, cost: 198.76 },
    { date: '2025-01-09', successful: 61, failed: 4, pending: 1, cost: 345.21 },
    { date: '2025-01-10', successful: 49, failed: 9, pending: 4, cost: 267.89 },
    { date: '2025-01-11', successful: 28, failed: 3, pending: 1, cost: 156.34 },
    { date: '2025-01-12', successful: 35, failed: 6, pending: 2, cost: 189.67 },
  ],
  flowPerformance: [
    { name: 'E-Commerce API', executions: 234, successRate: 92.3, avgDuration: 3.2, cost: 567.89 },
    { name: 'User Dashboard', executions: 189, successRate: 85.7, avgDuration: 4.8, cost: 423.45 },
    { name: 'Payment Gateway', executions: 156, successRate: 78.2, avgDuration: 6.1, cost: 678.23 },
    { name: 'Auth Service', executions: 143, successRate: 94.1, avgDuration: 2.1, cost: 234.56 },
  ],
  statusDistribution: [
    { name: 'Successful', value: 87.3, color: '#10B981' },
    { name: 'Failed', value: 9.2, color: '#EF4444' },
    { name: 'Pending', value: 3.5, color: '#F59E0B' },
  ],
  costBreakdown: [
    { category: 'Compute', amount: 1234.56, percentage: 50.2 },
    { category: 'Storage', amount: 567.89, percentage: 23.1 },
    { category: 'Network', amount: 345.67, percentage: 14.1 },
    { category: 'Other', amount: 308.66, percentage: 12.6 },
  ],
};

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });

  const handleDateRangeChange = (value: DateRange | undefined) => {
    if (value) {
      setDateRange(value);
    }
  };
  const [selectedFlow, setSelectedFlow] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const { data: reportData, isLoading } = useQuery({
    queryKey: ['reports', dateRange, selectedFlow, selectedStatus],
    queryFn: () => Promise.resolve({ data: mockReportData, success: true }),
  });

  const handleExport = (format: 'csv' | 'json' | 'pdf') => {
    // Mock export functionality
    const blob = new Blob([`Mock ${format.toUpperCase()} export data`], { 
      type: format === 'json' ? 'application/json' : 'text/plain' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date().toISOString().split('T')[0]}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const data = reportData?.data;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="card" count={1} className="h-16" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SkeletonLoader type="card" count={4} />
        </div>
        <SkeletonLoader type="chart" count={2} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent dark:text-white">
            Reports & Analytics
          </h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive insights into your test execution performance and costs
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="text-green-600 border-green-200">
            <TrendingUp className="mr-1 h-3 w-3" />
            Performance Up 12%
          </Badge>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={() => handleExport('csv')}>
              <Download className="mr-2 h-4 w-4" />
              CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport('json')}>
              <Download className="mr-2 h-4 w-4" />
              JSON
            </Button>
            <Button variant="outline" onClick={() => handleExport('pdf')}>
              <Download className="mr-2 h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center space-x-4 p-4 bg-card/50 rounded-lg border"
      >
        <div className="flex items-center space-x-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <DatePickerWithRange
            date={dateRange}
            onDateChange={handleDateRangeChange}
          />
        </div>
        <Select value={selectedFlow} onValueChange={setSelectedFlow}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select flow" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Flows</SelectItem>
            <SelectItem value="1">E-Commerce API</SelectItem>
            <SelectItem value="2">User Dashboard</SelectItem>
            <SelectItem value="3">Payment Gateway</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="running">Running</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </motion.div>

      {/* Key Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <MetricCard
          title="Total Executions"
          value={data?.metrics.totalExecutions.toLocaleString() || '0'}
          change={{ value: 15.2, period: 'from last month' }}
          icon={Activity}
          color="blue"
        />
        <MetricCard
          title="Success Rate"
          value={`${data?.metrics.successRate}%`}
          change={{ value: 3.1, period: 'from last month' }}
          icon={TrendingUp}
          color="green"
        />
        <MetricCard
          title="Total Cost"
          value={`$${data?.metrics.totalCost.toLocaleString()}`}
          change={{ value: -8.4, period: 'from last month' }}
          icon={DollarSign}
          color="yellow"
        />
        <MetricCard
          title="Avg Duration"
          value={`${data?.metrics.averageDuration}m`}
          change={{ value: -12.3, period: 'from last month' }}
          icon={Clock}
          color="purple"
        />
      </motion.div>

      {/* Charts */}
      <Tabs defaultValue="trends" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Execution Trends</TabsTrigger>
          <TabsTrigger value="performance">Flow Performance</TabsTrigger>
          <TabsTrigger value="distribution">Status Distribution</TabsTrigger>
          <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Execution Trends */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="mr-2 h-5 w-5" />
                    Daily Execution Results
                  </CardTitle>
                  <CardDescription>
                    Execution outcomes over the selected period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data?.executionTrends || []}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis />
                        <Tooltip 
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                            color: 'hsl(var(--foreground))'
                          }}
                          itemStyle={{
                            color: 'hsl(var(--foreground))'
                          }}
                          labelStyle={{
                            color: 'hsl(var(--foreground))'
                          }}
                        />
                        <Bar dataKey="successful" stackId="a" fill="#10B981" name="Successful" />
                        <Bar dataKey="failed" stackId="a" fill="#EF4444" name="Failed" />
                        <Bar dataKey="pending" stackId="a" fill="#F59E0B" name="Pending" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Cost Trends */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="mr-2 h-5 w-5" />
                    Daily Cost Trends
                  </CardTitle>
                  <CardDescription>
                    Execution costs over time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data?.executionTrends || []}>
                        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis tickFormatter={(value) => `$${value}`} />
                        <Tooltip 
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          formatter={(value) => [`$${value}`, 'Cost']}
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="cost" 
                          stroke="#8B5CF6" 
                          fill="url(#costGradient)" 
                        />
                        <defs>
                          <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Flow Performance Comparison</CardTitle>
                <CardDescription>
                  Success rates and execution metrics by flow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.flowPerformance || []} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis type="number" domain={[0, 100]} />
                      <YAxis dataKey="name" type="category" width={120} />
                      <Tooltip 
                        formatter={(value) => [`${value}%`, 'Success Rate']}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="successRate" fill="#10B981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <PieChart className="mr-2 h-5 w-5" />
                    Execution Status Distribution
                  </CardTitle>
                  <CardDescription>
                    Overall execution outcomes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsPieChart>
                        <Pie
                          data={data?.statusDistribution || []}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {data?.statusDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [`${value}%`, 'Percentage']}
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                            color: 'hsl(var(--foreground))'
                          }}
                          itemStyle={{
                            color: 'hsl(var(--foreground))'
                          }}
                          labelStyle={{
                            color: 'hsl(var(--foreground))'
                          }}
                        />
                      </RechartsPieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center space-x-4 mt-4">
                    {data?.statusDistribution.map((item) => (
                      <div key={item.name} className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm font-medium dark:text-white">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Cost Breakdown</CardTitle>
                  <CardDescription>
                    Infrastructure cost distribution
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data?.costBreakdown.map((item, index) => (
                      <div key={item.category} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{item.category}</span>
                          <span className="text-sm text-muted-foreground">
                            ${item.amount.toLocaleString()} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.percentage}%` }}
                            transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                            className="bg-gradient-to-r from-red-600 to-red-500 h-2 rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="costs" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Cost Analysis by Flow</CardTitle>
                <CardDescription>
                  Detailed cost breakdown per flow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data?.flowPerformance || []}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="name" />
                      <YAxis tickFormatter={(value) => `$${value}`} />
                      <Tooltip 
                        formatter={(value) => [`$${value}`, 'Cost']}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="cost" fill="#F59E0B" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}