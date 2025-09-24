import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as XLSX from 'xlsx';
import * as csv from 'csv-parser';
import * as csvWriter from 'csv-writer';
import { Readable } from 'stream';
import { StudentImportDto, StudentExportDto } from '../dto/student.dto';
import { CreateStudentDto } from '../dto/student.dto';

export interface ImportResult {
  success: boolean;
  totalRows: number;
  successCount: number;
  errorCount: number;
  errors: ImportError[];
}

export interface ImportError {
  row: number;
  data: any;
  errors: string[];
}

export interface ExportResult {
  success: boolean;
  filename: string;
  contentType: string;
  buffer: Buffer;
}

@Injectable()
export class ImportExportService {
  private readonly logger = new Logger(ImportExportService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Parse CSV file and convert to student data
   */
  async parseCsv(fileBuffer: Buffer): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      const stream = Readable.from(fileBuffer.toString());

      stream
        .pipe((csv as any)({
          headers: [
            'studentId',
            'firstName', 
            'lastName',
            'middleName',
            'email',
            'phone',
            'dateOfBirth',
            'gender',
            'address',
            'city',
            'state',
            'zipCode',
            'country',
            'departmentId',
            'programId',
            'admissionDate',
            'expectedGradDate',
            'admissionType',
            'enrollmentType',
            'residencyStatus',
            'transferCredits',
            'financialAidEligible'
          ],
          skipEmptyLines: true,
        }))
        .on('data', (row) => {
          results.push(row);
        })
        .on('end', () => {
          resolve(results);
        })
        .on('error', (error) => {
          reject(error);
        });
    });
  }

  /**
   * Parse Excel file and convert to student data
   */
  async parseExcel(fileBuffer: Buffer): Promise<any[]> {
    try {
      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: [
          'studentId',
          'firstName', 
          'lastName',
          'middleName',
          'email',
          'phone',
          'dateOfBirth',
          'gender',
          'address',
          'city',
          'state',
          'zipCode',
          'country',
          'departmentId',
          'programId',
          'admissionDate',
          'expectedGradDate',
          'admissionType',
          'enrollmentType',
          'residencyStatus',
          'transferCredits',
          'financialAidEligible'
        ],
        range: 1, // Skip header row
      });

      return jsonData;
    } catch (error) {
      this.logger.error(`Failed to parse Excel file: ${error.message}`, error.stack);
      throw new BadRequestException('Invalid Excel file format');
    }
  }

  /**
   * Validate and transform raw data to CreateStudentDto
   */
  validateAndTransformStudentData(rawData: any, rowIndex: number): { 
    isValid: boolean; 
    data?: CreateStudentDto; 
    errors: string[] 
  } {
    const errors: string[] = [];

    // Required field validation
    if (!rawData.studentId) {
      errors.push('Student ID is required');
    }
    if (!rawData.firstName) {
      errors.push('First name is required');
    }
    if (!rawData.lastName) {
      errors.push('Last name is required');
    }
    if (!rawData.email) {
      errors.push('Email is required');
    }
    if (!rawData.departmentId) {
      errors.push('Department ID is required');
    }
    if (!rawData.programId) {
      errors.push('Program ID is required');
    }
    if (!rawData.admissionDate) {
      errors.push('Admission date is required');
    }

    // Email format validation
    if (rawData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawData.email)) {
      errors.push('Invalid email format');
    }

    // Student ID format validation
    if (rawData.studentId && !/^STU[0-9]{7}$/.test(rawData.studentId)) {
      errors.push('Student ID must follow format STU followed by 7 digits');
    }

    // Date validation
    if (rawData.admissionDate && isNaN(Date.parse(rawData.admissionDate))) {
      errors.push('Invalid admission date format');
    }
    if (rawData.expectedGradDate && isNaN(Date.parse(rawData.expectedGradDate))) {
      errors.push('Invalid expected graduation date format');
    }
    if (rawData.dateOfBirth && isNaN(Date.parse(rawData.dateOfBirth))) {
      errors.push('Invalid date of birth format');
    }

    // Enum validation
    const validGenders = ['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'];
    if (rawData.gender && !validGenders.includes(rawData.gender?.toUpperCase())) {
      errors.push(`Invalid gender. Must be one of: ${validGenders.join(', ')}`);
    }

    const validEnrollmentTypes = ['FULL_TIME', 'PART_TIME'];
    if (rawData.enrollmentType && !validEnrollmentTypes.includes(rawData.enrollmentType?.toUpperCase())) {
      errors.push(`Invalid enrollment type. Must be one of: ${validEnrollmentTypes.join(', ')}`);
    }

    const validAdmissionTypes = ['REGULAR', 'TRANSFER', 'INTERNATIONAL', 'READMISSION'];
    if (rawData.admissionType && !validAdmissionTypes.includes(rawData.admissionType?.toUpperCase())) {
      errors.push(`Invalid admission type. Must be one of: ${validAdmissionTypes.join(', ')}`);
    }

    if (errors.length > 0) {
      return { isValid: false, errors };
    }

    // Transform data to CreateStudentDto format
    const createStudentDto: CreateStudentDto = {
      studentId: rawData.studentId,
      userInfo: {
        firstName: rawData.firstName,
        lastName: rawData.lastName,
        middleName: rawData.middleName || undefined,
        email: rawData.email,
        phone: rawData.phone || undefined,
        dateOfBirth: rawData.dateOfBirth || undefined,
        gender: rawData.gender?.toUpperCase() || undefined,
        address: rawData.address || undefined,
        city: rawData.city || undefined,
        state: rawData.state || undefined,
        zipCode: rawData.zipCode || undefined,
        country: rawData.country || 'USA',
      },
      departmentId: rawData.departmentId,
      programId: rawData.programId,
      admissionDate: rawData.admissionDate,
      expectedGradDate: rawData.expectedGradDate || undefined,
      admissionType: rawData.admissionType?.toUpperCase() || 'REGULAR',
      enrollmentType: rawData.enrollmentType?.toUpperCase() || 'FULL_TIME',
      residencyStatus: rawData.residencyStatus?.toUpperCase() || 'IN_STATE',
      transferCredits: rawData.transferCredits ? parseInt(rawData.transferCredits) : 0,
      financialAidEligible: rawData.financialAidEligible === 'true' || rawData.financialAidEligible === '1',
    };

    return { isValid: true, data: createStudentDto, errors: [] };
  }

  /**
   * Generate CSV export
   */
  async generateCsvExport(students: any[], fields?: string[]): Promise<Buffer> {
    try {
      // Define default fields to export
      const defaultFields = [
        'studentId',
        'firstName',
        'lastName',
        'email',
        'phone',
        'departmentName',
        'programName',
        'status',
        'gpa',
        'enrollmentType',
        'admissionDate'
      ];

      const exportFields = fields || defaultFields;
      
      // Create header and data mapping
      const header = exportFields.map(field => ({
        id: field,
        title: this.formatFieldName(field)
      }));

      const csvString = await new Promise<string>((resolve, reject) => {
        const writer = csvWriter.createObjectCsvStringifier({
          header,
          fieldDelimiter: ','
        });

        try {
          let csvContent = writer.getHeaderString();
          csvContent += writer.stringifyRecords(students.map(student => 
            this.mapStudentToExportFormat(student, exportFields)
          ));
          resolve(csvContent);
        } catch (error) {
          reject(error);
        }
      });

      return Buffer.from(csvString, 'utf8');
    } catch (error) {
      this.logger.error(`Failed to generate CSV export: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to generate CSV export');
    }
  }

  /**
   * Generate Excel export
   */
  async generateExcelExport(students: any[], fields?: string[]): Promise<Buffer> {
    try {
      const defaultFields = [
        'studentId',
        'firstName',
        'lastName',
        'email',
        'phone',
        'departmentName',
        'programName',
        'status',
        'gpa',
        'enrollmentType',
        'admissionDate'
      ];

      const exportFields = fields || defaultFields;
      
      // Create worksheet data
      const worksheetData = [
        // Header row
        exportFields.map(field => this.formatFieldName(field)),
        // Data rows
        ...students.map(student => 
          exportFields.map(field => this.getFieldValue(student, field))
        )
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

      return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    } catch (error) {
      this.logger.error(`Failed to generate Excel export: ${error.message}`, error.stack);
      throw new BadRequestException('Failed to generate Excel export');
    }
  }

  /**
   * Map student data to export format
   */
  private mapStudentToExportFormat(student: any, fields: string[]): any {
    const mapped: any = {};
    
    fields.forEach(field => {
      mapped[field] = this.getFieldValue(student, field);
    });

    return mapped;
  }

  /**
   * Get field value from student object
   */
  private getFieldValue(student: any, field: string): any {
    switch (field) {
      case 'studentId':
        return student.studentId;
      case 'firstName':
        return student.user?.profile?.firstName || '';
      case 'lastName':
        return student.user?.profile?.lastName || '';
      case 'middleName':
        return student.user?.profile?.middleName || '';
      case 'email':
        return student.user?.email || '';
      case 'phone':
        return student.user?.profile?.phone || '';
      case 'departmentName':
        return student.department?.name || '';
      case 'programName':
        return student.program?.name || '';
      case 'status':
        return student.status;
      case 'gpa':
        return student.gpa || 0;
      case 'cumulativeGPA':
        return student.cumulativeGPA || 0;
      case 'enrollmentType':
        return student.enrollmentType;
      case 'admissionDate':
        return student.admissionDate ? new Date(student.admissionDate).toISOString().split('T')[0] : '';
      case 'expectedGradDate':
        return student.expectedGradDate ? new Date(student.expectedGradDate).toISOString().split('T')[0] : '';
      case 'graduationDate':
        return student.graduationDate ? new Date(student.graduationDate).toISOString().split('T')[0] : '';
      case 'academicStanding':
        return student.academicStanding;
      case 'totalCredits':
        return student.totalCredits || 0;
      case 'completedCredits':
        return student.completedCredits || 0;
      default:
        return '';
    }
  }

  /**
   * Format field name for display
   */
  private formatFieldName(field: string): string {
    const fieldNames = {
      studentId: 'Student ID',
      firstName: 'First Name',
      lastName: 'Last Name',
      middleName: 'Middle Name',
      email: 'Email',
      phone: 'Phone',
      departmentName: 'Department',
      programName: 'Program',
      status: 'Status',
      gpa: 'GPA',
      cumulativeGPA: 'Cumulative GPA',
      enrollmentType: 'Enrollment Type',
      admissionDate: 'Admission Date',
      expectedGradDate: 'Expected Graduation',
      graduationDate: 'Graduation Date',
      academicStanding: 'Academic Standing',
      totalCredits: 'Total Credits',
      completedCredits: 'Completed Credits'
    };

    return fieldNames[field] || field;
  }

  /**
   * Get sample CSV template
   */
  getSampleCsvTemplate(): string {
    const headers = [
      'studentId',
      'firstName', 
      'lastName',
      'middleName',
      'email',
      'phone',
      'dateOfBirth',
      'gender',
      'address',
      'city',
      'state',
      'zipCode',
      'country',
      'departmentId',
      'programId',
      'admissionDate',
      'expectedGradDate',
      'admissionType',
      'enrollmentType',
      'residencyStatus',
      'transferCredits',
      'financialAidEligible'
    ];

    const sampleData = [
      'STU2024001',
      'John',
      'Doe',
      'Michael',
      'john.doe@email.com',
      '555-123-4567',
      '2000-01-15',
      'MALE',
      '123 Main St',
      'Springfield',
      'IL',
      '62701',
      'USA',
      'dept-cs-001',
      'prog-bs-cs-001',
      '2024-08-15',
      '2028-05-15',
      'REGULAR',
      'FULL_TIME',
      'IN_STATE',
      '0',
      'true'
    ];

    return headers.join(',') + '\n' + sampleData.join(',');
  }
}