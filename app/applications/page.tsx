'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  ExternalLink,
  Edit,
  Trash2,
  AlertCircle,
  CheckCircle,
  GitlabIcon as GitLab,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ApplicationForm } from '@/components/forms/ApplicationForm';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { apiClient, Application } from '@/lib/apiClient';
import { toast } from 'sonner';

// Mock data
const mockApplications: Application[] = [
  {
    id: '1',
    name: 'E-Commerce API',
    description: 'Main e-commerce platform API with user management and payment processing',
    status: 'healthy',
    gitlabProjectId: '12345',
    personalAccessToken: 'glpat-xxxx...',
    githubUrl: 'https://github.com/company/ecommerce-api',
    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2025-01-12T10:30:00Z',
  },
  {
    id: '2',
    name: 'User Dashboard',
    description: 'Customer-facing dashboard for order management and profile settings',
    status: 'warning',
    gitlabProjectId: '67890',
    personalAccessToken: 'glpat-yyyy...',
    githubUrl: 'https://github.com/company/user-dashboard',
    createdAt: '2025-01-08T14:20:00Z',
    updatedAt: '2025-01-11T16:45:00Z',
  },
  {
    id: '3',
    name: 'Payment Gateway',
    description: 'Secure payment processing service with multiple provider integrations',
    status: 'error',
    gitlabProjectId: '11111',
    personalAccessToken: 'glpat-zzzz...',
    createdAt: '2025-01-05T09:15:00Z',
    updatedAt: '2025-01-12T08:20:00Z',
  },
];

const statusConfig = {
  healthy: {
    label: 'Healthy',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  warning: {
    label: 'Warning',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: AlertCircle,
  },
  error: {
    label: 'Error',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: AlertCircle,
  },
};

export default function ApplicationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteApp, setDeleteApp] = useState<Application | null>(null);
  const queryClient = useQueryClient();

  const { data: applicationsData, isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: () => Promise.resolve({ data: mockApplications, success: true }),
  });

  const createAppMutation = useMutation({
    mutationFn: async (appData: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { data: { ...appData, id: Date.now().toString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast.success('Application created successfully');
    },
    onError: () => {
      toast.error('Failed to create application');
    },
  });

  const updateAppMutation = useMutation({
    mutationFn: async ({ id, ...appData }: { id: string } & Partial<Application>) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { data: { id, ...appData, updatedAt: new Date().toISOString() }, success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast.success('Application updated successfully');
    },
    onError: () => {
      toast.error('Failed to update application');
    },
  });

  const deleteAppMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      toast.success('Application deleted successfully');
      setDeleteApp(null);
    },
    onError: () => {
      toast.error('Failed to delete application');
    },
  });

  const applications = applicationsData?.data || [];
  const filteredApplications = applications.filter(app =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (app.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <SkeletonLoader type="card" count={1} className="h-16 w-64" />
          <SkeletonLoader type="card" count={1} className="h-10 w-32" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <SkeletonLoader type="card" count={6} />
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
            Applications
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your GitLab applications and their configurations
          </p>
        </div>
        <ApplicationForm
          onSubmit={async (data) => {
            await createAppMutation.mutateAsync(data);
          }}
        />
      </motion.div>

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
            placeholder="Search applications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </motion.div>

      {/* Applications Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {filteredApplications.map((app, index) => {
          const statusInfo = statusConfig[app.status];
          const StatusIcon = statusInfo.icon;
          
          return (
            <motion.div
              key={app.id}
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
                        <Box className="h-5 w-5 text-purple-600" />
                        <span>{app.name}</span>
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge className={statusInfo.color}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {statusInfo.label}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          ID: {app.gitlabProjectId}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <ApplicationForm
                          application={app}
                          onSubmit={async (data) => {
                            await updateAppMutation.mutateAsync({ id: app.id, ...data });
                          }}
                          trigger={
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                          }
                        />
                        {app.githubUrl && (
                          <DropdownMenuItem asChild>
                            <a href={app.githubUrl} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="mr-2 h-4 w-4" />
                              View on GitHub
                            </a>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteApp(app)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="line-clamp-2">
                    {app.description}
                  </CardDescription>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">GitLab Integration</span>
                      <div className="flex items-center space-x-1 text-orange-600">
                        <GitLab className="h-4 w-4" />
                        <span className="font-medium">Connected</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Last Updated</span>
                      <span className="font-medium">
                        {new Date(app.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-3 border-t border-border/50">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => toast.info('Configuration panel opened')}>
                      Configure
                    </Button>
                    <Button size="sm" className="flex-1 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white" onClick={() => toast.success('Connection test successful!')}>
                      Test Connection
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {filteredApplications.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <Box className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No applications found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? 'Try adjusting your search terms'
                : 'Get started by adding your first application'}
            </p>
            {!searchQuery && (
              <ApplicationForm
                onSubmit={async (data) => {
                  await createAppMutation.mutateAsync(data);
                }}
                trigger={
                  <Button className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Application
                  </Button>
                }
              />
            )}
          </div>
        )}
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteApp} onOpenChange={() => setDeleteApp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the application
              "{deleteApp?.name}" and remove all associated configurations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteApp && deleteAppMutation.mutate(deleteApp.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Application
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}