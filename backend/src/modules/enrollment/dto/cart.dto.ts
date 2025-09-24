import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CartStatus, PriorityType } from '@prisma/client';

// Cart Management DTOs
export class CreateCartDto {
  @ApiProperty({
    description: 'Student ID for the cart',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  studentId: string;

  @ApiPropertyOptional({
    description: 'Maximum credit hours allowed',
    example: 18,
    minimum: 1,
    maximum: 30,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(30)
  maxCreditHours?: number = 18;
}

export class AddToCartDto {
  @ApiProperty({
    description: 'Section ID to add to cart',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  sectionId: string;

  @ApiPropertyOptional({
    description: 'Priority for enrollment (1 = highest)',
    example: 1,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  priority?: number = 5;

  @ApiPropertyOptional({
    description: 'Priority type for waitlist if needed',
    enum: PriorityType,
    example: PriorityType.STANDARD,
  })
  @IsOptional()
  @IsEnum(PriorityType)
  waitlistPriority?: PriorityType = PriorityType.STANDARD;
}

export class UpdateCartItemDto {
  @ApiPropertyOptional({
    description: 'New priority for the cart item',
    example: 3,
    minimum: 1,
    maximum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  priority?: number;

  @ApiPropertyOptional({
    description: 'Waitlist priority type',
    enum: PriorityType,
    example: PriorityType.HONORS,
  })
  @IsOptional()
  @IsEnum(PriorityType)
  waitlistPriority?: PriorityType;
}

export class ProcessCartDto {
  @ApiPropertyOptional({
    description: 'Process only specific cart items by ID',
    type: [String],
    example: ['clpv8k123abc456def789xyz', 'clpv8k456def789xyz123abc'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsUUID(undefined, { each: true })
  itemIds?: string[];

  @ApiPropertyOptional({
    description: 'Skip enrollment validation checks',
    example: false,
  })
  @IsOptional()
  skipValidation?: boolean = false;

  @ApiPropertyOptional({
    description: 'Send notifications to student',
    example: true,
  })
  @IsOptional()
  sendNotifications?: boolean = true;

  @ApiPropertyOptional({
    description: 'Allow waitlist enrollment if sections are full',
    example: true,
  })
  @IsOptional()
  allowWaitlist?: boolean = true;
}

export class CartItemResponseDto {
  @ApiProperty({
    description: 'Cart item ID',
    example: 'clpv8k123abc456def789xyz',
  })
  id: string;

  @ApiProperty({
    description: 'Cart ID',
    example: 'clpv8k123abc456def789xyz',
  })
  cartId: string;

  @ApiProperty({
    description: 'Section ID',
    example: 'clpv8k123abc456def789xyz',
  })
  sectionId: string;

  @ApiProperty({
    description: 'Priority for enrollment',
    example: 1,
  })
  priority: number;

  @ApiProperty({
    description: 'Date added to cart',
    example: '2024-01-15T09:00:00Z',
  })
  addedAt: Date;

  @ApiPropertyOptional({
    description: 'Section details',
  })
  section?: {
    id: string;
    sectionCode: string;
    capacity: number;
    enrolled: number;
    waitlistCount: number;
    course: {
      id: string;
      code: string;
      name: string;
      creditHours: number;
    };
    semester: {
      id: string;
      name: string;
      type: string;
      startDate: Date;
      endDate: Date;
    };
    schedules?: Array<{
      id: string;
      dayOfWeek: string;
      startTime: string;
      endTime: string;
      location?: string;
    }>;
  };
}

export class CartResponseDto {
  @ApiProperty({
    description: 'Cart ID',
    example: 'clpv8k123abc456def789xyz',
  })
  id: string;

  @ApiProperty({
    description: 'Student ID',
    example: 'clpv8k123abc456def789xyz',
  })
  studentId: string;

  @ApiProperty({
    description: 'Cart status',
    enum: CartStatus,
    example: CartStatus.ACTIVE,
  })
  status: CartStatus;

  @ApiProperty({
    description: 'Total credit hours in cart',
    example: 15,
  })
  totalCredits: number;

  @ApiProperty({
    description: 'Maximum allowed credit hours',
    example: 18,
  })
  maxCreditHours: number;

  @ApiProperty({
    description: 'Number of items in cart',
    example: 5,
  })
  itemCount: number;

  @ApiProperty({
    description: 'Cart creation date',
    example: '2024-01-15T09:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last updated date',
    example: '2024-01-15T09:00:00Z',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Cart items',
    type: [CartItemResponseDto],
  })
  items?: CartItemResponseDto[];

  @ApiPropertyOptional({
    description: 'Student information',
  })
  student?: {
    id: string;
    studentId: string;
    user: {
      profile: {
        firstName: string;
        lastName: string;
        email: string;
      };
    };
  };
}

export class CartProcessResultDto {
  @ApiProperty({
    description: 'Total items processed',
    example: 5,
  })
  totalProcessed: number;

  @ApiProperty({
    description: 'Successfully enrolled items',
    example: 3,
  })
  enrolled: number;

  @ApiProperty({
    description: 'Items added to waitlist',
    example: 1,
  })
  waitlisted: number;

  @ApiProperty({
    description: 'Failed enrollment attempts',
    example: 1,
  })
  failed: number;

  @ApiProperty({
    description: 'Total credit hours enrolled',
    example: 12,
  })
  totalCreditsEnrolled: number;

  @ApiProperty({
    description: 'Detailed results for each item',
    type: 'object',
    isArray: true,
  })
  results: Array<{
    itemId: string;
    sectionId: string;
    courseCode: string;
    status: 'enrolled' | 'waitlisted' | 'failed';
    enrollmentId?: string;
    waitlistId?: string;
    waitlistPosition?: number;
    error?: string;
    warnings?: string[];
  }>;

  @ApiPropertyOptional({
    description: 'Schedule conflicts detected',
    type: 'object',
    isArray: true,
  })
  conflicts?: Array<{
    conflictType: string;
    severity: string;
    message: string;
    sections: string[];
  }>;
}

export class RemoveFromCartDto {
  @ApiProperty({
    description: 'Cart item ID to remove',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  itemId: string;

  @ApiPropertyOptional({
    description: 'Reason for removal',
    example: 'Changed mind about course',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}