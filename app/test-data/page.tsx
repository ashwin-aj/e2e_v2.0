'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Database,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Download,
  Upload,
  Copy,
  Eye,
  Code,
  FileJson,
  Save,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { toast } from 'sonner';

interface TestDataSet {
  id: string;
  name: string;
  description: string;
  type: 'input' | 'output' | 'global';
  variables: Record<string, any>;
  flowId?: string;
  stepId?: string;
  createdAt: string;
  updatedAt: string;
}

// Mock data
const mockTestData: TestDataSet[] = [
  {
    id: '1',
    name: 'User Authentication Data',
    description: 'Test credentials for user login scenarios',
    type: 'input',
    variables: {
      username: 'testuser@example.com',
      password: 'SecurePass123!',
      rememberMe: true,
      timeout: 30000,
    },
    flowId: '1',
    stepId: '1',
    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2025-01-12T10:30:00Z',
  },
  {
    id: '2',
    name: 'API Response Data',
    description: 'Expected response structure for API calls',
    type: 'output',
    variables: {
      authToken: '${response.token}',
      userId: '${response.user.id}',
      expiresIn: 3600,
      refreshToken: '${response.refreshToken}',
    },
    flowId: '1',
    stepId: '1',
    createdAt: '2025-01-10T08:15:00Z',
    updatedAt: '2025-01-12T10:45:00Z',
  },
  {
    id: '3',
    name: 'Global Configuration',
    description: 'Environment-wide configuration variables',
    type: 'global',
    variables: {
      baseUrl: 'https://api.staging.example.com',
      apiVersion: 'v2',
      retryCount: 3,
      timeout: 30000,
      debugMode: false,
    },
    createdAt: '2025-01-09T14:20:00Z',
    updatedAt: '2025-01-11T16:45:00Z',
  },
];

const typeConfig = {
  input: {
    label: 'Input Variables',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    icon: Database,
  },
  output: {
    label: 'Output Variables',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: FileJson,
  },
  global: {
    label: 'Global Variables',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    icon: Code,
  },
};

