'use client';

import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { 
  Activity, 
  CheckCircle, 
  Clock, 
  Play,
  TrendingUp,
  Users,
  GitBranch,
  ArrowRight,
  Plus
} from 'lucide-react';
import { MetricCard } from '@/components/MetricCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { apiClient, DashboardMetrics } from '@/lib/apiClient';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Mock data for demonstration
const mockDashboardData: DashboardMetrics = {
  totalExecutions: 1247,
  successRate: 87.3,
  averageDuration: '4m 23s',
  activeExecutions: 12,
  executionTrends: [
    { day: 'Mon', successful: 45, failed: 8, pending: 3 },
    { day: 'Tue', successful: 52, failed: 5, pending: 2 },
    { day: 'Wed', successful: 38, failed: 12, pending: 5 },
    { day: 'Thu', successful: 61, failed: 4, pending: 1 },
    { day: 'Fri', successful: 49, failed: 9, pending: 4 },
    { day: 'Sat', successful: 28, failed: 3, pending: 1 },
    { day: 'Sun', successful: 35, failed: 6, pending: 2 },
  ],
  recentExecutions: [
    {
      id: '1',
      flowName: 'API Integration Tests',
      status: 'completed',
      progress: 100,
      duration: '3m 42s',
      startedAt: '2025-01-12T10:30:00Z',
      createdBy: 'John Doe',
      executionTime: 222,
    },
    {
      id: '2',
      flowName: 'E2E User Journey',
      status: 'running',
      progress: 65,
      startedAt: '2025-01-12T11:15:00Z',
      createdBy: 'Jane Smith',
      executionTime: 180,
    },
    {
      id: '3',
      flowName: 'Database Migration Tests',
      status: 'failed',
      progress: 45,
      duration: '1m 58s',
      startedAt: '2025-01-12T09:45:00Z',
      createdBy: 'Mike Johnson',
      executionTime: 118,
    },
  ],
  activeFlows: [
    {
      id: '1',
      name: 'Payment Processing Flow',
      description: 'Complete payment workflow testing',
      globalVariables: {},
      steps: [],
      createdAt: '2025-01-10T08:00:00Z',
      updatedAt: '2025-01-12T10:00:00Z',
    },
    {
      id: '2',
      name: 'User Registration Flow',
      description: 'New user onboarding tests',
      globalVariables: {},
      steps: [],
      createdAt: '2025-01-09T14:30:00Z',
      updatedAt: '2025-01-11T16:20:00Z',
    },
  ],
};

const statusColors = {
  completed: '#10B981',
  running: '#3B82F6',
  failed: '#EF4444',
  pending: '#F59E0B',
};

const pieData = [
  { name: 'Successful', value: 87.3, color: '#10B981' },
  { name: 'Failed', value: 12.7, color: '#EF4444' },
];

export default function DashboardPage() {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => Promise.resolve({ data: mockDashboardData, success: true }),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  const metrics = dashboardData?.data;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonLoader key={i} type="card" count={1} />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <SkeletonLoader type="chart" count={1} />
          <SkeletonLoader type="chart" count={1} />
          <SkeletonLoader type="list" count={3} />
        </div>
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
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Monitor your test executions, flows, and system performance
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="text-green-600 border-green-200">
            <Activity className="mr-1 h-3 w-3" />
            System Healthy
          </Badge>
          <Button asChild>
            <Link href="/flows" className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white">
              <Play className="mr-2 h-4 w-4" />
              Run Flow
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* Metrics Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <MetricCard
          title="Total Executions"
          value={metrics?.totalExecutions.toLocaleString() || '0'}
          change={{ value: 12.5, period: 'from last week' }}
          icon={Activity}
          color="blue"
        />
        <MetricCard
          title="Success Rate"
          value={`${metrics?.successRate}%`}
          change={{ value: 3.2, period: 'from last week' }}
          icon={CheckCircle}
          color="green"
        />
        <MetricCard
          title="Avg Duration"
          value={metrics?.averageDuration || '0s'}
          change={{ value: -8.1, period: 'from last week' }}
          icon={Clock}
          color="yellow"
        />
        <MetricCard
          title="Active Executions"
          value={metrics?.activeExecutions || 0}
          icon={Users}
          color="purple"
        />
      </motion.div>

      {/* Charts and Activity */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Execution Trends Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Execution Trends
              </CardTitle>
              <CardDescription>
                Daily execution results for the past week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics?.executionTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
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

        {/* Success Rate Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Success Rate</CardTitle>
              <CardDescription>
                Overall execution success rate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value}%`, 'Rate']}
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
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-4 mt-4">
                {pieData.map((item) => (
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
      </div>

      {/* Recent Activity and Active Flows */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Executions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Executions</CardTitle>
                <CardDescription>Latest test execution results</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/executions">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {metrics?.recentExecutions.map((execution, index) => (
                <motion.div
                  key={execution.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card/50"
                >
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: statusColors[execution.status] }}
                    />
                    <div>
                      <p className="font-medium text-sm">{execution.flowName}</p>
                      <p className="text-xs text-muted-foreground">
                        by {execution.createdBy}
                      </p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    {execution.status === 'running' ? (
                      <Progress value={execution.progress} className="w-20 h-2" />
                    ) : (
                      <Badge 
                        variant={execution.status === 'completed' ? 'default' : 'destructive'}
                        className="text-xs"
                      >
                        {execution.status}
                      </Badge>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {execution.duration || 'Running...'}
                    </p>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Active Flows */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Active Flows</CardTitle>
                <CardDescription>Recently updated test flows</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/flows">
                  Manage Flows
                  <GitBranch className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {metrics?.activeFlows.map((flow, index) => (
                <motion.div
                  key={flow.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="p-3 rounded-lg border bg-card/50 hover:bg-accent/50 transition-colors cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{flow.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {flow.description}
                      </p>
                    </div>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                    <Badge variant="outline" className="text-xs">
                      {flow.steps.length} steps
                    </Badge>
                    <p className="text-xs text-muted-foreground">
                      Updated {new Date(flow.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              ))}
              
              <Button variant="outline" className="w-full" asChild>
                <Link href="/flows">
                  <Plus className="mr-2 h-4 w-4" />
                  Create New Flow
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}