export type VersionType =
  | "单行本"
  | "完全版"
  | "新装版"
  | "文库版"
  | "爱藏版"
  | "大漫版";

export type CollectionStatus = "收集中" | "已完结" | "缺失";

export type PurchaseStatus = "预订中" | "已到货" | "寻找中";
export type ReadStatus = "未读" | "阅读中" | "已读完" | "计划重温";

export interface PhysicalStatus {
  unsealed: boolean; // true = 已拆封
  hasObi: boolean; // 是否有书腰
  firstPrintBonus?: string; // 首刷礼记录
  foxingGrade: number; // 黄斑等级 0-5
}

export interface Location {
  shelf: string; // 书柜/箱体名称
  layer: string; // 层
  grid: string; // 格
}

export interface Volume {
  id: string;
  seriesId?: string;
  volNumber: number;
  isbn?: string;
  locationId?: string;
  purchasePrice?: number;
  currency?: "TWD" | "HKD" | "CNY";
  conditionGrade?: number; // 品相评级 0-5
  purchaseDate?: string; // YYYY-MM-DD
}

export interface Series {
  id: string;
  title: string;
  originalTitle?: string;
  author: string;
  publisher: string;
  versionType: VersionType;
  status: CollectionStatus;
  tags: string[];
  totalVolumes: number;
  acquiredVolumes: number;
  spineColor: string;
  spineWidth: number; // px, simulates physical thickness
  coverColor: string;
  coverImageUrl?: string;
  totalCost?: number; // 购入总成本
  currency?: "TWD" | "HKD" | "CNY";
  publishedDate?: string; // 出版日期 YYYY-MM-DD
  purchaseDate?: string; // 套装购入日期 YYYY-MM-DD
  volumes?: Volume[];

  // Extended physical & location state
  purchaseStatus?: PurchaseStatus;
  readStatus?: ReadStatus;
  physical?: PhysicalStatus;
  location?: Location;
}

export type ViewMode = "spine" | "cover" | "audit";

export type CoverSize = "large" | "medium" | "small";

export type SortKey = "title" | "author" | "totalVolumes" | "totalCost";
export type SortDir = "asc" | "desc";

export interface SortState {
  key: SortKey;
  dir: SortDir;
}