export default function TestDataPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [editingData, setEditingData] = useState<TestDataSet | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [jsonView, setJsonView] = useState(false);

  const queryClient = useQueryClient();

  const { data: testDataResponse, isLoading } = useQuery({
    queryKey: ['test-data'],
    queryFn: () => Promise.resolve({ data: mockTestData, success: true }),
  });

  const createDataMutation = useMutation({
    mutationFn: async (data: Omit<TestDataSet, 'id' | 'createdAt' | 'updatedAt'>) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { 
        data: { 
          ...data, 
          id: Date.now().toString(), 
          createdAt: new Date().toISOString(), 
          updatedAt: new Date().toISOString() 
        }, 
        success: true 
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['test-data'] });
      toast.success('Test data created successfully');
      setIsCreating(false);
      setEditingData(null);
    },
    onError: () => {
      toast.error('Failed to create test data');
    },
  });

  const updateDataMutation = useMutation({
    mutationFn: async (data: TestDataSet) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { 
        data: { ...data, updatedAt: new Date().toISOString() }, 
        success: true 
      };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['test-data'] });
      toast.success('Test data updated successfully');
      setEditingData(null);
    },
    onError: () => {
      toast.error('Failed to update test data');
    },
  });

  const testData = testDataResponse?.data || [];
  const filteredData = testData.filter(data => {
    const matchesSearch = data.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         data.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || data.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleSave = async (data: TestDataSet) => {
    if (data.id && data.id !== 'new') {
      await updateDataMutation.mutateAsync(data);
    } else {
      const { id, createdAt, updatedAt, ...newData } = data;
      await createDataMutation.mutateAsync(newData);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader type="card" count={1} className="h-16" />
        <SkeletonLoader type="table" count={6} />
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
            Test Data
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage input variables, output mappings, and global configurations
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import JSON
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export All
          </Button>
          <Button 
            onClick={() => setIsCreating(true)}
            className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Data Set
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
            placeholder="Search test data..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Tabs value={selectedType} onValueChange={setSelectedType} className="w-auto">
          <TabsList>
            <TabsTrigger value="all">All Types</TabsTrigger>
            <TabsTrigger value="input">Input</TabsTrigger>
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="global">Global</TabsTrigger>
          </TabsList>
        </Tabs>
      </motion.div>

      {/* Test Data Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Test Data Sets</CardTitle>
            <CardDescription>
              {filteredData.length} data sets found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Variables</TableHead>
                  <TableHead>Flow/Step</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((data, index) => {
                  const typeInfo = typeConfig[data.type];
                  const TypeIcon = typeInfo.icon;
                  
                  return (
                    <motion.tr
                      key={data.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="group hover:bg-muted/50"
                    >
                      <TableCell>
                        <div>
                          <div className="font-medium">{data.name}</div>
                          <div className="text-sm text-muted-foreground line-clamp-1">
                            {data.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={typeInfo.color}>
                          <TypeIcon className="mr-1 h-3 w-3" />
                          {typeInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium">
                          {Object.keys(data.variables).length} variables
                        </span>
                      </TableCell>
                      <TableCell>
                        {data.flowId ? (
                          <span className="text-sm">
                            Flow {data.flowId}
                            {data.stepId && ` / Step ${data.stepId}`}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">Global</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {new Date(data.updatedAt).toLocaleDateString()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>{data.name}</DialogTitle>
                                <DialogDescription>{data.description}</DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <Label>Variables</Label>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setJsonView(!jsonView)}
                                  >
                                    {jsonView ? 'Table View' : 'JSON View'}
                                  </Button>
                                </div>
                                {jsonView ? (
                                  <pre className="bg-muted p-4 rounded-lg text-sm overflow-auto max-h-96">
                                    {JSON.stringify(data.variables, null, 2)}
                                  </pre>
                                ) : (
                                  <div className="border rounded-lg">
                                    <Table>
                                      <TableHeader>
                                        <TableRow>
                                          <TableHead>Key</TableHead>
                                          <TableHead>Value</TableHead>
                                          <TableHead>Type</TableHead>
                                        </TableRow>
                                      </TableHeader>
                                      <TableBody>
                                        {Object.entries(data.variables).map(([key, value]) => (
                                          <TableRow key={key}>
                                            <TableCell className="font-mono text-sm">{key}</TableCell>
                                            <TableCell className="font-mono text-sm">
                                              {typeof value === 'string' ? `"${value}"` : String(value)}
                                            </TableCell>
                                            <TableCell>
                                              <Badge variant="outline" className="text-xs">
                                                {typeof value}
                                              </Badge>
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => setEditingData(data)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>

      {/* Create/Edit Dialog */}
      <Dialog open={isCreating || !!editingData} onOpenChange={(open) => {
        if (!open) {
          setIsCreating(false);
          setEditingData(null);
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingData ? 'Edit Test Data' : 'Create New Test Data'}
            </DialogTitle>
            <DialogDescription>
              Define variables and their values for test execution
            </DialogDescription>
          </DialogHeader>
          <TestDataEditor
            data={editingData || {
              id: 'new',
              name: '',
              description: '',
              type: 'input',
              variables: {},
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }}
            onSave={handleSave}
            onCancel={() => {
              setIsCreating(false);
              setEditingData(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TestDataEditor({ 
  data, 
  onSave, 
  onCancel 
}: { 
  data: TestDataSet; 
  onSave: (data: TestDataSet) => void; 
  onCancel: () => void; 
}) {
  const [formData, setFormData] = useState(data);
  const [variablesJson, setVariablesJson] = useState(JSON.stringify(data.variables, null, 2));
  const [jsonError, setJsonError] = useState('');

  const handleVariablesChange = (value: string) => {
    setVariablesJson(value);
    try {
      const parsed = JSON.parse(value);
      setFormData(prev => ({ ...prev, variables: parsed }));
      setJsonError('');
    } catch (error) {
      setJsonError('Invalid JSON format');
    }
  };

  const handleSave = () => {
    if (jsonError) {
      toast.error('Please fix JSON errors before saving');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Test data name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <select
            id="type"
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="input">Input Variables</option>
            <option value="output">Output Variables</option>
            <option value="global">Global Variables</option>
          </select>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Describe this test data set"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="variables">Variables (JSON)</Label>
        <Textarea
          id="variables"
          value={variablesJson}
          onChange={(e) => handleVariablesChange(e.target.value)}
          placeholder='{"key": "value", "number": 123, "boolean": true}'
          className="font-mono text-sm min-h-32"
        />
        {jsonError && (
          <p className="text-sm text-destructive">{jsonError}</p>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!!jsonError}>
          <Save className="mr-2 h-4 w-4" />
          Save Data
        </Button>
      </DialogFooter>
    </div>
  );
}