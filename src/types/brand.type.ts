export type EntityId = number;

export type KeywordRecord = {
  id: EntityId;
  text: string;
};

export type SourceRecord = {
  id: EntityId;
  url: string;
  type: string;
  name: string;
};

export type AlertRecord = {
  id: EntityId;
  brandId: EntityId;
};

export type MessageRecord = {
  id: EntityId;
  url: string;
  source: EntityId;
  body: string;
  title: string;
  score: number;
};

export type BrandMessageRecord = {
  brandId: EntityId;
  messageId: EntityId;
};

export type TopicRecord = {
  id: EntityId;
  brands: EntityId;
  name: string;
  score: number;
};

export type TopicMessageRecord = {
  topicId: EntityId;
  messageId: EntityId;
};

export type BrandRecord = {
  id: EntityId;
  name: string;
  logoUrl?: string | null;
  keywords: KeywordRecord[];
  createdAt: string;
};

export type BrandCardItem = {
  id: EntityId;
  title: string;
  logoUrl?: string | null;
  keywords: string[];
  createdAt?: string;
};

export type BrandDetail = {
  brand: BrandRecord;
};
