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
  ParseUUIDPipe,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';

import { EnrollmentService } from '../services/enrollment-core.service';
import { EnrollmentValidationService, ValidationResult } from '../services/enrollment-validation.service';
import { EnrollmentCartService } from '../services/enrollment-cart.service';
import { ScheduleConflictService } from '../services/schedule-conflict.service';

import {
  CreateEnrollmentDto,
  UpdateEnrollmentDto,
  EnrollmentResponseDto,
  BatchEnrollmentDto,
  EnrollmentValidationRequestDto,
  EnrollmentValidationResultDto,
} from '../dto/enrollment.dto';

import {
  AddToCartDto,
  UpdateCartItemDto,
  CartResponseDto,
  ProcessCartDto,
} from '../dto/cart.dto';

import {
  WaitlistResponseDto,
} from '../dto/waitlist.dto';

@ApiTags('Enrollment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('enrollment')
export class EnrollmentController {
  constructor(
    private readonly enrollmentService: EnrollmentService,
    private readonly validationService: EnrollmentValidationService,
    private readonly cartService: EnrollmentCartService,
    private readonly conflictService: ScheduleConflictService,
  ) {}

  // ==================== ENROLLMENT OPERATIONS ====================

  @Post()
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Create a new enrollment' })
  @ApiResponse({ status: 201, description: 'Enrollment created successfully', type: EnrollmentResponseDto })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 409, description: 'Enrollment conflict' })
  async createEnrollment(
    @Body() createEnrollmentDto: CreateEnrollmentDto,
  ) {
    const enrollment = await this.enrollmentService.createEnrollment({
      studentId: createEnrollmentDto.studentId,
      sectionId: createEnrollmentDto.sectionId,
      bypassValidation: createEnrollmentDto.bypassValidation,
      bypassReason: createEnrollmentDto.bypassReason,
      allowWaitlist: createEnrollmentDto.allowWaitlist,
      priorityType: createEnrollmentDto.priorityType,
    });

    return {
      status: 'success',
      data: enrollment,
      message: 'Enrollment created successfully',
    };
  }

  @Get(':id')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get enrollment by ID' })
  @ApiResponse({ status: 200, description: 'Enrollment retrieved successfully', type: EnrollmentResponseDto })
  @ApiResponse({ status: 404, description: 'Enrollment not found' })
  async getEnrollment(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const enrollment = await this.enrollmentService.getEnrollment(id);

    return {
      status: 'success',
      data: enrollment,
      message: 'Enrollment retrieved successfully',
    };
  }

  @Delete(':id')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Drop enrollment' })
  @ApiResponse({ status: 200, description: 'Enrollment dropped successfully' })
  @ApiResponse({ status: 404, description: 'Enrollment not found' })
  async dropEnrollment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason?: string },
  ) {
    const result = await this.enrollmentService.dropEnrollment(
      id,
      body.reason,
    );

    return {
      status: 'success',
      data: result,
      message: 'Enrollment dropped successfully',
    };
  }

  // ==================== STUDENT ENROLLMENTS ====================

  @Get('student/:studentId')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get enrollments for a student' })
  @ApiResponse({ status: 200, description: 'Student enrollments retrieved' })
  async getStudentEnrollments(
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Query('semesterId') semesterId?: string,
  ) {
    const enrollments = await this.enrollmentService.getStudentEnrollments(
      studentId,
      semesterId,
    );

    return {
      status: 'success',
      data: enrollments,
      count: enrollments.length,
      message: 'Student enrollments retrieved successfully',
    };
  }

  // ==================== SECTION ENROLLMENTS ====================

  @Get('section/:sectionId')
  @Roles('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get enrollments for a section' })
  @ApiResponse({ status: 200, description: 'Section enrollments retrieved' })
  async getSectionEnrollments(
    @Param('sectionId', ParseUUIDPipe) sectionId: string,
  ) {
    const enrollments = await this.enrollmentService.getSectionEnrollments(sectionId);

    return {
      status: 'success',
      data: enrollments,
      count: enrollments.length,
      message: 'Section enrollments retrieved successfully',
    };
  }

  // ==================== WAITLIST OPERATIONS ====================

  @Get('waitlist/student/:studentId')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get student waitlist entries' })
  @ApiResponse({ status: 200, description: 'Student waitlist retrieved', type: WaitlistResponseDto })
  async getStudentWaitlist(
    @Param('studentId', ParseUUIDPipe) studentId: string,
  ) {
    const waitlist = await this.enrollmentService.getStudentWaitlist(studentId);

    return {
      status: 'success',
      data: waitlist,
      message: 'Student waitlist retrieved successfully',
    };
  }

  @Get('waitlist/section/:sectionId')
  @Roles('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get section waitlist' })
  @ApiResponse({ status: 200, description: 'Section waitlist retrieved', type: WaitlistResponseDto })
  async getSectionWaitlist(
    @Param('sectionId', ParseUUIDPipe) sectionId: string,
  ) {
    const waitlist = await this.enrollmentService.getSectionWaitlist(sectionId);

    return {
      status: 'success',
      data: waitlist,
      message: 'Section waitlist retrieved successfully',
    };
  }

  @Delete('waitlist/:waitlistId')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Remove from waitlist' })
  @ApiResponse({ status: 200, description: 'Removed from waitlist successfully' })
  async removeFromWaitlist(
    @Param('waitlistId', ParseUUIDPipe) waitlistId: string,
    @Body() body: { reason?: string },
  ) {
    const result = await this.enrollmentService.removeFromWaitlist(
      waitlistId,
      body.reason,
    );

    return {
      status: 'success',
      data: result,
      message: 'Removed from waitlist successfully',
    };
  }

  // ==================== VALIDATION OPERATIONS ====================

  @Post('validate')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Validate enrollment eligibility' })
  @ApiResponse({ status: 200, description: 'Validation completed', type: EnrollmentValidationResultDto })
  async validateEnrollment(
    @Body() validationDto: EnrollmentValidationRequestDto,
  ): Promise<ValidationResult> {
    const validation = await this.validationService.validateEnrollment(
      validationDto.studentId,
      validationDto.sectionId,
    );

    return validation;
  }

  // ==================== CART OPERATIONS ====================

  @Post('cart')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Add section to enrollment cart' })
  @ApiResponse({ status: 201, description: 'Added to cart successfully', type: CartResponseDto })
  async addToCart(
    @Body() addToCartDto: AddToCartDto,
    @Query('cartId') cartId?: string,
  ) {
    // If no cartId provided, we'd need to find or create a cart for the student
    if (!cartId) {
      throw new BadRequestException('Cart ID is required');
    }

    const cartItem = await this.cartService.addToCart(
      cartId,
      addToCartDto.sectionId,
      addToCartDto.priority,
    );

    return {
      status: 'success',
      data: cartItem,
      message: 'Added to cart successfully',
    };
  }

  @Get('cart/:cartId')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get enrollment cart' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully', type: CartResponseDto })
  async getCart(
    @Param('cartId', ParseUUIDPipe) cartId: string,
  ) {
    const cart = await this.cartService.getCart(cartId);

    return {
      status: 'success',
      data: cart,
      message: 'Cart retrieved successfully',
    };
  }

  @Get('carts/student/:studentId')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get student enrollment carts' })
  @ApiResponse({ status: 200, description: 'Student carts retrieved successfully' })
  async getStudentCarts(
    @Param('studentId', ParseUUIDPipe) studentId: string,
  ) {
    const carts = await this.cartService.getStudentCarts(studentId);

    return {
      status: 'success',
      data: carts,
      message: 'Student carts retrieved successfully',
    };
  }

  @Delete('cart/:cartItemId')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Remove item from cart' })
  @ApiResponse({ status: 200, description: 'Removed from cart successfully' })
  async removeFromCart(
    @Param('cartItemId', ParseUUIDPipe) cartItemId: string,
  ) {
    const result = await this.cartService.removeFromCart(cartItemId);

    return {
      status: 'success',
      data: result,
      message: 'Removed from cart successfully',
    };
  }

  @Post('cart/:cartId/process')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Process enrollment cart' })
  @ApiResponse({ status: 200, description: 'Cart processed successfully' })
  async processCart(
    @Param('cartId', ParseUUIDPipe) cartId: string,
    @Body() processDto: ProcessCartDto,
  ) {
    const result = await this.cartService.processCart(
      cartId,
      {
        allowWaitlist: processDto.allowWaitlist,
        bypassValidation: processDto.skipValidation,
        validateConflicts: true, // Always validate conflicts unless bypassed
      },
    );

    return {
      status: 'success',
      data: result,
      message: 'Cart processed successfully',
    };
  }

  @Get('cart/:cartId/conflicts')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Check cart for conflicts' })
  @ApiResponse({ status: 200, description: 'Cart conflicts checked' })
  async checkCartConflicts(
    @Param('cartId', ParseUUIDPipe) cartId: string,
  ) {
    const conflicts = await this.cartService.checkCartConflicts(cartId);

    return {
      status: 'success',
      data: conflicts,
      message: 'Cart conflicts checked successfully',
    };
  }

  @Post('cart/create')
  @Roles('STUDENT')
  @ApiOperation({ summary: 'Create new enrollment cart' })
  @ApiResponse({ status: 201, description: 'Cart created successfully' })
  async createCart(
    @Body() body: { studentId: string; semesterId?: string },
  ) {
    const cart = await this.cartService.createCart(
      body.studentId,
      body.semesterId,
    );

    return {
      status: 'success',
      data: cart,
      message: 'Cart created successfully',
    };
  }

  // ==================== BULK OPERATIONS ====================

  @Post('bulk')
  @Roles('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Bulk enrollment operations' })
  @ApiResponse({ status: 200, description: 'Bulk operation completed' })
  async bulkEnrollment(
    @Body() bulkDto: BatchEnrollmentDto,
  ) {
    // Implementation would go here for bulk operations
    throw new BadRequestException('Bulk enrollment not yet implemented');
  }

  // ==================== SCHEDULE CONFLICT OPERATIONS ====================

  @Post('conflicts/detect')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Detect enrollment conflicts' })
  @ApiResponse({ status: 200, description: 'Conflicts detected and analyzed' })
  async detectConflicts(
    @Body() body: { studentId: string; sectionId: string; options?: any },
  ) {
    const analysis = await this.conflictService.detectEnrollmentConflicts(
      body.studentId,
      body.sectionId,
      body.options || {}
    );

    return {
      status: 'success',
      data: analysis,
      message: 'Conflict analysis completed',
    };
  }

  @Get('conflicts/section/:sectionId')
  @Roles('STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Get conflicts for a section' })
  @ApiResponse({ status: 200, description: 'Section conflicts retrieved' })
  async getSectionConflicts(
    @Param('sectionId', ParseUUIDPipe) sectionId: string,
  ) {
    const conflicts = await this.conflictService.getSectionConflicts(sectionId);

    return {
      status: 'success',
      data: conflicts,
      message: 'Section conflicts retrieved successfully',
    };
  }

  @Get('alternatives/:courseId/:semesterId')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Find alternative sections without conflicts' })
  @ApiResponse({ status: 200, description: 'Alternative sections found' })
  async findAlternatives(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
    @Query('studentId', ParseUUIDPipe) studentId: string,
  ) {
    const alternatives = await this.conflictService.findAlternativeSections(
      studentId,
      courseId,
      semesterId
    );

    return {
      status: 'success',
      data: alternatives,
      message: 'Alternative sections found',
    };
  }

  @Post('conflicts/batch')
  @Roles('STUDENT', 'STAFF', 'ADMIN')
  @ApiOperation({ summary: 'Batch conflict detection for multiple sections' })
  @ApiResponse({ status: 200, description: 'Batch conflict analysis completed' })
  async batchConflictDetection(
    @Body() body: { studentId: string; sectionIds: string[] },
  ) {
    const results = await this.conflictService.batchConflictDetection(
      body.studentId,
      body.sectionIds
    );

    // Convert Map to Object for JSON response
    const resultsObject = Object.fromEntries(results);

    return {
      status: 'success',
      data: resultsObject,
      message: 'Batch conflict analysis completed',
    };
  }
}