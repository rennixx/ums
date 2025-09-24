# University Attendance Management System

A comprehensive attendance tracking system with multiple capture methods, advanced analytics, and automated notifications.

## 🚀 Features

### Core Attendance Management
- **Multi-method Attendance Capture**: Manual entry, QR codes, geofencing, and facial recognition support
- **Flexible Session Management**: Create, start, end, and manage attendance sessions with configurable policies
- **Bulk Operations**: Record attendance for multiple students simultaneously
- **Real-time Updates**: Live attendance tracking with immediate status updates

### Advanced Capture Methods
- **QR Code System**: Secure QR code generation with time-based expiry and location validation
- **Geofencing**: GPS-based attendance with anti-spoofing detection and violation tracking
- **Policy Enforcement**: Configurable attendance policies with automatic compliance checking

### Analytics & Reporting
- **Predictive Analytics**: AI-powered risk assessment and failure rate prediction
- **Trend Analysis**: Historical attendance patterns and trend identification
- **At-Risk Student Detection**: Early intervention system for students at risk of academic failure
- **Comprehensive Reports**: Detailed analytics for students, sections, and institutional levels

### Notification System
- **Multi-channel Alerts**: Email, SMS, in-app, push, and webhook notifications
- **Automated Notifications**: Absence alerts, late arrival notifications, and policy violations
- **Risk Assessments**: Automated alerts for at-risk students requiring intervention
- **Batch Processing**: Efficient handling of bulk notification campaigns

## 📋 Database Schema

### Core Models
- **AttendancePolicy**: Configurable attendance rules and requirements
- **AttendanceSession**: Individual class sessions with tracking capabilities
- **AttendanceRecord**: Individual student attendance records with status and metadata
- **QRCodeScan**: QR code scan history with security validation
- **GeofenceViolation**: Location-based violations and suspicious activity logs
- **AttendanceAnalytics**: Computed analytics and trend data
- **AttendanceNotification**: Notification history and delivery tracking
- **MakeupSession**: Makeup session scheduling and management

### Key Relationships
- Sessions belong to sections and follow attendance policies
- Records link students to sessions with timestamps and capture methods
- Analytics aggregate data across multiple dimensions
- Notifications track all communication related to attendance

## 🛠 Services Architecture

### AttendanceService
Core attendance operations including record creation, updates, and summary calculations.

```typescript
// Record individual attendance
await attendanceService.recordAttendance({
  studentId: 'student-uuid',
  sessionId: 'session-uuid',
  status: 'PRESENT',
  checkInMethod: 'QR_CODE',
  location: { latitude: 40.7128, longitude: -74.0060 }
});

// Bulk attendance recording
await attendanceService.recordBulkAttendance(sessionId, attendanceRecords);
```

### AttendanceSessionService
Session lifecycle management with policy enforcement and QR code integration.

```typescript
// Create and start session
const session = await sessionService.createSession({
  sectionId: 'section-uuid',
  sessionDate: new Date(),
  startTime: new Date(),
  endTime: new Date(),
  policyId: 'policy-uuid'
});

await sessionService.startSession(session.id);
```

### QRCodeService
Secure QR code generation and validation with anti-fraud measures.

```typescript
// Generate secure QR code
const qrCode = await qrCodeService.generateQRCode(sessionId);

// Process QR scan
const result = await qrCodeService.processQRScan(qrCodeData, {
  studentId: 'student-uuid',
  location: { latitude: 40.7128, longitude: -74.0060 }
});
```

### GeofencingService
Location-based attendance with GPS validation and spoofing detection.

```typescript
// Validate student location
const validation = await geofencingService.validateLocation({
  sessionId: 'session-uuid',
  latitude: 40.7128,
  longitude: -74.0060,
  accuracy: 10
});
```

### AttendanceAnalyticsService
Advanced analytics with predictive modeling and risk assessment.

```typescript
// Generate comprehensive analytics
const analytics = await analyticsService.generateAttendanceAnalytics(
  studentId,
  sectionId,
  startDate,
  endDate
);

// Identify at-risk students
const atRiskStudents = await analyticsService.identifyAtRiskStudents(sectionId);
```

### AttendanceNotificationService
Multi-channel notification system with automated alerts.

```typescript
// Send attendance notification
await notificationService.sendNotification({
  studentId: 'student-uuid',
  type: 'ABSENT_ALERT',
  title: 'Absence Alert',
  message: 'Student was absent from class',
  priority: 'MEDIUM',
  channels: ['EMAIL', 'IN_APP']
});
```

## 🔧 API Endpoints

### Attendance Recording
- `POST /attendance/record` - Record individual attendance
- `POST /attendance/record/bulk` - Record bulk attendance
- `GET /attendance/record/:id` - Get attendance record
- `PUT /attendance/record/:id` - Update attendance record
- `DELETE /attendance/record/:id` - Delete attendance record

### Session Management
- `POST /attendance/sessions` - Create attendance session
- `GET /attendance/sessions/:id` - Get session details
- `POST /attendance/sessions/:id/start` - Start session
- `POST /attendance/sessions/:id/end` - End session
- `GET /attendance/sections/:sectionId/sessions` - Get section sessions

### QR Code Operations
- `POST /attendance/sessions/:id/qr-code` - Generate QR code
- `POST /attendance/qr-scan` - Process QR code scan

