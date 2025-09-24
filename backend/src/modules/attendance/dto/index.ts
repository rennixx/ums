// DTOs for the attendance module
export class RecordAttendanceDto {
  sessionId: string;
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  checkInMethod: 'MANUAL' | 'QR_CODE' | 'GEOFENCING' | 'FACIAL_RECOGNITION' | 'NFC' | 'BIOMETRIC';
  location?: string;
  latitude?: number;
  longitude?: number;
  deviceInfo?: any;
  ipAddress?: string;
  notes?: string;
}

export class RecordBulkAttendanceDto {
  sessionId: string;
  attendanceRecords: {
    studentId: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
    notes?: string;
  }[];
}

export class CreateSessionDto {
  sectionId: string;
  sessionDate: Date;
  startTime: Date;
  endTime: Date;
  policyId?: string;
  location?: string;
  sessionType?: 'LECTURE' | 'LAB' | 'TUTORIAL' | 'EXAM' | 'SEMINAR';
  description?: string;
  isRecurring?: boolean;
  recurringPattern?: string;
  createdBy: string;
}

export class CreatePolicyDto {
  name: string;
  description?: string;
  minimumAttendanceRate: number;
  maxLateMinutes?: number;
  maxAbsences?: number;
  requiresGeofencing?: boolean;
  geofenceRadius?: number;
  allowsQRCode?: boolean;
  qrCodeExpiryMinutes?: number;
  autoMarkAbsent?: boolean;
  autoMarkAbsentAfterMinutes?: number;
  allowsMakeupSessions?: boolean;
  makeupSessionDeadlineDays?: number;
  notificationSettings?: any;
  isActive?: boolean;
  isDefault?: boolean;
  createdBy: string;
}

export class UpdateAttendanceSessionDto {
  sessionDate?: Date;
  startTime?: Date;
  endTime?: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  location?: string;
  geofenceLatitude?: number;
  geofenceLongitude?: number;
  geofenceRadius?: number;
  qrCode?: string;
  qrCodeGeneratedAt?: Date;
  qrCodeExpiresAt?: Date;
  isActive?: boolean;
  isCancelled?: boolean;
  cancellationReason?: string;
  notes?: string;
}

export class QRScanDto {
  qrCode: string;
  studentId: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
  timestamp?: Date;
}

export class LocationCheckDto {
  sessionId: string;
  studentId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: Date;
}

export class SendNotificationDto {
  studentId?: string;
  facultyId?: string;
  sectionId?: string;
  type: 'ABSENT_ALERT' | 'LATE_ARRIVAL' | 'ATTENDANCE_WARNING' | 'POLICY_VIOLATION' | 'RISK_ASSESSMENT' | 'MAKEUP_AVAILABLE' | 'ATTENDANCE_REPORT';
  title: string;
  message: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  channels?: ('EMAIL' | 'SMS' | 'IN_APP' | 'PUSH' | 'WEBHOOK')[];
  metadata?: any;
  scheduleFor?: Date;
}