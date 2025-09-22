'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Trash2,
  GripVertical,
  Settings,
  Play,
  Save,
  X,
  Code,
  Database,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Flow, FlowStep } from '@/lib/apiClient';

interface FlowEditorProps {
  flow?: Flow | null;
  onSave: (flow: Omit<Flow, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

export function FlowEditor({ flow, onSave, onCancel }: FlowEditorProps) {
  const [formData, setFormData] = useState<Omit<Flow, 'id' | 'createdAt' | 'updatedAt'>>({
    name: flow?.name || '',
    description: flow?.description || '',
    globalVariables: flow?.globalVariables || {},
    steps: flow?.steps || [],
  });

  const [globalVarsJson, setGlobalVarsJson] = useState(
    JSON.stringify(flow?.globalVariables || {}, null, 2)
  );
  const [jsonError, setJsonError] = useState('');

  const handleGlobalVarsChange = (value: string) => {
    setGlobalVarsJson(value);
    try {
      const parsed = JSON.parse(value);
      setFormData(prev => ({ ...prev, globalVariables: parsed }));
      setJsonError('');
    } catch (error) {
      setJsonError('Invalid JSON format');
    }
  };

  const addStep = () => {
    const newStep: Omit<FlowStep, 'id' | 'flowId'> = {
      application: '',
      task: '',
      description: '',
      inputVariables: {},
      outputVariables: {},
      order: formData.steps.length + 1,
    };
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, { ...newStep, id: Date.now().toString(), flowId: 'temp' }],
    }));
  };

  const updateStep = (index: number, step: Partial<FlowStep>) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map((s, i) => i === index ? { ...s, ...step } : s),
    }));
  };

  const removeStep = (index: number) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index).map((step, i) => ({ ...step, order: i + 1 })),
    }));
  };

  const handleSave = () => {
    if (jsonError) {
      return;
    }
    onSave(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{flow ? 'Edit Flow' : 'Create New Flow'}</span>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={onCancel}>
                <X className="mr-2 h-4 w-4" />
                Discard
              </Button>
              <Button onClick={handleSave} disabled={!!jsonError}>
                <Save className="mr-2 h-4 w-4" />
                Save
              </Button>
            </div>
          </CardTitle>
          <CardDescription>
            Design your test flow by configuring steps and variables
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="flow-name">Flow Name</Label>
                <Input
                  id="flow-name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter flow name"
                />
              </div>
              <div className="space-y-2">
                <Label>Steps</Label>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">{formData.steps.length} steps</Badge>
                  <Button size="sm" variant="outline" onClick={addStep}>
                    <Plus className="mr-1 h-3 w-3" />
                    Add Step
                  </Button>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="flow-description">Description</Label>
              <Textarea
                id="flow-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this flow tests"
              />
            </div>
          </div>

          <Separator />

          {/* Global Variables */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Code className="h-4 w-4" />
              <Label>Global Variables</Label>
            </div>
            <Textarea
              value={globalVarsJson}
              onChange={(e) => handleGlobalVarsChange(e.target.value)}
              placeholder='{"baseUrl": "https://api.example.com", "timeout": 30000}'
              className="font-mono text-sm min-h-24"
            />
            {jsonError && (
              <p className="text-sm text-destructive">{jsonError}</p>
            )}
          </div>

          <Separator />

          {/* Flow Steps */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Database className="h-4 w-4" />
                <Label>Flow Steps</Label>
              </div>
              <Button size="sm" onClick={addStep}>
                <Plus className="mr-2 h-4 w-4" />
                Add Step
              </Button>
            </div>

            <div className="space-y-4">
              {formData.steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="border-l-4 border-l-purple-500">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                          <Badge variant="outline">Step {step.order}</Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeStep(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Application</Label>
                          <Select
                            value={step.application}
                            onValueChange={(value) => updateStep(index, { application: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select application" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="E-Commerce API">E-Commerce API</SelectItem>
                              <SelectItem value="User Dashboard">User Dashboard</SelectItem>
                              <SelectItem value="Payment Gateway">Payment Gateway</SelectItem>
                              <SelectItem value="Auth Service">Auth Service</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Task</Label>
                          <Input
                            value={step.task}
                            onChange={(e) => updateStep(index, { task: e.target.value })}
                            placeholder="e.g., User Login, API Call"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={step.description}
                          onChange={(e) => updateStep(index, { description: e.target.value })}
                          placeholder="Describe what this step does"
                          className="min-h-16"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Input Variables (JSON)</Label>
                          <Textarea
                            value={JSON.stringify(step.inputVariables, null, 2)}
                            onChange={(e) => {
                              try {
                                const parsed = JSON.parse(e.target.value);
                                updateStep(index, { inputVariables: parsed });
                              } catch (error) {
                                // Handle JSON parsing error
                              }
                            }}
                            placeholder='{"username": "test", "password": "pass"}'
                            className="font-mono text-sm min-h-20"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Output Variables (JSON)</Label>
                          <Textarea
                            value={JSON.stringify(step.outputVariables, null, 2)}
                            onChange={(e) => {
                              try {
                                const parsed = JSON.parse(e.target.value);
                                updateStep(index, { outputVariables: parsed });
                              } catch (error) {
                                // Handle JSON parsing error
                              }
                            }}
                            placeholder='{"token": "${response.token}"}'
                            className="font-mono text-sm min-h-20"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}

              {formData.steps.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No steps added yet</p>
                  <p className="text-sm">Click "Add Step" to start building your flow</p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center space-x-2">
              <Button variant="outline">
                <Settings className="mr-2 h-4 w-4" />
                Configure Testcase
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" onClick={onCancel}>
                <X className="mr-2 h-4 w-4" />
                Discard
              </Button>
              <Button onClick={handleSave} disabled={!!jsonError}>
                <Save className="mr-2 h-4 w-4" />
                Save
              </Button>
              <Button className="bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white dark:text-white">
                <Play className="mr-2 h-4 w-4" />
                Run Flow
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}