### Geofencing
- `POST /attendance/location-check` - Validate location for attendance

### Policy Management
- `POST /attendance/policies` - Create attendance policy
- `GET /attendance/policies` - List policies
- `GET /attendance/policies/:id` - Get policy details
- `PUT /attendance/policies/:id` - Update policy

### Analytics
- `GET /attendance/analytics` - Get attendance analytics
- `GET /attendance/analytics/at-risk` - Get at-risk students

### Notifications
- `POST /attendance/notifications` - Send notification
- `GET /attendance/notifications` - Get user notifications
- `PUT /attendance/notifications/:id/read` - Mark as read
- `PUT /attendance/notifications/read-all` - Mark all as read

### Reports
- `GET /attendance/students/:studentId/summary` - Student summary
- `GET /attendance/sections/:sectionId/summary` - Section summary

## 🔐 Security Features

### QR Code Security
- Time-based expiration with configurable limits
- Session-specific validation to prevent replay attacks
- Location validation for enhanced security
- Suspicious activity detection and logging

### Geofencing Security
- GPS spoofing detection using multiple validation methods
- Accuracy-based validation to ensure precise location
- Pattern analysis to identify suspicious behavior
- Violation logging for audit trails

### Data Protection
- Encrypted sensitive data storage
- Audit trails for all attendance modifications
- Role-based access control for different user types
- Data retention policies for compliance

## 📊 Analytics Capabilities

### Attendance Trends
- Daily, weekly, monthly, and semester-level analysis
- Comparative analysis across sections and courses
- Seasonal and time-based pattern identification
- Historical trend visualization

### Risk Assessment
- Machine learning-based risk scoring
- Multiple factor analysis (attendance rate, tardiness, pattern changes)
- Predictive failure rate calculations
- Early intervention recommendations

### Institutional Insights
- Department-level attendance analytics
- Faculty performance metrics
- Policy effectiveness analysis
- Resource allocation optimization

## 🔔 Notification Types

### Automated Alerts
- **Absence Alerts**: Immediate notifications for student absences
- **Late Arrival**: Notifications for tardiness
- **Policy Violations**: Alerts for attendance policy breaches
- **Risk Assessments**: Notifications for at-risk students

### Scheduled Reports
- **Daily Summaries**: End-of-day attendance reports
- **Weekly Reports**: Comprehensive weekly analytics
- **Monthly Reports**: Detailed monthly attendance analysis
- **Semester Reports**: Complete semester attendance summaries

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 13+
- Prisma CLI
- NestJS CLI

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd ums/backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup database**
```bash
# Configure database connection in .env
DATABASE_URL="postgresql://user:password@localhost:5432/ums_db"

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy
```

4. **Start the application**
```bash
npm run start:dev
```

### Configuration

#### Environment Variables
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ums_db"

# QR Code Settings
QR_CODE_EXPIRY_MINUTES=15
QR_CODE_SECRET_KEY="your-secret-key"

# Geofencing
DEFAULT_GEOFENCE_RADIUS=100
GPS_ACCURACY_THRESHOLD=50

# Notifications
EMAIL_SERVICE_URL="your-email-service"
SMS_SERVICE_URL="your-sms-service"
PUSH_NOTIFICATION_KEY="your-push-key"
```

#### Default Policies
The system includes sensible defaults for attendance policies:
- Minimum 75% attendance requirement
- 15-minute late arrival tolerance
- QR code expiry after 15 minutes
- Geofence radius of 100 meters

## 📈 Performance Optimizations

### Database Optimizations
- Indexed foreign keys for fast lookups
- Composite indexes for common query patterns
- Efficient batch operations for bulk processing
- Connection pooling for high-load scenarios

### Caching Strategy
- Session-based caching for active sessions
- Analytics result caching for improved performance
- QR code validation caching to reduce database load
- Notification template caching

### Scalability Features
- Horizontal scaling support with stateless services
- Background job processing for heavy operations
- Rate limiting for API endpoints
- Pagination for large data sets

## 🔍 Monitoring & Logging

### System Monitoring
- Real-time attendance session monitoring
- QR code generation and validation metrics
- Geofencing violation tracking
- Notification delivery analytics

### Audit Logging
- Complete audit trail for all attendance modifications
- User action logging with timestamps
- System event logging for debugging
- Security event monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/attendance-enhancement`)
3. Commit your changes (`git commit -am 'Add new attendance feature'`)
4. Push to the branch (`git push origin feature/attendance-enhancement`)
5. Create a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Review the documentation and examples

## 🔮 Future Enhancements

### Planned Features
- **Facial Recognition**: AI-powered face recognition for automated attendance
- **Biometric Integration**: Fingerprint and voice recognition support
- **Mobile App**: Dedicated mobile application for students and faculty
- **Blockchain Integration**: Immutable attendance records using blockchain
- **Advanced ML**: Enhanced machine learning for predictive analytics
- **IoT Integration**: Integration with classroom IoT devices

### Integration Possibilities
- **LMS Integration**: Seamless integration with Learning Management Systems
- **Grade Management**: Direct integration with grading systems
- **Student Information Systems**: Full SIS integration
- **Third-party Analytics**: Integration with business intelligence tools