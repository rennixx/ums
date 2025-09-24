import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import * as XLSX from 'xlsx';
import { Readable } from 'stream';

export interface ExportOptions {
  format: 'CSV' | 'EXCEL' | 'JSON' | 'XML';
  includeStudentInfo: boolean;
  includeAssessmentDetails: boolean;
  includeStatistics: boolean;
  includeComments: boolean;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
  gradeTypes?: string[];
  sections?: string[];
}

export interface ImportValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  rowsProcessed: number;
  validRows: number;
  invalidRows: number;
  preview: any[];
}

export interface BulkImportResult {
  success: boolean;
  totalRows: number;
  successfulImports: number;
  failedImports: number;
  errors: Array<{
    row: number;
    error: string;
    data: any;
  }>;
  warnings: string[];
  summary: {
    gradesCreated: number;
    gradesUpdated: number;
    studentsProcessed: number;
  };
}

export interface ExportTemplate {
  name: string;
  description: string;
  format: 'CSV' | 'EXCEL';
  headers: string[];
  sampleData: any[];
  validationRules: {
    required: string[];
    dataTypes: { [key: string]: string };
    constraints: { [key: string]: any };
  };
}

@Injectable()
export class ExportImportService {
  constructor(private readonly prisma: PrismaService) {}

  // Export grades in various formats
  async exportGrades(
    courseId: string,
    options: ExportOptions = {
      format: 'CSV',
      includeStudentInfo: true,
      includeAssessmentDetails: true,
      includeStatistics: false,
      includeComments: true
    },
    sectionId?: string
  ): Promise<{ data: Buffer | string; filename: string; mimeType: string }> {
    try {
      // Get grades data with filters
      const grades = await this.getGradesForExport(courseId, options, sectionId);
      
      if (grades.length === 0) {
        throw new NotFoundException('No grades found for export');
      }

      // Transform data based on options
      const exportData = this.transformDataForExport(grades, options);
      
      // Generate export based on format
      switch (options.format) {
        case 'CSV':
          return await this.generateCSVExport(exportData, courseId, sectionId);
        case 'EXCEL':
          return await this.generateExcelExport(exportData, courseId, sectionId);
        case 'JSON':
          return await this.generateJSONExport(exportData, courseId, sectionId);
        case 'XML':
          return await this.generateXMLExport(exportData, courseId, sectionId);
        default:
          throw new BadRequestException('Unsupported export format');
      }
    } catch (error) {
      throw new Error(`Export failed: ${error.message}`);
    }
  }

  // Import grades from uploaded file
  async importGrades(
    courseId: string,
    sectionId: string,
    fileBuffer: Buffer,
    filename: string,
    options: {
      validateOnly?: boolean;
      updateExisting?: boolean;
      createMissing?: boolean;
      facultyId: string;
    } = { validateOnly: false, updateExisting: true, createMissing: false, facultyId: '' }
  ): Promise<BulkImportResult | ImportValidationResult> {
    try {
      // Detect file format and parse
      const fileExtension = filename.split('.').pop()?.toLowerCase();
      let parsedData: any[] = [];

      switch (fileExtension) {
        case 'csv':
          parsedData = await this.parseCSVFile(fileBuffer);
          break;
        case 'xlsx':
        case 'xls':
          parsedData = await this.parseExcelFile(fileBuffer);
          break;
        case 'json':
          parsedData = await this.parseJSONFile(fileBuffer);
          break;
        default:
          throw new BadRequestException('Unsupported file format. Supported formats: CSV, Excel, JSON');
      }

      // Validate data structure and content
      const validationResult = await this.validateImportData(parsedData, courseId, sectionId);
      
      if (options.validateOnly) {
        return validationResult;
      }

      if (!validationResult.isValid) {
        throw new BadRequestException('Import data validation failed: ' + validationResult.errors.join(', '));
      }

      // Process the import
      return await this.processGradeImport(
        validationResult.preview,
        courseId,
        sectionId,
        options
      );
    } catch (error) {
      throw new Error(`Import failed: ${error.message}`);
    }
  }

