// =========================================================================
// MR K CODE LIBRARY - TYPE DEFINITIONS
// Centralized Code Repository for External AI Agents & Developers
// =========================================================================

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface ProjectFile {
  path: string;
  name: string;
  content: string;
  language: string;
  size?: number;
}

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  categoryId?: string;
  language: string;
  languageId?: string;
  framework: string;
  difficulty: Difficulty;
  description: string;
  fullDescription?: string;
  tags: string[];
  keywords: string[];
  stars: number;
  forks: number;
  views: number;
  updatedAt: string;
  createdAt: string;
  author?: {
    name: string;
    avatar?: string;
    role: string;
  };
  installation: string[];
  execution: string[];
  dependencies: Record<string, string>;
  files: ProjectFile[];
  folderStructure: string;
  readme: string;
  isFeatured?: boolean;
}

export interface WorkspaceProject {
  id: string;
  title: string;
  technologyStack: {
    language: string;
    framework: string;
    database?: string;
  };
  files: ProjectFile[];
  dependencies: Record<string, string>;
  installation: string[];
  execution: string[];
  readme: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  count?: number;
}

export interface LanguageInfo {
  id: string;
  name: string;
  extension: string;
  monacoLang: string;
  color: string;
  icon: string;
  description: string;
}

// External Agent Integration Types
export interface AgentIntegration {
  id: string;
  app_name: string;
  client_id: string;
  api_key_display: string;
  contact_email: string;
  description: string;
  permissions: string[];
  status: 'active' | 'disabled' | 'revoked';
  total_requests: number;
  rate_limit: number;
  last_active_at?: string;
  created_at: string;
}

export interface ApiRequestLog {
  id: string;
  integration_id?: string;
  app_name?: string;
  endpoint: string;
  method: string;
  status_code: number;
  latency_ms: number;
  ip_address?: string;
  request_summary: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  avatarUrl?: string;
  createdAt: string;
  token?: string;
}

export interface AdminStats {
  totalProjects: number;
  totalLanguages: number;
  totalCategories: number;
  totalRegisteredUsers: number;
  totalIntegrations: number;
  activeIntegrations: number;
  totalApiRequests: number;
  averageLatencyMs: number;
}

export interface AgentSearchQuery {
  action?: 'search_projects';
  language?: string;
  category?: string;
  keywords?: string[] | string;
  framework?: string;
  difficulty?: string;
  limit?: number;
}
