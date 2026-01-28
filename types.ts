
export enum ReportStatus {
  PENDING = 'Chờ xử lý',
  PROCESSING = 'Đang xử lý',
  DONE = 'Hoàn thành',
  AS_OFF = 'Chuyển AS OFF',
  AS_ON = 'Chuyển AS ON',
  TECH_OPS = 'Chuyển KT-VH'
}

export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  lineId?: string;
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  options?: string[];
  required: boolean;
  roleScope: UserRole | 'ALL';
}

export interface CSKHReport {
  id: string; // STT
  timestamp: string; // TG tạo
  userId: string;
  userName: string;
  // Added lineId to support tracking the user's line in reports
  lineId?: string;
  taskName: string; // Tên công việc (*)
  merchantName: string; // Tên MC (*)
  merchantEmail: string; // Email MC
  phoneNumber: string; // Số điện thoại
  deviceType: string; // Loại thiết bị
  merchantType: string; // Loại MC
  transactionId: string; // ID giao dịch
  description: string; // Mô tả (*)
  transactionValue: string; // Giá trị giao dịch
  channel: string; // Kênh tiếp nhận
  status: ReportStatus; // Trạng thái xử lý (*)
  notes?: string; // Ghi chú cập nhật trạng thái
  dynamicData?: Record<string, any>;
}

export interface DailyTrend {
  date: string;
  count: number;
}
