import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './config/prisma.module';
// import { AuthModule } from './modules/auth/auth.module';
// import { UserModule } from './modules/user/user.module';
// import { StudentModule } from './modules/student/student.module';
// import { GradingModule } from './modules/grading/grading.module';
// import { FacultyModule } from './modules/faculty/faculty.module';
import { CourseModule } from './modules/course/course.module';
// import { EnrollmentModule } from './modules/enrollment/enrollment.module';
// import { GradeModule } from './modules/grade/grade.module';
// import { DepartmentModule } from './modules/department/department.module';
// import { SemesterModule } from './modules/semester/semester.module';

@Module({
  imports: [
    // Global configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    
    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),
    
    // Database
    PrismaModule,
    
    // Feature modules
  // AuthModule,
  // UserModule,
  // StudentModule,
  // GradingModule,
    // FacultyModule,
    CourseModule,
    // EnrollmentModule,
    // GradeModule,
    // DepartmentModule,
    // SemesterModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}