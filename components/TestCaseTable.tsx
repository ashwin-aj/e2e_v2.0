'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Play,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { TestCase } from '@/lib/apiClient';

interface TestCaseTableProps {
  testCases: TestCase[];
  loading?: boolean;
}

const statusConfig = {
  approved: {
    label: 'Approved',
    color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    icon: CheckCircle,
  },
  draft: {
    label: 'Draft',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    icon: AlertCircle,
  },
  obsolete: {
    label: 'Obsolete',
    color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    icon: XCircle,
  },
};

export function TestCaseTable({ testCases, loading }: TestCaseTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTestCase, setSelectedTestCase] = useState<TestCase | null>(null);

  const filteredTestCases = testCases.filter(testCase =>
    testCase.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    testCase.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (testCase.reference && testCase.reference.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonLoader type="card" count={1} className="h-16" />
        <SkeletonLoader type="table" count={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-4"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search test cases..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
        <Button className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white">
          Configure Testcase
        </Button>
      </motion.div>

      {/* Test Cases Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Test Cases from SquashTM
            </CardTitle>
            <CardDescription>
              {filteredTestCases.length} test cases found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTestCases.map((testCase, index) => {
                  const statusInfo = statusConfig[testCase.status];
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <motion.tr
                      key={testCase.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="group hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">
                        {testCase.name}
                      </TableCell>
                      <TableCell>
                        {testCase.reference && (
                          <Badge variant="outline" className="font-mono text-xs">
                            {testCase.reference}
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusInfo.color}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {statusInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className="text-sm line-clamp-2">{testCase.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">
                            {new Date(testCase.lastUpdated).toLocaleDateString()}
                          </span>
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
                            <DropdownMenuItem onClick={() => setSelectedTestCase(testCase)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit in SquashTM
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Play className="mr-2 h-4 w-4" />
                              Add to Flow
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>

            {filteredTestCases.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No test cases found</p>
                <p className="text-sm">
                  {searchQuery
                    ? 'Try adjusting your search terms'
                    : 'Test cases will appear here when loaded from SquashTM'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Test Case Details Dialog */}
      <Dialog open={!!selectedTestCase} onOpenChange={() => setSelectedTestCase(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>{selectedTestCase?.name}</span>
            </DialogTitle>
            <DialogDescription>
              {selectedTestCase?.reference && (
                <Badge variant="outline" className="font-mono text-xs mr-2">
                  {selectedTestCase.reference}
                </Badge>
              )}
              {selectedTestCase?.description}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTestCase && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Status</h4>
                  <Badge className={statusConfig[selectedTestCase.status].color}>
                    {statusConfig[selectedTestCase.status].label}
                  </Badge>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Last Updated</h4>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedTestCase.lastUpdated).toLocaleString()}
                  </p>
                </div>
              </div>

              {selectedTestCase.steps && (
                <div>
                  <h4 className="font-medium mb-2">Test Steps</h4>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm whitespace-pre-wrap">{selectedTestCase.steps}</pre>
                  </div>
                </div>
              )}

              {selectedTestCase.script && (
                <div>
                  <h4 className="font-medium mb-2">Automation Script</h4>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm font-mono overflow-x-auto">{selectedTestCase.script}</pre>
                  </div>
                </div>
              )}

              {selectedTestCase.charter && (
                <div>
                  <h4 className="font-medium mb-2">Test Charter</h4>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm">{selectedTestCase.charter}</p>
                    {selectedTestCase.sessionDuration && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Session Duration: {selectedTestCase.sessionDuration} minutes
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedTestCase(null)}>
                  Close
                </Button>
                <Button>
                  <Play className="mr-2 h-4 w-4" />
                  Add to Flow
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}