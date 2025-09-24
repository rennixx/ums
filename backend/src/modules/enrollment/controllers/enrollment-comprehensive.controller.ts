import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  ParseUUIDPipe,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { GetUser } from '../../../shared/decorators/get-user.decorator';

import { EnrollmentService } from '../services/enrollment-core.service';
import { EnrollmentValidationService } from '../services/enrollment-validation.service';
import { EnrollmentCartService } from '../services/enrollment-cart.service';

import {
  CreateEnrollmentDto,
  UpdateEnrollmentDto,
  EnrollmentResponseDto,
  EnrollmentListDto,
  BulkEnrollmentDto,
  DropEnrollmentDto,
  WaitlistResponseDto,
  EnrollmentValidationResponseDto,
} from '../dto/enrollment.dto';

import {
  AddToCartDto,
  RemoveFromCartDto,
  UpdateCartItemDto,
  CartResponseDto,
  ProcessCartDto,
} from '../dto/cart.dto';

import { User } from '@prisma/client';
import { hasRole, hasAnyRole, UserWithRoles } from '../../../shared/utils/user-roles.util';

@ApiTags('Enrollment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('enrollment')
export class EnrollmentController {
  constructor(
    private readonly enrollmentService: EnrollmentService,
    private readonly validationService: EnrollmentValidationService,
    private readonly cartService: EnrollmentCartService,
  ) {}

  @Post()
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Create a new enrollment' })
  @ApiResponse({ status: 201, description: 'Enrollment created successfully', type: EnrollmentResponseDto })
  async createEnrollment(
    @Body() createEnrollmentDto: CreateEnrollmentDto,
    @GetUser() user: UserWithRoles,
  ): Promise<EnrollmentResponseDto> {
    const studentId = hasRole(user, 'STUDENT') ? user.id : createEnrollmentDto.studentId;
    
    const enrollment = await this.enrollmentService.createEnrollment({
      studentId,
      sectionId: createEnrollmentDto.sectionId,
      bypassValidation: createEnrollmentDto.bypassValidation,
      bypassReason: createEnrollmentDto.bypassReason,
      allowWaitlist: createEnrollmentDto.allowWaitlist,
      priorityType: createEnrollmentDto.priorityType,
      processedBy: user.id,
    });

    return enrollment as unknown as EnrollmentResponseDto;
  }

  @Get(':id')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  async getEnrollment(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() user: UserWithRoles,
  ): Promise<EnrollmentResponseDto> {
    const enrollment = await this.enrollmentService.getEnrollment(id);

    if (hasRole(user, 'STUDENT') && enrollment.studentId !== user.id) {
      throw new NotFoundException('Enrollment not found');
    }

    return enrollment as unknown as EnrollmentResponseDto;
  }
}