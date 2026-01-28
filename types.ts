
export enum ReportStatus {
  PENDING = 'Chờ xử lý',
  PROCESSING = 'Đang xử lý',
  DONE = 'Hoàn thành'
}

export interface CSKHReport {
  id: string; // STT
  timestamp: string; // TG tạo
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
}

export interface DailyTrend {
  date: string;
  count: number;
}