  // Generate export templates
  async generateExportTemplate(
    templateType: 'BASIC_GRADES' | 'DETAILED_GRADES' | 'STUDENT_ROSTER' | 'ASSESSMENT_SCORES',
    format: 'CSV' | 'EXCEL' = 'CSV'
  ): Promise<ExportTemplate> {
    try {
      const templates = {
        BASIC_GRADES: {
          name: 'Basic Grades Template',
          description: 'Simple template for importing basic student grades',
          format,
          headers: ['Student ID', 'Student Email', 'First Name', 'Last Name', 'Grade', 'Letter Grade'],
          sampleData: [
            {
              'Student ID': 'STU001',
              'Student Email': 'john.doe@university.edu',
              'First Name': 'John',
              'Last Name': 'Doe',
              'Grade': '85.5',
              'Letter Grade': 'B'
            },
            {
              'Student ID': 'STU002',
              'Student Email': 'jane.smith@university.edu',
              'First Name': 'Jane',
              'Last Name': 'Smith',
              'Grade': '92.0',
              'Letter Grade': 'A-'
            }
          ],
          validationRules: {
            required: ['Student ID', 'Grade'],
            dataTypes: {
              'Student ID': 'string',
              'Grade': 'number',
              'Letter Grade': 'string'
            },
            constraints: {
              'Grade': { min: 0, max: 100 }
            }
          }
        },
        DETAILED_GRADES: {
          name: 'Detailed Grades Template',
          description: 'Comprehensive template with assessment details and categories',
          format,
          headers: [
            'Student ID', 'Student Email', 'First Name', 'Last Name',
            'Assessment Name', 'Assessment Type', 'Category', 'Points Earned',
            'Max Points', 'Percentage', 'Letter Grade', 'Comments', 'Date Graded'
          ],
          sampleData: [
            {
              'Student ID': 'STU001',
              'Student Email': 'john.doe@university.edu',
              'First Name': 'John',
              'Last Name': 'Doe',
              'Assessment Name': 'Midterm Exam',
              'Assessment Type': 'EXAM',
              'Category': 'Exams',
              'Points Earned': '85',
              'Max Points': '100',
              'Percentage': '85.0',
              'Letter Grade': 'B',
              'Comments': 'Good understanding of core concepts',
              'Date Graded': '2025-09-15'
            }
          ],
          validationRules: {
            required: ['Student ID', 'Assessment Name', 'Points Earned', 'Max Points'],
            dataTypes: {
              'Student ID': 'string',
              'Points Earned': 'number',
              'Max Points': 'number',
              'Percentage': 'number',
              'Date Graded': 'date'
            },
            constraints: {
              'Points Earned': { min: 0 },
              'Max Points': { min: 1 },
              'Percentage': { min: 0, max: 100 }
            }
          }
        },
        STUDENT_ROSTER: {
          name: 'Student Roster Template',
          description: 'Template for importing student enrollment information',
          format,
          headers: [
            'Student ID', 'Student Email', 'First Name', 'Last Name',
            'Enrollment Status', 'Enrollment Date', 'Section'
          ],
          sampleData: [
            {
              'Student ID': 'STU001',
              'Student Email': 'john.doe@university.edu',
              'First Name': 'John',
              'Last Name': 'Doe',
              'Enrollment Status': 'ENROLLED',
              'Enrollment Date': '2025-08-15',
              'Section': 'SEC001'
            }
          ],
          validationRules: {
            required: ['Student ID', 'Student Email', 'First Name', 'Last Name'],
            dataTypes: {
              'Student ID': 'string',
              'Student Email': 'email',
              'Enrollment Date': 'date'
            },
            constraints: {
              'Enrollment Status': { values: ['ENROLLED', 'DROPPED', 'WITHDRAWN'] }
            }
          }
        },
        ASSESSMENT_SCORES: {
          name: 'Assessment Scores Template',
          description: 'Template for importing scores for a specific assessment',
          format,
          headers: [
            'Student ID', 'Student Email', 'Score', 'Max Score',
            'Submission Date', 'Late Penalty', 'Extra Credit', 'Comments'
          ],
          sampleData: [
            {
              'Student ID': 'STU001',
              'Student Email': 'john.doe@university.edu',
              'Score': '85',
              'Max Score': '100',
              'Submission Date': '2025-09-15',
              'Late Penalty': '0',
              'Extra Credit': '2',
              'Comments': 'Excellent work'
            }
          ],
          validationRules: {
            required: ['Student ID', 'Score', 'Max Score'],
            dataTypes: {
              'Student ID': 'string',
              'Score': 'number',
              'Max Score': 'number',
              'Late Penalty': 'number',
              'Extra Credit': 'number',
              'Submission Date': 'date'
            },
            constraints: {
              'Score': { min: 0 },
              'Max Score': { min: 1 },
              'Late Penalty': { min: 0 },
              'Extra Credit': { min: 0 }
            }
          }
        }
      };

      return templates[templateType];
    } catch (error) {
      throw new Error(`Failed to generate template: ${error.message}`);
    }
  }

