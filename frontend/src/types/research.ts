export interface ResearchRequest {
  topic: string
}

export interface ResearchSource {
  title: string
  url: string
  content?: string
  [key: string]: unknown
}

export interface ResearchResponse {
  topic: string
  research: string
  analysis: string
  fact_check: string
  final_report: string
  sources: ResearchSource[]
}

export interface ResearchHistoryItem {
  id: string
  topic: string
  completedAt: string
  result: ResearchResponse
}

export type ResearchTab = 'report' | 'research' | 'analysis' | 'fact_check' | 'sources'
