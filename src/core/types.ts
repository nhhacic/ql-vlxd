export type MaterialId = 'da' | 'cat_xd' | 'cat_sl' | 'dat';
export type SourceKind = 'mo' | 'kho' | 'tap_ket' | 'ngoai_tinh' | 'nhap_khau' | 'nao_vet' | 'thay_the';
export type Level = 'xanh' | 'vang' | 'do';
export type RoleId = 'lanh_dao' | 'chuyen_vien' | 'chu_dau_tu' | 'nha_thau' | 'chu_mo' | 'phoi_hop';

/** Mọi khối lượng lưu theo m³ rời. */
export interface Source {
  id: string;
  name: string;
  kind: SourceKind;
  material: MaterialId;
  lng: number;
  lat: number;
  owner: string;
  /** Khả năng khai thác hoặc nhập về mỗi tháng */
  monthlyCap: number;
  stock: number;
  /** Lượng đã hứa cho khách ngoài hệ thống, mỗi tháng */
  outside: number;
  storageCap?: number;
  licence?: { no: string; expires: string; annualCap: number; minedYtd: number };
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  group: 'Trung ương' | 'Thành phố' | 'Nhà đầu tư chiến lược';
  owner: string;
  lng: number;
  lat: number;
  priority: 1 | 2 | 3;
  packages: { name: string; share: number; contractor: string }[];
  /** Nhu cầu 12 tháng theo vật liệu */
  demand: Partial<Record<MaterialId, number[]>>;
  siteStock: Partial<Record<MaterialId, number>>;
  /** Luỹ kế 2026: kế hoạch và thực nhận */
  past: Partial<Record<MaterialId, { plan: number; got: number }>>;
  /** Vật liệu có tổng nhu cầu lấy theo báo chí */
  publicFigures: MaterialId[];
  /** Số tháng rút ngắn (+) hoặc kéo dài (−) so với kế hoạch gốc */
  shift: number;
  pendingReview: boolean;
}

/** Nguồn đã ký cung cấp một phần nhu cầu của dự án */
export interface Link { projectId: string; sourceId: string; share: number }

export interface Order {
  id: string;
  projectId: string;
  sourceId: string;
  material: MaterialId;
  /** Khối lượng theo từng tháng, 12 phần tử */
  volumes: number[];
  status: 'cho_duyet' | 'da_duyet';
  note: string;
}

export type Scenario =
  | { type: 'stop'; sourceId: string; from: number; days: number }
  | { type: 'boost'; sourceId: string; pct: number }
  | { type: 'shift'; projectId: string; months: number };

export interface Voucher {
  code: string;
  sourceId: string | null;
  sourceText?: string;
  projectId: string;
  material: MaterialId;
  qtyOut: number;
  issuedAt: string;
  vehicle: string;
  receipts: { projectId: string; at: string; qty: number }[];
}

export interface Settings { red: number; yellow: number; horizon: 3 | 6 | 12; theme: 'sang' | 'toi' }
export interface LogEntry { at: string; role: RoleId; text: string }

export interface DataSet {
  sources: Source[];
  projects: Project[];
  links: Link[];
  orders: Order[];
  vouchers: Voucher[];
}
