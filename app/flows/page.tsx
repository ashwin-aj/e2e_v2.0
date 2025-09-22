'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  GitBranch,
  Plus,
  Search,
  Filter,
  Play,
  Edit,
  Trash2,
  MoreHorizontal,
  FileText,
  Settings,
  Copy,
  Download,
  Upload,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { FlowEditor } from '@/components/forms/FlowEditor';
import { TestCaseTable } from '@/components/TestCaseTable';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { apiClient, Flow, TestCase } from '@/lib/apiClient';
import { toast } from 'sonner';
import Link from 'next/link';

// Mock data
const mockFlows: Flow[] = [
  {
    id: '1',
    name: 'E-Commerce Checkout Flow',
    description: 'Complete checkout process testing including payment validation',
    globalVariables: { baseUrl: 'https://api.example.com', timeout: 30000 },
    steps: [
      {
        id: '1',
        flowId: '1',
        application: 'E-Commerce API',
        task: 'User Login',
        description: 'Authenticate user with valid credentials',
        inputVariables: { username: 'testuser', password: 'password123' },
        outputVariables: { authToken: '${response.token}' },
        order: 1,
      },
      {
        id: '2',
        flowId: '1',
        application: 'E-Commerce API',
        task: 'Add to Cart',
        description: 'Add product to shopping cart',
        inputVariables: { productId: 'PROD-001', quantity: 2 },
        outputVariables: { cartId: '${response.cartId}' },
        order: 2,
      },
    ],
    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2025-01-12T10:30:00Z',
  },
  {
    id: '2',
    name: 'User Registration Flow',
    description: 'New user account creation and email verification',
    globalVariables: { apiVersion: 'v2', retryCount: 3 },
    steps: [],
    createdAt: '2025-01-09T14:20:00Z',
    updatedAt: '2025-01-11T16:45:00Z',
  },
];

const mockTestCases: TestCase[] = [
  {
    id: '1',
    name: 'Login Functionality Test',
    description: 'Verify user can login with valid credentials',
    reference: 'TC-001',
    status: 'approved',
    steps: 'Navigate to login page\nEnter valid credentials\nClick login button\nVerify successful login',
    lastUpdated: '2025-01-12T10:00:00Z',
    script: 'describe("Login Test", () => { it("should login successfully", () => { /* test code */ }); });',
  },
  {
    id: '2',
    name: 'Payment Processing Test',
    description: 'Test payment gateway integration',
    reference: 'TC-002',
    status: 'draft',
    steps: 'Add items to cart\nProceed to checkout\nEnter payment details\nConfirm payment',
    lastUpdated: '2025-01-11T15:30:00Z',
    charter: 'Explore payment processing functionality',
    sessionDuration: 60,
  },
];

export default function FlowsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFlow, setSelectedFlow] = useState<Flow | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const queryClient = useQueryClient();

  const { data: flowsData, isLoading: flowsLoading } = useQuery({
    queryKey: ['flows'],
    queryFn: () => Promise.resolve({ data: mockFlows, success: true }),
  });

  const { data: testCasesData, isLoading: testCasesLoading } = useQuery({
    queryKey: ['test-cases'],
    queryFn: () => Promise.resolve({ 
      data: { testCases: mockTestCases, total: mockTestCases.length }, 
      success: true 
    }),
  });

  const createFlowMutation = useMutation({
    mutationFn: async (flowData: Omit<Flow, 'id' | 'createdAt' | 'updatedAt'>) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { 
        data: { 
          ...flowData, 
          id: Date.now().toString(), 
          createdAt: new Date().toISOString(), 
          updatedAt: new Date().toISOString() 
        }, 
        success: true 
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flows'] });
      toast.success('Flow created successfully');
      setIsEditing(false);
    },
    onError: () => {
      toast.error('Failed to create flow');
    },
  });

  const executeFlowMutation = useMutation({
    mutationFn: async (flowId: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      toast.success('Flow execution started');
    },
    onError: () => {
      toast.error('Failed to start flow execution');
    },
  });

  const flows = flowsData?.data || [];
  const testCases = testCasesData?.data?.testCases || [];
  const filteredFlows = flows.filter(flow =>
    flow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    flow.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (flowsLoading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="card" count={1} className="h-16" />
        <SkeletonLoader type="form" count={3} />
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
          <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            Flows & Test Cases
          </h1>
          <p className="text-muted-foreground mt-2">
            Design test flows and manage test cases from SquashTM
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button 
            onClick={() => setIsEditing(true)}
            className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Flow
          </Button>
        </div>
      </motion.div>

      <Tabs defaultValue="flows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="flows" className="flex items-center space-x-2">
            <GitBranch className="h-4 w-4" />
            <span>Test Flows</span>
          </TabsTrigger>
          <TabsTrigger value="test-cases" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Test Cases</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="flows" className="space-y-6">
          {/* Search and Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center space-x-4"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search flows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </motion.div>

          {/* Flow Editor */}
          {isEditing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <FlowEditor
                flow={selectedFlow}
                onSave={async (flowData) => {
                  await createFlowMutation.mutateAsync(flowData);
                }}
                onCancel={() => {
                  setIsEditing(false);
                  setSelectedFlow(null);
                }}
              />
            </motion.div>
          )}

          {/* Flows List */}
          {!isEditing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredFlows.map((flow, index) => (
                <motion.div
                  key={flow.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  whileHover={{ y: -4 }}
                  className="group"
                >
                  <Card className="h-full transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10 border-border/50 bg-gradient-to-br from-card to-card/50">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-lg flex items-center space-x-2">
                            <GitBranch className="h-5 w-5 text-purple-600" />
                            <span>{flow.name}</span>
                          </CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {flow.steps.length} steps
                          </Badge>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedFlow(flow);
                                setIsEditing(true);
                              }}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Flow
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => executeFlowMutation.mutate(flow.id)}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Run Flow
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Copy className="mr-2 h-4 w-4" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Export
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <CardDescription className="line-clamp-2">
                        {flow.description}
                      </CardDescription>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Global Variables</span>
                          <span className="font-medium">
                            {Object.keys(flow.globalVariables).length} defined
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Last Updated</span>
                          <span className="font-medium">
                            {new Date(flow.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-3 border-t border-border/50">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={() => {
                            setSelectedFlow(flow);
                            setIsEditing(true);
                          }}
                        >
                          <Settings className="mr-1 h-3 w-3" />
                          Configure
                        </Button>
                        <Button 
                          size="sm" 
                          className="flex-1 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white"
                          onClick={() => executeFlowMutation.mutate(flow.id)}
                        >
                          <Play className="mr-1 h-3 w-3" />
                          Run Flow
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {filteredFlows.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
                  <GitBranch className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No flows found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? 'Try adjusting your search terms'
                      : 'Get started by creating your first test flow'}
                  </p>
                  {!searchQuery && (
                    <Button 
                      onClick={() => setIsEditing(true)}
                      className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Flow
                    </Button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="test-cases" className="space-y-6">
          <TestCaseTable 
            testCases={testCases}
            loading={testCasesLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}