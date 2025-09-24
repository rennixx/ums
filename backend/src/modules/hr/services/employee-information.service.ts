import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';

// Enums
export enum EmployeeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  TERMINATED = 'terminated',
  ON_LEAVE = 'on_leave',
  SUSPENDED = 'suspended',
  RETIRED = 'retired',
  DECEASED = 'deceased'
}

export enum EmployeeType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  TEMPORARY = 'temporary',
  INTERN = 'intern',
  VOLUNTEER = 'volunteer'
}

export enum EmploymentCategory {
  FACULTY = 'faculty',
  STAFF = 'staff',
  ADMINISTRATION = 'administration',
  STUDENT_WORKER = 'student_worker',
  GRADUATE_ASSISTANT = 'graduate_assistant'
}

export enum MaritalStatus {
  SINGLE = 'single',
  MARRIED = 'married',
  DIVORCED = 'divorced',
  WIDOWED = 'widowed',
  SEPARATED = 'separated',
  DOMESTIC_PARTNER = 'domestic_partner'
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  NON_BINARY = 'non_binary',
  PREFER_NOT_TO_SAY = 'prefer_not_to_say'
}

export enum LifecycleEvent {
  HIRED = 'hired',
  PROMOTED = 'promoted',
  TRANSFERRED = 'transferred',
  SALARY_CHANGE = 'salary_change',
  STATUS_CHANGE = 'status_change',
  TERMINATED = 'terminated',
  RETIRED = 'retired'
}

