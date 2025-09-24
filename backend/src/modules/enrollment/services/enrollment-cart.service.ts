import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { CartStatus, WaitlistStatus, ConflictType } from '@prisma/client';

@Injectable()
export class EnrollmentCartService {
  constructor(private prisma: PrismaService) {}

  async createCart(studentId: string, semesterId?: string) {
    // Check if student has an active cart
    const existingCart = await this.prisma.enrollmentCart.findFirst({
      where: {
        studentId,
        status: CartStatus.ACTIVE,
        ...(semesterId && { semesterId }),
      },
    });

    if (existingCart) {
      return existingCart;
    }

    // Create new cart
    return this.prisma.enrollmentCart.create({
      data: {
        studentId,
        semesterId,
        status: CartStatus.ACTIVE,
        totalCredits: 0,
      },
    });
  }

  async addToCart(cartId: string, sectionId: string, priority?: number) {
    // Check if section is already in cart
    const existingItem = await this.prisma.enrollmentCartItem.findFirst({
      where: {
        cartId,
        sectionId,
      },
    });

    if (existingItem) {
      throw new BadRequestException('Section already in cart');
    }

    // Get section details for validation
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: { course: true },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    // Add item to cart
    const cartItem = await this.prisma.enrollmentCartItem.create({
      data: {
        cartId,
        sectionId,
        priority: priority || 1,
        isValid: false, // Will be validated later
      },
    });

    // Update cart totals
    await this.updateCartTotals(cartId);

    return cartItem;
  }

  async removeFromCart(cartItemId: string) {
    const cartItem = await this.prisma.enrollmentCartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    // Remove item
    await this.prisma.enrollmentCartItem.delete({
      where: { id: cartItemId },
    });

    // Update cart totals
    await this.updateCartTotals(cartItem.cartId);

    return { success: true, message: 'Item removed from cart' };
  }

  async getCart(cartId: string) {
    return this.prisma.enrollmentCart.findUnique({
      where: { id: cartId },
      include: {
        cartItems: {
          include: {
            section: {
              include: {
                course: true,
                semester: true,
              },
            },
          },
          orderBy: { priority: 'asc' },
        },
        student: {
          include: {
            user: {
              include: { profile: true },
            },
          },
        },
      },
    });
  }

  async getStudentCarts(studentId: string) {
    return this.prisma.enrollmentCart.findMany({
      where: { studentId },
      include: {
        cartItems: {
          include: {
            section: {
              include: {
                course: true,
                semester: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async checkCartConflicts(cartId: string) {
    const cart = await this.getCart(cartId);
    
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const conflicts = [];
    const items = cart.cartItems;

    // Check schedule conflicts (simplified - would need proper schedule comparison)
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const item1 = items[i];
        const item2 = items[j];
        
        // Basic conflict check - same course enrollment
        if (item1.section.courseId === item2.section.courseId) {
          conflicts.push({
            type: ConflictType.SAME_COURSE,
            section1Id: item1.sectionId,
            section2Id: item2.sectionId,
            message: 'Cannot enroll in multiple sections of the same course',
          });
        }
      }
    }

    return conflicts;
  }

  async processCart(cartId: string, enrollmentOptions?: {
    allowWaitlist?: boolean;
    bypassValidation?: boolean;
    validateConflicts?: boolean;
  }) {
    const cart = await this.getCart(cartId);
    
    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    // Check conflicts if validation enabled
    if (enrollmentOptions?.validateConflicts !== false) {
      const conflicts = await this.checkCartConflicts(cartId);
      if (conflicts.length > 0) {
        throw new BadRequestException('Cart has conflicts that must be resolved');
      }
    }

    const results = [];
    
    // Process each item in priority order
    for (const item of cart.cartItems) {
      try {
        // Attempt enrollment (this would call the main enrollment service)
        const enrollment = await this.attemptEnrollment(
          cart.studentId,
          item.sectionId,
          enrollmentOptions
        );
        
        results.push({
          sectionId: item.sectionId,
          status: 'enrolled',
          enrollmentId: enrollment.id,
        });

        // Remove processed item from cart
        await this.prisma.enrollmentCartItem.delete({
          where: { id: item.id },
        });
        
      } catch (error) {
        results.push({
          sectionId: item.sectionId,
          status: 'failed',
          error: error.message,
        });
      }
    }

    // Update cart status
    await this.prisma.enrollmentCart.update({
      where: { id: cartId },
      data: { 
        status: CartStatus.SUBMITTED,
        submittedAt: new Date(),
      },
    });

    return {
      cartId,
      results,
      totalProcessed: results.length,
      successCount: results.filter(r => r.status === 'enrolled').length,
      failureCount: results.filter(r => r.status === 'failed').length,
    };
  }

  private async updateCartTotals(cartId: string) {
    const cart = await this.prisma.enrollmentCart.findUnique({
      where: { id: cartId },
      include: {
        cartItems: {
          include: {
            section: {
              include: { course: true },
            },
          },
        },
      },
    });

    if (cart) {
      const totalCredits = cart.cartItems.reduce((sum, item) => {
        // Get credit hours from course (would need to add this field to schema)
        return sum + (item.section.course.creditHours || 3);
      }, 0);

      await this.prisma.enrollmentCart.update({
        where: { id: cartId },
        data: {
          totalCredits,
        },
      });
    }
  }

  private async attemptEnrollment(studentId: string, sectionId: string, options?: any) {
    // This would call the main EnrollmentService
    // For now, return a mock result
    return {
      id: 'mock-enrollment-id',
      studentId,
      sectionId,
      status: 'ENROLLED',
    };
  }
}