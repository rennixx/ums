# University Management System - Entity Relationship Diagram

## Overview

This document describes the database schema for the University Management System, designed with proper normalization, referential integrity, and scalability in mind.

## Core Entities

### 1. User Management
- **User**: Base user entity for authentication
- **Profile**: Extended user information
- **Role**: Role-based access control

### 2. Academic Structure
- **Department**: Academic departments
- **Course**: Course definitions
- **Semester**: Academic terms/semesters
- **Section**: Course sections within semesters

### 3. People
- **Student**: Student-specific information
- **Faculty**: Faculty-specific information
- **Administrator**: Admin-specific information

### 4. Academic Operations
- **Enrollment**: Student-course enrollments
- **Grade**: Grade records
- **Attendance**: Class attendance tracking
- **Assignment**: Course assignments
- **Submission**: Student assignment submissions

## Entity Relationships

```
User (1) -----> (1) Profile
  |
  |---> (1) Student
  |---> (1) Faculty  
  |---> (1) Administrator
  |
  |---> (*) UserRole
       |
       v
      Role

Department (1) -----> (*) Course
Department (1) -----> (*) Faculty
Department (1) -----> (*) Student

Course (1) -----> (*) Section
Faculty (1) -----> (*) Section (instructor)
Semester (1) -----> (*) Section

Section (1) -----> (*) Enrollment
Student (1) -----> (*) Enrollment

Enrollment (1) -----> (*) Grade
Enrollment (1) -----> (*) Attendance

Section (1) -----> (*) Assignment
Assignment (1) -----> (*) Submission
Student (1) -----> (*) Submission
```

## Key Design Principles

### 1. Data Integrity
- Foreign key constraints ensure referential integrity
- Check constraints validate data ranges and formats
- Unique constraints prevent duplicate records

### 2. Security
- Soft deletes for audit trails
- Created/updated timestamps for tracking
- Role-based access control system

### 3. Scalability
- Indexed foreign keys and search columns
- Normalized structure reduces data redundancy
- Modular design allows independent scaling

### 4. Flexibility
- Configurable grading systems
- Support for multiple semesters/terms
- Extensible user roles system

## Business Rules Enforced

1. **Students** can only enroll in sections they're eligible for
2. **Faculty** can only teach courses in their department (unless cross-appointed)
3. **Grades** can only be assigned by the instructor of the section
4. **Enrollments** have capacity limits based on section size
5. **Academic** integrity through audit trails
6. **Semester** dates must be logical (start < end)
7. **Prerequisites** must be satisfied before enrollment

## Data Validation

- Email addresses are validated and unique
- Student IDs follow institutional format
- Grade values are within acceptable ranges
- Phone numbers follow standard formats
- Dates are logically consistent

## Indexes and Performance

Key indexes are created on:
- Foreign key columns
- Search columns (email, student_id, course_code)
- Composite indexes for common queries
- Partial indexes for soft-deleted records