'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Play,
  Pause,
  Square,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  RotateCcw,
  Trash2,
  Clock,
  User,
  Calendar,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { apiClient, FlowExecution } from '@/lib/apiClient';
import { toast } from 'sonner';
import Link from 'next/link';

// Mock data
const mockExecutions: FlowExecution[] = [
  {
    id: '1',
    flowName: 'E-Commerce API Tests',
    status: 'completed',
    progress: 100,
    duration: '4m 23s',
    startedAt: '2025-01-12T10:30:00Z',
    createdBy: 'John Doe',
    executionTime: 263,
  },
  {
    id: '2',
    flowName: 'User Authentication Flow',
    status: 'running',
    progress: 65,
    startedAt: '2025-01-12T11:15:00Z',
    createdBy: 'Jane Smith',
    executionTime: 180,
  },
  {
    id: '3',
    flowName: 'Payment Gateway Tests',
    status: 'failed',
    progress: 45,
    duration: '2m 18s',
    startedAt: '2025-01-12T09:45:00Z',
    createdBy: 'Mike Johnson',
    executionTime: 138,
  },
  {
    id: '4',
    flowName: 'Database Migration Tests',
    status: 'pending',
    progress: 0,
    startedAt: '2025-01-12T12:00:00Z',
    createdBy: 'Sarah Wilson',
    executionTime: 0,
  },
  {
    id: '5',
    flowName: 'Integration Test Suite',
    status: 'completed',
    progress: 100,
    duration: '8m 45s',
    startedAt: '2025-01-12T08:30:00Z',
    createdBy: 'Alex Brown',
    executionTime: 525,
  },
];

const statusConfig = {
  running: {
    label: 'Running',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: Play,
  },
  completed: {
    label: 'Completed',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: Activity,
  },
  failed: {
    label: 'Failed',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: Square,
  },
  pending: {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: Clock,
  },
};

export default function ExecutionsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const queryClient = useQueryClient();

  const { data: executionsData, isLoading } = useQuery({
    queryKey: ['executions', currentPage, pageSize, statusFilter, searchQuery],
    queryFn: () => Promise.resolve({ 
      data: { 
        executions: mockExecutions.filter(exec => {
          const matchesSearch = exec.flowName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                               exec.createdBy.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesStatus = statusFilter === 'all' || exec.status === statusFilter;
          return matchesSearch && matchesStatus;
        }),
        total: mockExecutions.length 
      }, 
      success: true 
    }),
  });

  const stopExecutionMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['executions'] });
      toast.success('Execution stopped successfully');
    },
    onError: () => {
      toast.error('Failed to stop execution');
    },
  });

  const retryExecutionMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['executions'] });
      toast.success('Execution restarted successfully');
    },
    onError: () => {
      toast.error('Failed to restart execution');
    },
  });

  const executions = executionsData?.data?.executions || [];
  const total = executionsData?.data?.total || 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <SkeletonLoader type="card" count={1} className="h-16 w-64" />
          <SkeletonLoader type="card" count={1} className="h-10 w-32" />
        </div>
        <SkeletonLoader type="table" count={8} />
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
            Executions
          </h1>
          <p className="text-muted-foreground mt-2">
            Monitor and manage your test execution runs
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Badge variant="outline" className="text-blue-600 border-blue-200">
            <Activity className="mr-1 h-3 w-3" />
            {executions.filter(e => e.status === 'running').length} Running
          </Badge>
          <Button asChild>
            <Link href="/flows" className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white">
              <Play className="mr-2 h-4 w-4" />
              New Execution
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center space-x-4"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search executions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </motion.div>

      {/* Executions Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Recent Executions</CardTitle>
            <CardDescription>
              {total} total executions found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Flow Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {executions.map((execution, index) => {
                  const statusInfo = statusConfig[execution.status];
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <motion.tr
                      key={execution.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="group hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">
                        <Link 
                          href={`/executions/${execution.id}`}
                          className="hover:text-red-600 transition-colors"
                        >
                          {execution.flowName}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusInfo.color}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {statusInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Progress value={execution.progress} className="w-16 h-2" />
                          <span className="text-sm text-muted-foreground">
                            {execution.progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">
                            {execution.duration || 'Running...'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">
                            {new Date(execution.startedAt).toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{execution.createdBy}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/executions/${execution.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </Link>
                            </DropdownMenuItem>
                            {execution.status === 'running' && (
                              <DropdownMenuItem
                                onClick={() => stopExecutionMutation.mutate(execution.id)}
                              >
                                <Pause className="mr-2 h-4 w-4" />
                                Stop Execution
                              </DropdownMenuItem>
                            )}
                            {(execution.status === 'failed' || execution.status === 'completed') && (
                              <DropdownMenuItem
                                onClick={() => retryExecutionMutation.mutate(execution.id)}
                              >
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Retry
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}