// Core Module
export { EnrollmentModule } from './enrollment.module';

// Services
export { EnrollmentService } from './services/enrollment-core.service';

// Controllers
export { EnrollmentController } from './controllers/enrollment.controller';

// DTOs - Interfaces
export * from './dto/enrollment-interfaces.dto';

// DTOs - Classes (for validation)
export * from './dto/cart.dto';
export * from './dto/waitlist.dto';

// Re-export Prisma enums for convenience
export {
  EnrollmentStatus,
  WaitlistStatus,
  PriorityType,
  CartStatus,
  EnrollmentAction,
  ConflictType,
  ConflictSeverity,
} from '@prisma/client';