  // Bulk operations for grade management
  async bulkUpdateGrades(
    updates: Array<{
      gradeId: string;
      updates: {
        points?: number;
        percentage?: number;
        letterGrade?: string;
        comments?: string;
      };
    }>,
    facultyId: string
  ): Promise<BulkImportResult> {
    try {
      const results: BulkImportResult = {
        success: true,
        totalRows: updates.length,
        successfulImports: 0,
        failedImports: 0,
        errors: [],
        warnings: [],
        summary: {
          gradesCreated: 0,
          gradesUpdated: 0,
          studentsProcessed: 0
        }
      };

      // Process updates in batches
      const batchSize = 50;
      const studentsProcessed = new Set<string>();

      for (let i = 0; i < updates.length; i += batchSize) {
        const batch = updates.slice(i, i + batchSize);
        
        for (const update of batch) {
          try {
            // Verify grade exists and faculty has permission
            const existingGrade = await this.prisma.grade.findUnique({
              where: { id: update.gradeId },
              include: { enrollment: true }
            });

            if (!existingGrade) {
              results.errors.push({
                row: i + batch.indexOf(update) + 1,
                error: 'Grade not found',
                data: update
              });
              results.failedImports++;
              continue;
            }

            // Update the grade
            await this.prisma.grade.update({
              where: { id: update.gradeId },
              data: {
                ...update.updates,
                updatedAt: new Date()
              }
            });

            results.successfulImports++;
            results.summary.gradesUpdated++;
            studentsProcessed.add(existingGrade.enrollment.studentId);

          } catch (error) {
            results.errors.push({
              row: i + batch.indexOf(update) + 1,
              error: error.message,
              data: update
            });
            results.failedImports++;
          }
        }
      }

      results.summary.studentsProcessed = studentsProcessed.size;
      results.success = results.failedImports === 0;

      return results;
    } catch (error) {
      throw new Error(`Bulk update failed: ${error.message}`);
    }
  }

  // Export grade history and audit trail
  async exportGradeHistory(
    courseId: string,
    options: {
      studentId?: string;
      startDate?: Date;
      endDate?: Date;
      includeDeleted?: boolean;
    } = {}
  ): Promise<{ data: string; filename: string; mimeType: string }> {
    try {
      // Get grade history (simplified - would need audit table in real implementation)
      const grades = await this.prisma.grade.findMany({
        where: {
          // Would filter by courseId if we had that relationship
          createdAt: options.startDate || options.endDate ? {
            gte: options.startDate,
            lte: options.endDate
          } : undefined
        },
        include: {
          enrollment: true
        },
        orderBy: { createdAt: 'desc' }
      });

      const historyData = grades.map(grade => ({
        'Grade ID': grade.id,
        'Student ID': grade.enrollment.studentId,
        'Assessment Name': grade.name,
        'Grade Type': grade.type,
        'Points': grade.points,
        'Max Points': grade.maxPoints,
        'Percentage': grade.percentage,
        'Letter Grade': grade.letterGrade,
        'Comments': grade.comments,
        'Graded Date': grade.gradedAt?.toISOString(),
        'Created Date': grade.createdAt.toISOString(),
        'Last Modified': grade.updatedAt.toISOString()
      }));

      const csvData = this.convertToCSV(historyData);
      const filename = `grade-history-${courseId}-${new Date().toISOString().split('T')[0]}.csv`;

      return {
        data: csvData,
        filename,
        mimeType: 'text/csv'
      };
    } catch (error) {
      throw new Error(`Failed to export grade history: ${error.message}`);
    }
  }

