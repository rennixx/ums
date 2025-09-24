import { Test, TestingModule } from '@nestjs/testing';
import { StudentController } from './student.controller';
import { StudentService } from './student.service';
import { ImportExportService } from './services/import-export.service';
import { TranscriptService } from './services/transcript.service';

describe('StudentController', () => {
  let controller: StudentController;

  const mockStudentService = {
    createStudent: jest.fn(),
    searchStudents: jest.fn(),
    getStudentById: jest.fn(),
    updateStudent: jest.fn(),
    deleteStudent: jest.fn(),
    findById: jest.fn(),
    findByStudentId: jest.fn(),
    uploadProfilePhoto: jest.fn(),
    addAcademicRecord: jest.fn(),
    getStudentAcademicRecords: jest.fn(),
    updateAcademicRecord: jest.fn(),
    calculateAndUpdateCumulativeGPA: jest.fn(),
    updateAcademicStanding: jest.fn(),
    getAcademicSummary: jest.fn(),
    uploadDocuments: jest.fn(),
    getDocuments: jest.fn(),
  };

  const mockImportExportService = {
    importStudentsFromFile: jest.fn(),
    exportStudents: jest.fn(),
  };

  const mockTranscriptService = {
    generateTranscript: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentController],
      providers: [
        {
          provide: StudentService,
          useValue: mockStudentService,
        },
        {
          provide: ImportExportService,
          useValue: mockImportExportService,
        },
        {
          provide: TranscriptService,
          useValue: mockTranscriptService,
        },
      ],
    }).compile();

    controller = module.get<StudentController>(StudentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should have all required methods', () => {
    expect(typeof controller.create).toBe('function');
    expect(typeof controller.findAll).toBe('function');
    expect(typeof controller.findOne).toBe('function');
    expect(typeof controller.update).toBe('function');
    expect(typeof controller.remove).toBe('function');
    expect(typeof controller.uploadProfilePhoto).toBe('function');
    expect(typeof controller.getAcademicRecords).toBe('function');
    expect(typeof controller.updateAcademicStanding).toBe('function');
    expect(typeof controller.calculateGpa).toBe('function');
    expect(typeof controller.generateTranscript).toBe('function');
    expect(typeof controller.bulkActions).toBe('function');
    expect(typeof controller.getEnrollmentStats).toBe('function');
    expect(typeof controller.getAcademicPerformanceAnalytics).toBe('function');
  });

  describe('Basic functionality', () => {
    it('should have all academic-related methods', () => {
      expect(typeof controller.addAcademicRecord).toBe('function');
      expect(typeof controller.updateAcademicRecord).toBe('function');
      expect(typeof controller.calculateCumulativeGPA).toBe('function');
      expect(typeof controller.getAcademicSummary).toBe('function');
    });

    it('should have document and transcript methods', () => {
      expect(typeof controller.uploadDocuments).toBe('function');
      expect(typeof controller.getDocuments).toBe('function');
      expect(typeof controller.getTranscripts).toBe('function');
      expect(typeof controller.downloadTranscript).toBe('function');
    });
  });
});