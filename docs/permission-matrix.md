# University Management System - Permission Matrix

## Overview

This document defines the complete permission structure for the University Management System's Role-Based Access Control (RBAC) system.

## Permission Structure

Permissions follow the format: `resource:action`

### Resources
- `users` - User account management
- `students` - Student-specific operations
- `faculty` - Faculty-specific operations
- `courses` - Course management
- `enrollments` - Enrollment operations
- `grades` - Grade management
- `departments` - Department administration
- `semesters` - Academic calendar management
- `reports` - System reporting
- `audit` - Audit log access
- `system` - System administration

### Actions
- `create` - Create new records
- `read` - View/list records
- `update` - Modify existing records
- `delete` - Remove records
- `approve` - Approve pending items
- `export` - Export data
- `import` - Import data

## Role Definitions

### SUPER_ADMIN
**Description**: Complete system access for system administrators

**Permissions**:
```
users:create, users:read, users:update, users:delete
students:create, students:read, students:update, students:delete
faculty:create, faculty:read, faculty:update, faculty:delete
courses:create, courses:read, courses:update, courses:delete
enrollments:create, enrollments:read, enrollments:update, enrollments:delete
grades:create, grades:read, grades:update, grades:delete
departments:create, departments:read, departments:update, departments:delete
semesters:create, semesters:read, semesters:update, semesters:delete
reports:read, reports:export
audit:read, audit:export
system:create, system:read, system:update, system:delete
```

### ADMIN
**Description**: Administrative access for university administrators

**Permissions**:
```
users:read, users:update
students:create, students:read, students:update
faculty:create, faculty:read, faculty:update
courses:create, courses:read, courses:update
enrollments:read, enrollments:update, enrollments:approve
grades:read
departments:read, departments:update
semesters:create, semesters:read, semesters:update
reports:read, reports:export
audit:read
```

### DEPARTMENT_HEAD
**Description**: Department-level administrative access

**Permissions**:
```
students:read (department only)
faculty:read, faculty:update (department only)
courses:create, courses:read, courses:update (department only)
enrollments:read (department only)
grades:read (department only)
reports:read (department only)
```

### FACULTY
**Description**: Teaching staff with course and grade management

**Permissions**:
```
students:read (enrolled students only)
courses:read (assigned courses only)
enrollments:read (own courses only)
grades:create, grades:read, grades:update (own courses only)
```

### ACADEMIC_ADVISOR
**Description**: Student advisors with enrollment management

**Permissions**:
```
students:read, students:update (advised students only)
courses:read
enrollments:create, enrollments:read, enrollments:update (advised students only)
grades:read (advised students only)
```

### STUDENT
**Description**: Students with self-service access

**Permissions**:
```
courses:read (available courses)
enrollments:create, enrollments:read (own enrollments only)
grades:read (own grades only)
```

### REGISTRAR
**Description**: Registration and records management

**Permissions**:
```
students:create, students:read, students:update
courses:read
enrollments:create, enrollments:read, enrollments:update, enrollments:approve
grades:read, grades:export
semesters:read
reports:read, reports:export
```

### FINANCIAL_AID
**Description**: Financial aid and billing access

**Permissions**:
```
students:read
enrollments:read
reports:read (financial reports only)
```

## Permission Implementation

### Database Schema
```sql
-- Permissions table
CREATE TABLE permissions (
    id UUID PRIMARY KEY,
    name VARCHAR(100) UNIQUE, -- e.g., "users:read"
    resource VARCHAR(50),     -- e.g., "users"
    action VARCHAR(50),       -- e.g., "read"
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Many-to-many relationship between roles and permissions
CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id),
    permission_id UUID REFERENCES permissions(id),
    PRIMARY KEY (role_id, permission_id)
);
```

### Usage Examples

#### Controller Level Protection
```typescript
@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentsController {
  
  @Get()
  @RequirePermissions('students:read')
  async findAll() {
    // Only users with students:read permission can access
  }

  @Post()
  @RequirePermissions('students:create')
  async create() {
    // Only users with students:create permission can access
  }

  @Patch(':id')
  @RequirePermissions('students:update')
  async update() {
    // Only users with students:update permission can access
  }
}
```

#### Role Level Protection
```typescript
@Get('admin-only')
@Roles('ADMIN', 'SUPER_ADMIN')
async adminOnlyEndpoint() {
  // Only ADMIN or SUPER_ADMIN roles can access
}
```

#### Combined Protection
```typescript
@Delete(':id')
@Roles('ADMIN', 'SUPER_ADMIN')
@RequirePermissions('students:delete')
async deleteStudent() {
  // Must have ADMIN or SUPER_ADMIN role AND students:delete permission
}
```

## Resource-Level Security

### Row Level Security (RLS)
For fine-grained access control, implement row-level security:

```typescript
// Students can only see their own records
@Get('my-profile')
@UseGuards(JwtAuthGuard)
async getMyProfile(@GetUser('id') userId: string) {
  return this.studentsService.findByUserId(userId);
}

// Faculty can only see students in their courses
@Get('my-students')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('FACULTY')
async getMyStudents(@GetUser('id') facultyUserId: string) {
  return this.studentsService.findByFacultyId(facultyUserId);
}
```

### Data Filtering
```typescript
// Service layer with automatic filtering
async findStudents(userId: string, userRoles: string[]) {
  const where = {};
  
  if (userRoles.includes('STUDENT')) {
    // Students can only see themselves
    where.userId = userId;
  } else if (userRoles.includes('FACULTY')) {
    // Faculty can see students in their courses
    where.enrollments = {
      some: {
        section: {
          facultyId: await this.getFacultyId(userId)
        }
      }
    };
  }
  // ADMIN and SUPER_ADMIN see all students
  
  return this.prisma.student.findMany({ where });
}
```

## Security Considerations

### 1. Principle of Least Privilege
- Users are granted only the minimum permissions needed
- Default role assignment based on user type
- Regular permission audits

### 2. Permission Validation
- Server-side validation for all operations
- Database-level constraints where possible
- Audit logging for permission changes

### 3. Dynamic Permissions
- Permissions can be modified without code changes
- Role assignments can be updated at runtime
- Permission inheritance for hierarchical roles

### 4. Performance Optimization
- Cached permission lookups
- Efficient database queries with proper indexes
- Minimal permission checks per request

## Testing

### Unit Tests
```typescript
describe('RolesGuard', () => {
  it('should allow access with correct permissions', () => {
    // Test permission validation
  });

  it('should deny access without required permissions', () => {
    // Test access denial
  });
});
```

### Integration Tests
```typescript
describe('Student Controller (e2e)', () => {
  it('should allow admin to create students', () => {
    // Test admin access
  });

  it('should deny student access to admin endpoints', () => {
    // Test access control
  });
});
```