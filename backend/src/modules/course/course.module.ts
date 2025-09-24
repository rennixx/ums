import { Module } from '@nestjs/common';
// import { CourseService } from './course.service';
// import { CourseService } from './course-simple.service';
import { CourseService } from './course-minimal.service';
// import { CourseController } from './course.controller';
import { CourseController } from './course-minimal.controller';
import { PrismaService } from '../../shared/services/prisma.service';

@Module({
  controllers: [CourseController],
  providers: [CourseService, PrismaService],
  exports: [CourseService],
})
export class CourseModule {}