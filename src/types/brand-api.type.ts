export type ApiBrandKeyword = {
  id: number;
  text: string;
};

export type ApiBrand = {
  alerts?: {
    enabled: boolean;
    last_notified_period_start?: string;
    threshold: number;
  };
  id: number;
  keywords: ApiBrandKeyword[];
  logo_url?: string | null;
  name: string;
};

export type ListBrandsResponse = {
  brands: ApiBrand[];
};

export type CreateBrandRequest = {
  alerts?: {
    enabled: boolean;
    threshold: number;
  };
  keywords: string[];
  logo_url?: string;
  name: string;
};

export type CreateBrandResponse = {
  brand: ApiBrand;
};

export type UpdateBrandRequest = {
  alerts?: {
    enabled: boolean;
    threshold: number;
  };
  keywords: string[];
  logo_url?: string;
  name: string;
};

export type UpdateBrandResponse = {
  brand: ApiBrand;
};

export type DeleteBrandResponse = {
  id: number;
  success: boolean;
};

export type ApiBrandTopic = {
  brand_id: number;
  confidence?: number;
  id: number;
  message_count: number;
  name: string;
  score: number;
  last_message_at: string;
};

export type ApiBrandGraphPoint = {
  message_count: number;
  timestamp: number;
};

type MlState = "queued" | "in_progress" | "success" | "failed" | "cancelled";

export type ApiBrandMlStatus = {
  finished_at?: string;
  job_id: number;
  reason?: string;
  started_at?: string;
  state: MlState;
};

export type ApiBrandNotification = {
  alert_id: number;
  message_count: number;
  threshold: number;
};

export type ListBrandTopicsResponse = {
  brand_id: number;
  ml_status: ApiBrandMlStatus;
  notifications: ApiBrandNotification[];
  refreshing: boolean;
  topics: ApiBrandTopic[];
};

export type RestartBrandTopicsResponse = ApiBrandMlStatus;

export type ListBrandTopicsParams = {
  from?: string;
  q?: string;
  to?: string;
};

export type GetBrandGraphParams = {
  from?: string;
  q?: string;
  to?: string;
};

export type GetBrandGraphResponse = {
  brand_id: number;
  graph_data: ApiBrandGraphPoint[];
};

export type ApiTopicMessage = {
  body: string;
  id: number;
  score: number;
  title: string;
  url: string;
  source_key: string;
  published_at: string;
};

export type GetBrandTopicMessagesResponse = {
  brand_id: number;
  messages: ApiTopicMessage[];
  topic: ApiBrandTopic;
};

export type ApiBrandSource = {
  id: number;
  interval: string;
  key: string;
  name: string;
  type: string;
  url: string;
};

export type ListBrandSourcesResponse = {
  available_sources: ApiBrandSource[];
  brand_id: number;
  sources: ApiBrandSource[];
};

export type CreateBrandSourceRequest = {
  key: string;
};

export type CreateBrandSourceResponse = {
  brand_id: number;
  source: ApiBrandSource;
};

export type DeleteBrandSourceResponse = {
  brand_id: number;
  source_id: number;
  success: boolean;
};
