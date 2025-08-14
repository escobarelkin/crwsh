export interface WorkspaceStat {
  id: string
  workspace_id: string
  metric_name: string
  value: number
  date: string
  created_at: string
}

export interface WorkspaceActivity {
  id: string
  workspace_id: string
  user_id: string
  action: string
  description: string
  metadata: Record<string, any>
  created_at: string
  user?: {
    full_name: string
    email: string
  }
}

export interface WorkspaceContent {
  id: string
  workspace_id: string
  title: string
  content: string
  type: 'info' | 'announcement' | 'alert'
  is_active: boolean
  created_at: string
}

export interface WorkspaceData {
  stats: WorkspaceStat[]
  activities: WorkspaceActivity[]
  content: WorkspaceContent[]
}