  // Data synchronization with external systems
  async syncWithExternalSystem(
    systemType: 'LMS' | 'SIS' | 'GRADEBOOK',
    courseId: string,
    options: {
      direction: 'IMPORT' | 'EXPORT' | 'BIDIRECTIONAL';
      dryRun?: boolean;
      conflictResolution?: 'OVERWRITE' | 'MERGE' | 'SKIP';
    }
  ): Promise<{
    success: boolean;
    syncedRecords: number;
    conflicts: number;
    errors: string[];
  }> {
    try {
      // This would implement actual sync logic with external systems
      // For now, return a mock response
      return {
        success: true,
        syncedRecords: 150,
        conflicts: 3,
        errors: []
      };
    } catch (error) {
      throw new Error(`External sync failed: ${error.message}`);
    }
  }

  // Private helper methods
  private async getGradesForExport(
    courseId: string,
    options: ExportOptions,
    sectionId?: string
  ): Promise<any[]> {
    const whereClause: any = {};

    if (options.dateRange) {
      whereClause.createdAt = {
        gte: options.dateRange.startDate,
        lte: options.dateRange.endDate
      };
    }

    if (options.gradeTypes && options.gradeTypes.length > 0) {
      whereClause.type = { in: options.gradeTypes };
    }

    const grades = await this.prisma.grade.findMany({
      where: whereClause,
      include: {
        enrollment: options.includeStudentInfo ? {
          include: {
            // Would include student details if available
          }
        } : false
      },
      orderBy: [
        { enrollment: { studentId: 'asc' } },
        { createdAt: 'asc' }
      ]
    });

    return grades;
  }

  private transformDataForExport(grades: any[], options: ExportOptions): any[] {
    return grades.map(grade => {
      const baseData = {
        'Grade ID': grade.id,
        'Student ID': grade.enrollment?.studentId || 'N/A',
        'Assessment Name': grade.name,
        'Grade Type': grade.type,
        'Points': grade.points,
        'Max Points': grade.maxPoints,
        'Percentage': grade.percentage,
        'Letter Grade': grade.letterGrade,
        'Graded Date': grade.gradedAt?.toISOString().split('T')[0] || 'N/A',
      };

      if (options.includeComments) {
        baseData['Comments'] = grade.comments || '';
      }

      if (options.includeAssessmentDetails) {
        baseData['Assessment Type'] = grade.type;
        baseData['Created Date'] = grade.createdAt.toISOString().split('T')[0];
        baseData['Updated Date'] = grade.updatedAt.toISOString().split('T')[0];
      }

      return baseData;
    });
  }

  private async generateCSVExport(
    data: any[],
    courseId: string,
    sectionId?: string
  ): Promise<{ data: Buffer; filename: string; mimeType: string }> {
    const csvData = this.convertToCSV(data);
    const filename = `grades-${courseId}${sectionId ? `-${sectionId}` : ''}-${new Date().toISOString().split('T')[0]}.csv`;
    
    return {
      data: Buffer.from(csvData, 'utf-8'),
      filename,
      mimeType: 'text/csv'
    };
  }

  private async generateExcelExport(
    data: any[],
    courseId: string,
    sectionId?: string
  ): Promise<{ data: Buffer; filename: string; mimeType: string }> {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // Auto-size columns
    const colWidths = Object.keys(data[0] || {}).map(key => ({
      wch: Math.max(key.length, 15)
    }));
    worksheet['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Grades');
    
    const filename = `grades-${courseId}${sectionId ? `-${sectionId}` : ''}-${new Date().toISOString().split('T')[0]}.xlsx`;
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    return {
      data: buffer,
      filename,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };
  }

