import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { PrismaService } from '../../../config/prisma.service';
import { CreateTranscriptDto } from '../dto/transcript.dto';
import { TranscriptType, TranscriptStatus } from '@prisma/client';

export interface TranscriptData {
  student: any;
  academicRecords: any[];
  university: {
    name: string;
    address: string;
    registrar: string;
  };
  transcriptInfo: {
    type: TranscriptType;
    issuedDate: Date;
    transcriptId: string;
  };
}

@Injectable()
export class TranscriptService {
  private readonly logger = new Logger(TranscriptService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generate PDF transcript
   */
  async generateTranscriptPdf(studentId: string, createTranscriptDto: CreateTranscriptDto): Promise<Buffer> {
    this.logger.log(`Generating transcript PDF for student: ${studentId}`);

    // Get comprehensive student data
    const transcriptData = await this.getTranscriptData(studentId);
    
    // Create transcript record
    const transcript = await this.prisma.transcript.create({
      data: {
        studentId,
        type: createTranscriptDto.type,
        recipientName: createTranscriptDto.recipientName,
        recipientEmail: createTranscriptDto.recipientEmail,
        recipientAddress: createTranscriptDto.recipientAddress,
        notes: createTranscriptDto.notes,
        requestDate: createTranscriptDto.requestedDate ? new Date(createTranscriptDto.requestedDate) : new Date(),
        status: 'PROCESSING' as TranscriptStatus,
      },
    });

    // Generate PDF
    const pdfBuffer = await this.createPdfDocument({
      ...transcriptData,
      transcriptInfo: {
        type: createTranscriptDto.type,
        issuedDate: new Date(),
        transcriptId: transcript.id,
      },
    });

    // Update transcript status
    await this.prisma.transcript.update({
      where: { id: transcript.id },
      data: { 
        status: 'COMPLETED' as TranscriptStatus,
        fileUrl: `/transcripts/${transcript.id}.pdf`, // Mock file URL
      },
    });

    return pdfBuffer;
  }

  /**
   * Get comprehensive transcript data
   */
  private async getTranscriptData(studentId: string): Promise<Omit<TranscriptData, 'transcriptInfo'>> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: true,
        program: true,
        academicRecords: {
          include: {
            semester: true,
          },
          orderBy: [
            { year: 'asc' },
            { semester: { name: 'asc' } },
          ],
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    return {
      student,
      academicRecords: student.academicRecords,
      university: {
        name: 'University Management System',
        address: '123 University Ave, Education City, EC 12345',
        registrar: 'Office of the Registrar',
      },
    };
  }

  /**
   * Create PDF document
   */
  private async createPdfDocument(data: TranscriptData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Header
        this.addHeader(doc, data);
        
        // Student Information
        this.addStudentInfo(doc, data);
        
        // Academic Records
        this.addAcademicRecords(doc, data);
        
        // Summary
        this.addSummary(doc, data);
        
        // Footer
        this.addFooter(doc, data);

        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Add header to PDF
   */
  private addHeader(doc: PDFKit.PDFDocument, data: TranscriptData): void {
    // University seal/logo would go here
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .text(data.university.name, 50, 50, { align: 'center' });

    doc.fontSize(12)
       .font('Helvetica')
       .text(data.university.address, { align: 'center' })
       .text(data.university.registrar, { align: 'center' });

    doc.moveDown(2);

    // Transcript title
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .text('OFFICIAL ACADEMIC TRANSCRIPT', { align: 'center' });

    if (data.transcriptInfo.type === TranscriptType.UNOFFICIAL) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('red')
         .text('UNOFFICIAL COPY', { align: 'center' })
         .fillColor('black');
    }

    doc.moveDown(2);
  }

  /**
   * Add student information section
   */
  private addStudentInfo(doc: PDFKit.PDFDocument, data: TranscriptData): void {
    const { student } = data;
    const profile = student.user.profile;

    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('STUDENT INFORMATION', 50);

    doc.moveDown(0.5);

    doc.font('Helvetica')
       .text(`Student ID: ${student.studentId}`, 50)
       .text(`Name: ${profile.lastName}, ${profile.firstName} ${profile.middleName || ''}`)
       .text(`Date of Birth: ${profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : 'N/A'}`)
       .text(`Department: ${student.department.name}`)
       .text(`Program: ${student.program.name}`)
       .text(`Admission Date: ${new Date(student.admissionDate).toLocaleDateString()}`)
       .text(`Academic Standing: ${student.academicStanding}`);

    if (student.graduationDate) {
      doc.text(`Graduation Date: ${new Date(student.graduationDate).toLocaleDateString()}`);
    }

    doc.moveDown(2);
  }

  /**
   * Add academic records table
   */
  private addAcademicRecords(doc: PDFKit.PDFDocument, data: TranscriptData): void {
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('ACADEMIC RECORD', 50);

    doc.moveDown(1);

    // Table headers
    const tableTop = doc.y;
    const col1X = 50;   // Semester
    const col2X = 150;  // Year
    const col3X = 200;  // Credits Attempted
    const col4X = 300;  // Credits Earned
    const col5X = 400;  // GPA
    const col6X = 500;  // Academic Standing

    doc.font('Helvetica-Bold')
       .text('Semester', col1X, tableTop)
       .text('Year', col2X, tableTop)
       .text('Credits Attempted', col3X, tableTop)
       .text('Credits Earned', col4X, tableTop)
       .text('GPA', col5X, tableTop)
       .text('Standing', col6X, tableTop);

    // Underline headers
    doc.moveTo(col1X, tableTop + 15)
       .lineTo(570, tableTop + 15)
       .stroke();

    let currentY = tableTop + 25;

    // Group records by academic year
    const recordsByYear = this.groupRecordsByYear(data.academicRecords);

    doc.font('Helvetica');

    Object.keys(recordsByYear).forEach(year => {
      const yearRecords = recordsByYear[year];
      
      // Year header
      doc.fontSize(11)
         .font('Helvetica-Bold')
         .text(`Academic Year ${year}`, col1X, currentY);
      
      currentY += 20;

      // Records for this year
      yearRecords.forEach(record => {
        doc.fontSize(10)
           .font('Helvetica')
           .text(record.semester?.name || 'Unknown', col1X, currentY)
           .text(record.year.toString(), col2X, currentY)
           .text(record.creditsAttempted.toString(), col3X, currentY)
           .text(record.creditsEarned.toString(), col4X, currentY)
           .text(record.gpa.toFixed(2), col5X, currentY)
           .text(record.academicStanding, col6X, currentY);

        currentY += 15;
      });

      currentY += 10; // Space between years
    });

    doc.y = currentY + 20;
  }

  /**
   * Add summary section
   */
  private addSummary(doc: PDFKit.PDFDocument, data: TranscriptData): void {
    const { student, academicRecords } = data;

    doc.fontSize(12)
       .font('Helvetica-Bold')
       .text('ACADEMIC SUMMARY', 50);

    doc.moveDown(1);

    // Calculate totals
    const totalCreditsAttempted = academicRecords.reduce((sum, record) => sum + record.creditsAttempted, 0);
    const totalCreditsEarned = academicRecords.reduce((sum, record) => sum + record.creditsEarned, 0);
    const cumulativeGPA = student.cumulativeGPA || 0;

    doc.font('Helvetica')
       .text(`Total Credits Attempted: ${totalCreditsAttempted}`, 50)
       .text(`Total Credits Earned: ${totalCreditsEarned}`)
       .text(`Cumulative GPA: ${cumulativeGPA.toFixed(2)}`)
       .text(`Current Academic Standing: ${student.academicStanding}`);

    if (student.status === 'GRADUATED') {
      doc.text(`Degree Conferred: ${student.program.degreeType}`)
         .text(`Major: ${student.program.name}`)
         .text(`Graduation Date: ${new Date(student.graduationDate).toLocaleDateString()}`);
    }

    doc.moveDown(2);
  }

  /**
   * Add footer with signatures and validation
   */
  private addFooter(doc: PDFKit.PDFDocument, data: TranscriptData): void {
    const pageHeight = doc.page.height;
    const footerY = pageHeight - 150;

    doc.y = Math.max(doc.y, footerY);

    doc.fontSize(10)
       .font('Helvetica')
       .text(`Transcript ID: ${data.transcriptInfo.transcriptId}`, 50)
       .text(`Issued Date: ${data.transcriptInfo.issuedDate.toLocaleDateString()}`)
       .text(`Transcript Type: ${data.transcriptInfo.type}`);

    doc.moveDown(2);

    // Signature lines
    doc.text('_____________________________', 50)
       .text('Registrar Signature', 50);

    doc.text('_____________________________', 350)
       .text('Date', 350);

    doc.moveDown(1);

    if (data.transcriptInfo.type === TranscriptType.OFFICIAL) {
      doc.fontSize(8)
         .text('This is an official transcript. Any alteration renders this document invalid.', 50, doc.y, { align: 'center' });
    }
  }

  /**
   * Group academic records by year
   */
  private groupRecordsByYear(records: any[]): { [year: string]: any[] } {
    return records.reduce((grouped, record) => {
      const year = record.year.toString();
      if (!grouped[year]) {
        grouped[year] = [];
      }
      grouped[year].push(record);
      return grouped;
    }, {});
  }

  /**
   * Get student transcript history
   */
  async getStudentTranscripts(studentId: string): Promise<any[]> {
    return this.prisma.transcript.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Update transcript status
   */
  async updateTranscriptStatus(transcriptId: string, status: TranscriptStatus): Promise<void> {
    await this.prisma.transcript.update({
      where: { id: transcriptId },
      data: { status },
    });
  }
}