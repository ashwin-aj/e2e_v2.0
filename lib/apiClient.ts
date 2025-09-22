interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
}

interface FlowExecution {
  id: string;
  flowName: string;
  status: 'running' | 'completed' | 'failed' | 'pending';
  progress: number;
  duration?: string;
  startedAt: string;
  createdBy: string;
  executionTime?: number;
}

interface Application {
  id: string;
  name: string;
  description?: string;
  status: 'healthy' | 'warning' | 'error';
  gitlabProjectId: string;
  personalAccessToken?: string;
  githubUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface Flow {
  id: string;
  name: string;
  description: string;
  globalVariables: Record<string, any>;
  steps: FlowStep[];
  createdAt: string;
  updatedAt: string;
}

interface FlowStep {
  id: string;
  flowId: string;
  application: string;
  task: string;
  description: string;
  inputVariables: Record<string, any>;
  outputVariables: Record<string, any>;
  order: number;
}

interface TestCase {
  id: string;
  name: string;
  description: string;
  reference?: string;
  status: 'draft' | 'approved' | 'obsolete';
  steps: string;
  lastUpdated: string;
  script?: string;
  charter?: string;
  sessionDuration?: number;
}

interface DashboardMetrics {
  totalExecutions: number;
  successRate: number;
  averageDuration: string;
  activeExecutions: number;
  executionTrends: Array<{
    day: string;
    successful: number;
    failed: number;
    pending: number;
  }>;
  recentExecutions: FlowExecution[];
  activeFlows: Flow[];
}

interface PipelineCost {
  pipelineId: string;
  flowExecutionId: string;
  cost: number;
  currency: string;
  duration: number;
  createdAt: string;
}

class ApiClient {
  private baseUrl: string;
  private token?: string;

  constructor(baseUrl = '/api') {
    this.baseUrl = baseUrl;
  }

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return {
        data,
        success: true,
      };
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Dashboard APIs
  async getDashboardMetrics(): Promise<ApiResponse<DashboardMetrics>> {
    return this.request<DashboardMetrics>('/dashboard/metrics');
  }

  // Application APIs
  async getApplications(): Promise<ApiResponse<Application[]>> {
    return this.request<Application[]>('/applications');
  }

  async createApplication(application: Omit<Application, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Application>> {
    return this.request<Application>('/applications', {
      method: 'POST',
      body: JSON.stringify(application),
    });
  }

  async updateApplication(id: string, application: Partial<Application>): Promise<ApiResponse<Application>> {
    return this.request<Application>(`/applications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(application),
    });
  }

  async deleteApplication(id: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/applications/${id}`, {
      method: 'DELETE',
    });
  }

  // Flow APIs
  async getFlows(): Promise<ApiResponse<Flow[]>> {
    return this.request<Flow[]>('/flows');
  }

  async getFlow(id: string): Promise<ApiResponse<Flow>> {
    return this.request<Flow>(`/flows/${id}`);
  }

  async createFlow(flow: Omit<Flow, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Flow>> {
    return this.request<Flow>('/flows', {
      method: 'POST',
      body: JSON.stringify(flow),
    });
  }

  async updateFlow(id: string, flow: Partial<Flow>): Promise<ApiResponse<Flow>> {
    return this.request<Flow>(`/flows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(flow),
    });
  }

  async executeFlow(id: string): Promise<ApiResponse<FlowExecution>> {
    return this.request<FlowExecution>(`/flows/${id}/execute`, {
      method: 'POST',
    });
  }

  // Flow Steps APIs
  async getFlowSteps(flowId: string): Promise<ApiResponse<FlowStep[]>> {
    return this.request<FlowStep[]>(`/flows/${flowId}/steps`);
  }

  async createFlowStep(flowStep: Omit<FlowStep, 'id'>): Promise<ApiResponse<FlowStep>> {
    return this.request<FlowStep>('/flow-steps', {
      method: 'POST',
      body: JSON.stringify(flowStep),
    });
  }

  async updateFlowStep(id: string, flowStep: Partial<FlowStep>): Promise<ApiResponse<FlowStep>> {
    return this.request<FlowStep>(`/flow-steps/${id}`, {
      method: 'PUT',
      body: JSON.stringify(flowStep),
    });
  }

  // Execution APIs
  async getExecutions(params?: {
    page?: number;
    size?: number;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<{ executions: FlowExecution[]; total: number }>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.size) searchParams.set('size', params.size.toString());
    if (params?.status) searchParams.set('status', params.status);
    if (params?.search) searchParams.set('search', params.search);
    
    return this.request<{ executions: FlowExecution[]; total: number }>(
      `/executions?${searchParams.toString()}`
    );
  }

  async getExecution(id: string): Promise<ApiResponse<FlowExecution>> {
    return this.request<FlowExecution>(`/executions/${id}`);
  }

  async getExecutionPipelines(executionId: string): Promise<ApiResponse<any[]>> {
    return this.request<any[]>(`/flow-executions/${executionId}/pipelines`);
  }

  // Test Case APIs (SquashTM Proxy)
  async getTestCases(params?: {
    page?: number;
    size?: number;
    fields?: string;
  }): Promise<ApiResponse<{ testCases: TestCase[]; total: number }>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.size) searchParams.set('size', params.size.toString());
    if (params?.fields) searchParams.set('fields', params.fields);
    
    return this.request<{ testCases: TestCase[]; total: number }>(
      `/test-cases?${searchParams.toString()}`
    );
  }

  async getProjects(): Promise<ApiResponse<any[]>> {
    return this.request<any[]>('/projects');
  }

  async getFolders(params?: {
    page?: number;
    size?: number;
  }): Promise<ApiResponse<any[]>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.size) searchParams.set('size', params.size.toString());
    
    return this.request<any[]>(`/folders?${searchParams.toString()}`);
  }

  // Reports APIs
  async getReportData(params: {
    startDate?: string;
    endDate?: string;
    flowId?: string;
    status?: string;
  }): Promise<ApiResponse<{
    executions: FlowExecution[];
    costs: PipelineCost[];
    metrics: {
      totalExecutions: number;
      successRate: number;
      totalCost: number;
      averageDuration: number;
    };
  }>> {
    const searchParams = new URLSearchParams();
    if (params.startDate) searchParams.set('startDate', params.startDate);
    if (params.endDate) searchParams.set('endDate', params.endDate);
    if (params.flowId) searchParams.set('flowId', params.flowId);
    if (params.status) searchParams.set('status', params.status);
    
    return this.request(`/reports?${searchParams.toString()}`);
  }

  // Export APIs
  async exportData(format: 'csv' | 'json' | 'pdf', params?: any): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/export/${format}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`);
    }

    return response.blob();
  }
}

export const apiClient = new ApiClient();
export type { 
  Application, 
  Flow, 
  FlowStep, 
  FlowExecution, 
  TestCase, 
  DashboardMetrics, 
  PipelineCost 
};