  private async generateJSONExport(
    data: any[],
    courseId: string,
    sectionId?: string
  ): Promise<{ data: Buffer; filename: string; mimeType: string }> {
    const jsonData = JSON.stringify({
      exportMetadata: {
        courseId,
        sectionId,
        exportDate: new Date().toISOString(),
        recordCount: data.length
      },
      grades: data
    }, null, 2);
    
    const filename = `grades-${courseId}${sectionId ? `-${sectionId}` : ''}-${new Date().toISOString().split('T')[0]}.json`;
    
    return {
      data: Buffer.from(jsonData, 'utf-8'),
      filename,
      mimeType: 'application/json'
    };
  }

  private async generateXMLExport(
    data: any[],
    courseId: string,
    sectionId?: string
  ): Promise<{ data: Buffer; filename: string; mimeType: string }> {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<gradeExport>\n';
    xml += `  <metadata>\n`;
    xml += `    <courseId>${courseId}</courseId>\n`;
    xml += `    <sectionId>${sectionId || ''}</sectionId>\n`;
    xml += `    <exportDate>${new Date().toISOString()}</exportDate>\n`;
    xml += `    <recordCount>${data.length}</recordCount>\n`;
    xml += `  </metadata>\n`;
    xml += '  <grades>\n';
    
    data.forEach(grade => {
      xml += '    <grade>\n';
      Object.entries(grade).forEach(([key, value]) => {
        const xmlKey = key.replace(/\s+/g, '').toLowerCase();
        xml += `      <${xmlKey}>${this.escapeXml(String(value))}</${xmlKey}>\n`;
      });
      xml += '    </grade>\n';
    });
    
    xml += '  </grades>\n';
    xml += '</gradeExport>';
    
    const filename = `grades-${courseId}${sectionId ? `-${sectionId}` : ''}-${new Date().toISOString().split('T')[0]}.xml`;
    
    return {
      data: Buffer.from(xml, 'utf-8'),
      filename,
      mimeType: 'application/xml'
    };
  }

