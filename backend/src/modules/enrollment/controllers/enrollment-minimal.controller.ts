import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { EnrollmentService } from '../services/enrollment-core.service';

@ApiTags('enrollment')
@Controller('enrollment')
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}
  
  // TODO: Add endpoint methods here
  // Note: Basic controller structure for enrollment endpoints
  // Methods will be added as needed for API implementation
}