import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/services/prisma.service';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async create(data: any): Promise<any> {
    return this.prisma.course.create({
      data: {
        departmentId: data.departmentId,
        code: data.code,
        name: data.name,
        description: data.description || '',
        creditHours: data.creditHours,
      },
      include: {
        department: true,
      },
    });
  }

  async findAll(): Promise<any[]> {
    return this.prisma.course.findMany({
      where: {
        deletedAt: null,
      },
      include: {
        department: true,
      },
      orderBy: {
        code: 'asc',
      },
    });
  }

  async findOne(id: string): Promise<any> {
    const course = await this.prisma.course.findUnique({
      where: { id, deletedAt: null },
      include: {
        department: true,
      },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    return course;
  }

  async update(id: string, data: any): Promise<any> {
    await this.findOne(id); // Ensure course exists

    return this.prisma.course.update({
      where: { id },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: {
        department: true,
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // Ensure course exists

    await this.prisma.course.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}