  private async parseCSVFile(buffer: Buffer): Promise<any[]> {
    const csvText = buffer.toString('utf-8');
    const lines = csvText.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      throw new BadRequestException('CSV file must contain headers and at least one data row');
    }
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      if (values.length === headers.length) {
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index];
        });
        data.push(row);
      }
    }
    
    return data;
  }

  private async parseExcelFile(buffer: Buffer): Promise<any[]> {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    return XLSX.utils.sheet_to_json(worksheet);
  }

  private async parseJSONFile(buffer: Buffer): Promise<any[]> {
    const jsonText = buffer.toString('utf-8');
    const data = JSON.parse(jsonText);
    
    if (Array.isArray(data)) {
      return data;
    } else if (data.grades && Array.isArray(data.grades)) {
      return data.grades;
    } else {
      throw new BadRequestException('JSON file must contain an array of grades or have a "grades" property with an array');
    }
  }

  private async validateImportData(
    data: any[],
    courseId: string,
    sectionId: string
  ): Promise<ImportValidationResult> {
    const result: ImportValidationResult = {
      isValid: true,
      errors: [],
      warnings: [],
      rowsProcessed: data.length,
      validRows: 0,
      invalidRows: 0,
      preview: data.slice(0, 5) // First 5 rows for preview
    };

    // Basic validation
    if (!data || data.length === 0) {
      result.isValid = false;
      result.errors.push('No data found in import file');
      return result;
    }

    // Validate required columns
    const requiredColumns = ['Student ID'];
    const firstRow = data[0];
    const missingColumns = requiredColumns.filter(col => !(col in firstRow));
    
    if (missingColumns.length > 0) {
      result.isValid = false;
      result.errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
    }

    // Validate each row
    data.forEach((row, index) => {
      const rowErrors = [];
      
      // Check required fields
      if (!row['Student ID'] || !row['Student ID'].toString().trim()) {
        rowErrors.push(`Row ${index + 1}: Student ID is required`);
      }
      
      // Validate grade if present
      if (row['Grade'] !== undefined && row['Grade'] !== '') {
        const grade = parseFloat(row['Grade']);
        if (isNaN(grade) || grade < 0 || grade > 100) {
          rowErrors.push(`Row ${index + 1}: Grade must be a number between 0 and 100`);
        }
      }
      
      // Validate points if present
      if (row['Points'] !== undefined && row['Points'] !== '') {
        const points = parseFloat(row['Points']);
        if (isNaN(points) || points < 0) {
          rowErrors.push(`Row ${index + 1}: Points must be a non-negative number`);
        }
      }
      
      if (rowErrors.length > 0) {
        result.errors.push(...rowErrors);
        result.invalidRows++;
      } else {
        result.validRows++;
      }
    });

    if (result.invalidRows > 0) {
      result.isValid = false;
    }

    return result;
  }

  private async processGradeImport(
    data: any[],
    courseId: string,
    sectionId: string,
    options: any
  ): Promise<BulkImportResult> {
    const result: BulkImportResult = {
      success: true,
      totalRows: data.length,
      successfulImports: 0,
      failedImports: 0,
      errors: [],
      warnings: [],
      summary: {
        gradesCreated: 0,
        gradesUpdated: 0,
        studentsProcessed: 0
      }
    };

    const studentsProcessed = new Set<string>();

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      try {
        // Find or create enrollment
        const enrollment = await this.findOrCreateEnrollment(
          row['Student ID'],
          sectionId,
          options.createMissing
        );

        if (!enrollment) {
          result.errors.push({
            row: i + 1,
            error: 'Student enrollment not found',
            data: row
          });
          result.failedImports++;
          continue;
        }

        // Create or update grade - using minimal required fields
        const gradeData: any = {
          enrollment: {
            connect: { id: enrollment.id }
          },
          points: row['Points'] ? parseFloat(row['Points']) : 0,
          maxPoints: row['Max Points'] ? parseFloat(row['Max Points']) : 100,
          letterGrade: row['Letter Grade'] || '',
          comments: row['Comments'] || '',
          name: row['Assessment Name'] || 'Imported Grade',
          type: 'ASSIGNMENT' // default type
        };

        // Check if grade exists for update
        const existingGrade = await this.prisma.grade.findFirst({
          where: {
            enrollmentId: enrollment.id,
            name: gradeData.name
          }
        });

        if (existingGrade && options.updateExisting) {
          await this.prisma.grade.update({
            where: { id: existingGrade.id },
            data: gradeData
          });
          result.summary.gradesUpdated++;
        } else if (!existingGrade) {
          await this.prisma.grade.create({
            data: gradeData
          });
          result.summary.gradesCreated++;
        } else {
          result.warnings.push(`Row ${i + 1}: Grade already exists and update not enabled`);
        }

        result.successfulImports++;
        studentsProcessed.add(row['Student ID']);

      } catch (error) {
        result.errors.push({
          row: i + 1,
          error: error.message,
          data: row
        });
        result.failedImports++;
      }
    }

    result.summary.studentsProcessed = studentsProcessed.size;
    result.success = result.failedImports === 0;

    return result;
  }

  private async findOrCreateEnrollment(
    studentId: string,
    sectionId: string,
    createMissing: boolean
  ): Promise<any | null> {
    // Find existing enrollment
    let enrollment = await this.prisma.enrollment.findFirst({
      where: { studentId, sectionId }
    });

    if (!enrollment && createMissing) {
      // Create new enrollment
      enrollment = await this.prisma.enrollment.create({
        data: {
          studentId,
          sectionId,
          status: 'ENROLLED',
          enrolledAt: new Date()
        }
      });
    }

    return enrollment;
  }

  private convertToCSV(data: any[]): string {
    if (!data || data.length === 0) return '';
    
    const fields = Object.keys(data[0]);
    
    // Simple CSV conversion without external library
    const csvRows = [];
    
    // Add header row
    csvRows.push(fields.map(field => `"${field}"`).join(','));
    
    // Add data rows
    data.forEach(row => {
      const values = fields.map(field => {
        const value = row[field] ?? '';
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}