// Interfaces
export interface Employee {
  id: string;
  employeeNumber: string;
  personalInfo: PersonalInformation;
  employmentInfo: EmploymentInformation;
  contactInfo: ContactInformation;
  emergencyContacts: EmergencyContact[];
  payrollInfo: PayrollInformation;
  benefits: BenefitEnrollment[];
  documents: EmployeeDocument[];
  lifecycleEvents: EmployeeLifecycleEvent[];
  permissions: EmployeePermission[];
  notes: EmployeeNote[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

export interface PersonalInformation {
  firstName: string;
  middleName?: string;
  lastName: string;
  preferredName?: string;
  dateOfBirth: Date;
  ssn: string; // Encrypted
  gender: Gender;
  maritalStatus: MaritalStatus;
  citizenship: string;
  ethnicity?: string;
  veteranStatus?: boolean;
  disabilityStatus?: boolean;
  profilePhoto?: string;
}

export interface EmploymentInformation {
  status: EmployeeStatus;
  type: EmployeeType;
  category: EmploymentCategory;
  hireDate: Date;
  startDate: Date;
  endDate?: Date;
  probationEndDate?: Date;
  title: string;
  department: Department;
  supervisor: string; // Employee ID
  location: WorkLocation;
  workSchedule: WorkSchedule;
  salaryInfo: SalaryInformation;
  unionInfo?: UnionInformation;
}

export interface ContactInformation {
  personalEmail?: string;
  workEmail: string;
  personalPhone?: string;
  workPhone?: string;
  homeAddress: Address;
  mailingAddress?: Address;
}

interface Address {
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  primaryPhone: string;
  secondaryPhone?: string;
  email?: string;
  address: Address;
  isPrimary: boolean;
}

interface PayrollInformation {
  payrollId: string;
  taxWithholdings: TaxWithholding;
  directDeposit: DirectDeposit[];
  timeTrackingRequired: boolean;
  overtimeEligible: boolean;
  unionDues?: number;
  garnishments: Garnishment[];
}

interface TaxWithholding {
  federalStatus: string;
  federalAllowances: number;
  federalAdditionalAmount: number;
  stateStatus: string;
  stateAllowances: number;
  stateAdditionalAmount: number;
  localTaxes: LocalTax[];
}

interface LocalTax {
  jurisdiction: string;
  taxType: string;
  rate: number;
  flatAmount?: number;
}

interface DirectDeposit {
  id: string;
  accountType: 'checking' | 'savings';
  routingNumber: string;
  accountNumber: string; // Encrypted
  bankName: string;
  percentage?: number;
  fixedAmount?: number;
  isPrimary: boolean;
  isActive: boolean;
}

interface Garnishment {
  id: string;
  type: 'child_support' | 'student_loan' | 'tax_levy' | 'court_order' | 'other';
  description: string;
  amount: number;
  percentage?: number;
  maxAmount?: number;
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  courtOrder?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  parentDepartment?: string;
  headOfDepartment: string;
  budgetCode: string;
  costCenter: string;
  description?: string;
}

interface WorkLocation {
  id: string;
  name: string;
  building: string;
  room?: string;
  address: Address;
  timezone: string;
}

interface WorkSchedule {
  standardHours: number;
  workDays: WorkDay[];
  flexTime: boolean;
  remoteWork: boolean;
  timeZone: string;
}

interface WorkDay {
  dayOfWeek: number; // 0 = Sunday
  startTime: string;
  endTime: string;
  breakDuration: number; // minutes
}

interface SalaryInformation {
  currentSalary: number;
  salaryType: 'hourly' | 'salary' | 'stipend';
  payFrequency: 'weekly' | 'bi_weekly' | 'semi_monthly' | 'monthly';
  currency: string;
  effectiveDate: Date;
  salaryHistory: SalaryHistory[];
  payGrade?: string;
  payStep?: number;
}

interface SalaryHistory {
  id: string;
  previousSalary: number;
  newSalary: number;
  changeType: 'promotion' | 'merit' | 'adjustment' | 'cost_of_living' | 'demotion';
  effectiveDate: Date;
  reason: string;
  approvedBy: string;
  notes?: string;
}

interface UnionInformation {
  unionName: string;
  unionCode: string;
  membershipNumber?: string;
  duesAmount: number;
  startDate: Date;
  endDate?: Date;
}

interface BenefitEnrollment {
  id: string;
  benefitPlan: BenefitPlan;
  enrollmentDate: Date;
  effectiveDate: Date;
  endDate?: Date;
  employeeContribution: number;
  employerContribution: number;
  dependents: BenefitDependent[];
  status: 'active' | 'inactive' | 'pending' | 'declined';
}

interface BenefitPlan {
  id: string;
  name: string;
  type: 'health' | 'dental' | 'vision' | 'life' | 'disability' | 'retirement' | 'other';
  provider: string;
  description: string;
  eligibilityRules: string[];
  costStructure: BenefitCostStructure;
}

interface BenefitCostStructure {
  employeeOnly: number;
  employeeSpouse: number;
  employeeChildren: number;
  family: number;
}

interface BenefitDependent {
  id: string;
  name: string;
  relationship: 'spouse' | 'child' | 'domestic_partner';
  dateOfBirth: Date;
  ssn?: string; // Encrypted
  isDisabled?: boolean;
  isStudent?: boolean;
}

export interface EmployeeDocument {
  id: string;
  type: 'i9' | 'w4' | 'contract' | 'review' | 'disciplinary' | 'training' | 'other';
  title: string;
  description?: string;
  filePath: string;
  uploadedBy: string;
  uploadedAt: Date;
  expirationDate?: Date;
  isConfidential: boolean;
  tags: string[];
}

interface EmployeeLifecycleEvent {
  id: string;
  eventType: LifecycleEvent;
  eventDate: Date;
  description: string;
  details: Record<string, any>;
  performedBy: string;
  approvedBy?: string;
  effectiveDate?: Date;
  notes?: string;
}

interface EmployeePermission {
  id: string;
  system: string;
  resource: string;
  permission: string;
  grantedBy: string;
  grantedAt: Date;
  expiresAt?: Date;
  isActive: boolean;
}

interface EmployeeNote {
  id: string;
  type: 'general' | 'disciplinary' | 'performance' | 'medical' | 'confidential';
  content: string;
  createdBy: string;
  createdAt: Date;
  isPrivate: boolean;
  expiresAt?: Date;
}

interface OrganizationChart {
  departments: Department[];
  reportingStructure: ReportingRelationship[];
  headcount: HeadcountSummary;
}

interface ReportingRelationship {
  supervisorId: string;
  subordinateId: string;
  relationshipType: 'direct' | 'dotted_line' | 'matrix';
  startDate: Date;
  endDate?: Date;
}

interface HeadcountSummary {
  totalEmployees: number;
  byStatus: Record<EmployeeStatus, number>;
  byType: Record<EmployeeType, number>;
  byDepartment: Record<string, number>;
  byCategory: Record<EmploymentCategory, number>;
}

@Injectable()
export class EmployeeInformationService {
  private readonly logger = new Logger(EmployeeInformationService.name);

  // Employee Management
  async createEmployee(employeeData: {
    personalInfo: Partial<PersonalInformation>;
    employmentInfo: Partial<EmploymentInformation>;
    contactInfo: Partial<ContactInformation>;
    createdBy: string;
  }): Promise<Employee> {
    try {
      const employeeNumber = await this.generateEmployeeNumber();
      
      const employee: Employee = {
        id: this.generateId('emp'),
        employeeNumber,
        personalInfo: {
          firstName: '',
          lastName: '',
          dateOfBirth: new Date(),
          ssn: '',
          gender: Gender.PREFER_NOT_TO_SAY,
          maritalStatus: MaritalStatus.SINGLE,
          citizenship: 'US',
          ...employeeData.personalInfo
        },
        employmentInfo: {
          status: EmployeeStatus.ACTIVE,
          type: EmployeeType.FULL_TIME,
          category: EmploymentCategory.STAFF,
          hireDate: new Date(),
          startDate: new Date(),
          title: '',
          department: {
            id: '',
            name: '',
            code: '',
            headOfDepartment: '',
            budgetCode: '',
            costCenter: ''
          },
          supervisor: '',
          location: {
            id: '',
            name: '',
            building: '',
            address: {
              street1: '',
              city: '',
              state: '',
              zipCode: '',
              country: 'US'
            },
            timezone: 'UTC'
          },
          workSchedule: {
            standardHours: 40,
            workDays: [],
            flexTime: false,
            remoteWork: false,
            timeZone: 'UTC'
          },
          salaryInfo: {
            currentSalary: 0,
            salaryType: 'salary',
            payFrequency: 'bi_weekly',
            currency: 'USD',
            effectiveDate: new Date(),
            salaryHistory: []
          },
          ...employeeData.employmentInfo
        },
        contactInfo: {
          workEmail: '',
          homeAddress: {
            street1: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'US'
          },
          ...employeeData.contactInfo
        },
        emergencyContacts: [],
        payrollInfo: {
          payrollId: this.generatePayrollId(),
          taxWithholdings: {
            federalStatus: 'single',
            federalAllowances: 0,
            federalAdditionalAmount: 0,
            stateStatus: 'single',
            stateAllowances: 0,
            stateAdditionalAmount: 0,
            localTaxes: []
          },
          directDeposit: [],
          timeTrackingRequired: true,
          overtimeEligible: true,
          garnishments: []
        },
        benefits: [],
        documents: [],
        lifecycleEvents: [{
          id: this.generateId('event'),
          eventType: LifecycleEvent.HIRED,
          eventDate: new Date(),
          description: 'Employee hired',
          details: { position: employeeData.employmentInfo.title },
          performedBy: employeeData.createdBy
        }],
        permissions: [],
        notes: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: employeeData.createdBy,
        lastModifiedBy: employeeData.createdBy
      };

      await this.saveEmployee(employee);
      
      this.logger.log(`Employee created: ${employee.id} (${employee.employeeNumber})`);
      return employee;
    } catch (error) {
      throw new BadRequestException(`Failed to create employee: ${error.message}`);
    }
  }

  async updateEmployee(employeeId: string, updates: {
    personalInfo?: Partial<PersonalInformation>;
    employmentInfo?: Partial<EmploymentInformation>;
    contactInfo?: Partial<ContactInformation>;
    updatedBy: string;
  }): Promise<Employee> {
    try {
      const employee = await this.getEmployee(employeeId);
      
      if (updates.personalInfo) {
        employee.personalInfo = { ...employee.personalInfo, ...updates.personalInfo };
      }
      
      if (updates.employmentInfo) {
        // Track salary changes
        if (updates.employmentInfo.salaryInfo?.currentSalary && 
            updates.employmentInfo.salaryInfo.currentSalary !== employee.employmentInfo.salaryInfo.currentSalary) {
          const salaryHistory: SalaryHistory = {
            id: this.generateId('salary'),
            previousSalary: employee.employmentInfo.salaryInfo.currentSalary,
            newSalary: updates.employmentInfo.salaryInfo.currentSalary,
            changeType: 'adjustment',
            effectiveDate: new Date(),
            reason: 'Salary update',
            approvedBy: updates.updatedBy
          };
          
          if (!employee.employmentInfo.salaryInfo.salaryHistory) {
            employee.employmentInfo.salaryInfo.salaryHistory = [];
          }
          employee.employmentInfo.salaryInfo.salaryHistory.push(salaryHistory);
        }
        
        employee.employmentInfo = { ...employee.employmentInfo, ...updates.employmentInfo };
      }
      
      if (updates.contactInfo) {
        employee.contactInfo = { ...employee.contactInfo, ...updates.contactInfo };
      }

      employee.updatedAt = new Date();
      employee.lastModifiedBy = updates.updatedBy;

      await this.saveEmployee(employee);
      
      this.logger.log(`Employee updated: ${employee.id} by ${updates.updatedBy}`);
      return employee;
    } catch (error) {
      throw new BadRequestException(`Failed to update employee: ${error.message}`);
    }
  }

  async terminateEmployee(employeeId: string, terminationData: {
    terminationDate: Date;
    reason: string;
    terminationType: 'voluntary' | 'involuntary' | 'retirement' | 'layoff';
    finalWorkDay: Date;
    exitInterviewCompleted: boolean;
    terminatedBy: string;
    notes?: string;
  }): Promise<Employee> {
    try {
      const employee = await this.getEmployee(employeeId);
      
      employee.employmentInfo.status = EmployeeStatus.TERMINATED;
      employee.employmentInfo.endDate = terminationData.finalWorkDay;
      
      // Add lifecycle event
      const terminationEvent: EmployeeLifecycleEvent = {
        id: this.generateId('event'),
        eventType: LifecycleEvent.TERMINATED,
        eventDate: terminationData.terminationDate,
        description: `Employee terminated: ${terminationData.reason}`,
        details: {
          terminationType: terminationData.terminationType,
          finalWorkDay: terminationData.finalWorkDay,
          exitInterviewCompleted: terminationData.exitInterviewCompleted
        },
        performedBy: terminationData.terminatedBy,
        effectiveDate: terminationData.finalWorkDay,
        notes: terminationData.notes
      };
      
      employee.lifecycleEvents.push(terminationEvent);
      employee.updatedAt = new Date();
      employee.lastModifiedBy = terminationData.terminatedBy;

      await this.saveEmployee(employee);
      await this.processTermination(employee, terminationData);
      
      this.logger.log(`Employee terminated: ${employee.id} (${terminationData.terminationType})`);
      return employee;
    } catch (error) {
      throw new BadRequestException(`Failed to terminate employee: ${error.message}`);
    }
  }

  // Department Management
  async createDepartment(departmentData: {
    name: string;
    code: string;
    parentDepartment?: string;
    headOfDepartment: string;
    budgetCode: string;
    costCenter: string;
    description?: string;
  }): Promise<Department> {
    try {
      const department: Department = {
        id: this.generateId('dept'),
        ...departmentData
      };

      await this.saveDepartment(department);
      
      this.logger.log(`Department created: ${department.id} (${department.code})`);
      return department;
    } catch (error) {
      throw new BadRequestException(`Failed to create department: ${error.message}`);
    }
  }

  async getOrganizationChart(): Promise<OrganizationChart> {
    try {
      const departments = await this.getAllDepartments();
      const employees = await this.getAllEmployees();
      const reportingStructure = await this.getReportingStructure();
      
      const headcount: HeadcountSummary = {
        totalEmployees: employees.length,
        byStatus: this.countByField(employees, 'employmentInfo.status'),
        byType: this.countByField(employees, 'employmentInfo.type'),
        byDepartment: this.countByField(employees, 'employmentInfo.department.id'),
        byCategory: this.countByField(employees, 'employmentInfo.category')
      };

      return {
        departments,
        reportingStructure,
        headcount
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get organization chart: ${error.message}`);
    }
  }

  // Emergency Contacts
  async addEmergencyContact(employeeId: string, contactData: Omit<EmergencyContact, 'id'>): Promise<EmergencyContact> {
    try {
      const employee = await this.getEmployee(employeeId);
      
      const contact: EmergencyContact = {
        id: this.generateId('contact'),
        ...contactData
      };

      employee.emergencyContacts.push(contact);
      employee.updatedAt = new Date();

      await this.saveEmployee(employee);
      
      this.logger.log(`Emergency contact added for employee: ${employeeId}`);
      return contact;
    } catch (error) {
      throw new BadRequestException(`Failed to add emergency contact: ${error.message}`);
    }
  }

  // Document Management
  async addEmployeeDocument(employeeId: string, documentData: {
    type: EmployeeDocument['type'];
    title: string;
    description?: string;
    filePath: string;
    uploadedBy: string;
    expirationDate?: Date;
    isConfidential: boolean;
    tags?: string[];
  }): Promise<EmployeeDocument> {
    try {
      const employee = await this.getEmployee(employeeId);
      
      const document: EmployeeDocument = {
        id: this.generateId('doc'),
        type: documentData.type,
        title: documentData.title,
        description: documentData.description,
        filePath: documentData.filePath,
        uploadedBy: documentData.uploadedBy,
        uploadedAt: new Date(),
        expirationDate: documentData.expirationDate,
        isConfidential: documentData.isConfidential,
        tags: documentData.tags || []
      };

      employee.documents.push(document);
      employee.updatedAt = new Date();

      await this.saveEmployee(employee);
      
      this.logger.log(`Document added for employee: ${employeeId} (${document.type})`);
      return document;
    } catch (error) {
      throw new BadRequestException(`Failed to add employee document: ${error.message}`);
    }
  }

  // Search and Reporting
  async searchEmployees(criteria: {
    query?: string;
    department?: string;
    status?: EmployeeStatus;
    type?: EmployeeType;
    category?: EmploymentCategory;
    location?: string;
    supervisor?: string;
    hireDate?: { start?: Date; end?: Date };
    limit?: number;
    offset?: number;
  }): Promise<{
    employees: Employee[];
    total: number;
    summary: any;
  }> {
    try {
      // Mock search implementation
      const allEmployees = await this.getAllEmployees();
      let filteredEmployees = allEmployees;

      if (criteria.status) {
        filteredEmployees = filteredEmployees.filter(emp => 
          emp.employmentInfo.status === criteria.status
        );
      }

      if (criteria.department) {
        filteredEmployees = filteredEmployees.filter(emp => 
          emp.employmentInfo.department.id === criteria.department
        );
      }

      const total = filteredEmployees.length;
      const limit = criteria.limit || 50;
      const offset = criteria.offset || 0;
      
      const employees = filteredEmployees.slice(offset, offset + limit);

      return {
        employees,
        total,
        summary: {
          totalFound: total,
          page: Math.floor(offset / limit) + 1,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      throw new BadRequestException(`Employee search failed: ${error.message}`);
    }
  }

  async getEmployeesByDepartment(departmentId: string): Promise<Employee[]> {
    try {
      const allEmployees = await this.getAllEmployees();
      return allEmployees.filter(emp => 
        emp.employmentInfo.department.id === departmentId &&
        emp.employmentInfo.status === EmployeeStatus.ACTIVE
      );
    } catch (error) {
      throw new BadRequestException(`Failed to get employees by department: ${error.message}`);
    }
  }

  async getEmployeeHierarchy(employeeId: string): Promise<{
    employee: Employee;
    supervisor?: Employee;
    directReports: Employee[];
    allReports: Employee[];
  }> {
    try {
      const employee = await this.getEmployee(employeeId);
      const allEmployees = await this.getAllEmployees();
      
      const supervisor = employee.employmentInfo.supervisor ? 
        await this.getEmployee(employee.employmentInfo.supervisor) : undefined;
      
      const directReports = allEmployees.filter(emp => 
        emp.employmentInfo.supervisor === employeeId
      );
      
      const allReports = await this.getAllSubordinates(employeeId);

      return {
        employee,
        supervisor,
        directReports,
        allReports
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get employee hierarchy: ${error.message}`);
    }
  }

  // Private helper methods
  public async getEmployee(employeeId: string): Promise<Employee> {
    // Mock employee retrieval
    return {
      id: employeeId,
      employeeNumber: 'EMP001',
      personalInfo: {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: new Date('1985-01-01'),
        ssn: 'XXX-XX-1234',
        gender: Gender.MALE,
        maritalStatus: MaritalStatus.MARRIED,
        citizenship: 'US'
      },
      employmentInfo: {
        status: EmployeeStatus.ACTIVE,
        type: EmployeeType.FULL_TIME,
        category: EmploymentCategory.STAFF,
        hireDate: new Date('2020-01-01'),
        startDate: new Date('2020-01-01'),
        title: 'Software Engineer',
        department: {
          id: 'dept001',
          name: 'Information Technology',
          code: 'IT',
          headOfDepartment: 'emp002',
          budgetCode: 'IT-2024',
          costCenter: 'CC-IT-001'
        },
        supervisor: 'emp002',
        location: {
          id: 'loc001',
          name: 'Main Campus',
          building: 'Tech Building',
          address: {
            street1: '123 University Ave',
            city: 'College Town',
            state: 'ST',
            zipCode: '12345',
            country: 'US'
          },
          timezone: 'America/New_York'
        },
        workSchedule: {
          standardHours: 40,
          workDays: [],
          flexTime: true,
          remoteWork: true,
          timeZone: 'America/New_York'
        },
        salaryInfo: {
          currentSalary: 75000,
          salaryType: 'salary',
          payFrequency: 'bi_weekly',
          currency: 'USD',
          effectiveDate: new Date(),
          salaryHistory: []
        }
      },
      contactInfo: {
        workEmail: 'john.doe@university.edu',
        homeAddress: {
          street1: '456 Home St',
          city: 'Home City',
          state: 'ST',
          zipCode: '12346',
          country: 'US'
        }
      },
      emergencyContacts: [],
      payrollInfo: {
        payrollId: 'PAY001',
        taxWithholdings: {
          federalStatus: 'married',
          federalAllowances: 2,
          federalAdditionalAmount: 0,
          stateStatus: 'married',
          stateAllowances: 2,
          stateAdditionalAmount: 0,
          localTaxes: []
        },
        directDeposit: [],
        timeTrackingRequired: true,
        overtimeEligible: true,
        garnishments: []
      },
      benefits: [],
      documents: [],
      lifecycleEvents: [],
      permissions: [],
      notes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
      lastModifiedBy: 'system'
    };
  }

  private async saveEmployee(employee: Employee): Promise<void> {
    this.logger.debug(`Saved employee: ${employee.id}`);
  }

  private async saveDepartment(department: Department): Promise<void> {
    this.logger.debug(`Saved department: ${department.id}`);
  }

  private async getAllEmployees(): Promise<Employee[]> {
    return [];
  }

  private async getAllDepartments(): Promise<Department[]> {
    return [];
  }

  private async getReportingStructure(): Promise<ReportingRelationship[]> {
    return [];
  }

  private async getAllSubordinates(employeeId: string): Promise<Employee[]> {
    return [];
  }

  private async processTermination(employee: Employee, terminationData: any): Promise<void> {
    // Process termination tasks (deactivate accounts, return equipment, etc.)
    this.logger.debug(`Processing termination for employee: ${employee.id}`);
  }

  private async generateEmployeeNumber(): Promise<string> {
    return `EMP${Date.now().toString().slice(-6)}`;
  }

  private generatePayrollId(): string {
    return `PAY${Date.now().toString().slice(-6)}`;
  }

  private countByField(employees: Employee[], fieldPath: string): Record<string, number> {
    const counts: Record<string, number> = {};
    employees.forEach(emp => {
      const value = this.getNestedProperty(emp, fieldPath);
      counts[value] = (counts[value] || 0) + 1;
    });
    return counts;
  }

  private getNestedProperty(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}