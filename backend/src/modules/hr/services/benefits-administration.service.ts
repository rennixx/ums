import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';

// Enums
export enum BenefitPlanType {
  HEALTH = 'health',
  DENTAL = 'dental',
  VISION = 'vision',
  LIFE_INSURANCE = 'life_insurance',
  DISABILITY_SHORT = 'disability_short',
  DISABILITY_LONG = 'disability_long',
  RETIREMENT_401K = 'retirement_401k',
  RETIREMENT_403B = 'retirement_403b',
  HSA = 'hsa',
  FSA = 'fsa',
  DEPENDENT_CARE_FSA = 'dependent_care_fsa',
  COMMUTER = 'commuter',
  LEGAL = 'legal',
  IDENTITY_THEFT = 'identity_theft',
  PET_INSURANCE = 'pet_insurance',
  OTHER = 'other'
}

export enum CoverageLevel {
  EMPLOYEE_ONLY = 'employee_only',
  EMPLOYEE_SPOUSE = 'employee_spouse',
  EMPLOYEE_CHILDREN = 'employee_children',
  FAMILY = 'family'
}

export enum EnrollmentStatus {
  ELIGIBLE = 'eligible',
  ENROLLED = 'enrolled',
  WAIVED = 'waived',
  PENDING = 'pending',
  TERMINATED = 'terminated',
  COBRA = 'cobra'
}

export enum DependentRelationship {
  SPOUSE = 'spouse',
  CHILD = 'child',
  DOMESTIC_PARTNER = 'domestic_partner',
  STEP_CHILD = 'step_child',
  ADOPTED_CHILD = 'adopted_child',
  FOSTER_CHILD = 'foster_child'
}

export enum EnrollmentPeriodType {
  OPEN_ENROLLMENT = 'open_enrollment',
  NEW_HIRE = 'new_hire',
  QUALIFYING_EVENT = 'qualifying_event',
  SPECIAL_ENROLLMENT = 'special_enrollment'
}

export enum QualifyingEventType {
  MARRIAGE = 'marriage',
  DIVORCE = 'divorce',
  BIRTH_ADOPTION = 'birth_adoption',
  DEATH = 'death',
  LOSS_OTHER_COVERAGE = 'loss_other_coverage',
  CHANGE_EMPLOYMENT = 'change_employment',
  CHANGE_RESIDENCE = 'change_residence',
  COBRA_QUALIFYING = 'cobra_qualifying'
}

// Interfaces
export interface BenefitPlan {
  id: string;
  name: string;
  description: string;
  type: BenefitPlanType;
  provider: BenefitProvider;
  planDetails: PlanDetails;
  coverageLevels: CoverageOption[];
  eligibilityRules: EligibilityRule[];
  waitingPeriods: WaitingPeriod[];
  costSharing: CostSharing;
  planDocuments: PlanDocument[];
  isActive: boolean;
  effectiveDate: Date;
  terminationDate?: Date;
  planYear: number;
  enrollmentDeadlines: EnrollmentDeadline[];
  createdAt: Date;
  updatedAt: Date;
}

export interface BenefitProvider {
  id: string;
  name: string;
  contactInfo: ProviderContact;
  serviceAreas: string[];
  networkProviders?: NetworkProvider[];
  paymentTerms: PaymentTerms;
  contractInfo: ContractInfo;
}

export interface PlanDetails {
  summary: string;
  benefits: BenefitDetail[];
  exclusions: string[];
  limitations: string[];
  networkInfo?: NetworkInfo;
  formulary?: FormularyInfo;
  preventiveCare?: PreventiveCareInfo;
}

export interface BenefitDetail {
  category: string;
  description: string;
  coverage: string;
  limits?: string;
  copay?: number;
  coinsurance?: number;
  deductible?: number;
}

export interface CoverageOption {
  level: CoverageLevel;
  employeeCost: number;
  employerCost: number;
  totalCost: number;
  payrollDeductionFrequency: 'weekly' | 'bi_weekly' | 'semi_monthly' | 'monthly';
  isAvailable: boolean;
}

export interface EligibilityRule {
  id: string;
  description: string;
  criteria: EligibilityCriteria;
  exceptions?: string[];
}

export interface EligibilityCriteria {
  employmentStatus: string[];
  employmentType: string[];
  hoursPerWeek?: number;
  lengthOfService?: number;
  departments?: string[];
  jobClassifications?: string[];
}

export interface WaitingPeriod {
  type: 'initial' | 'pre_existing';
  period: number;
  unit: 'days' | 'months';
  description: string;
}

export interface CostSharing {
  employerContributionPercentage: number;
  employeeContributionPercentage: number;
  employerContributionCap?: number;
  employeeContributionFloor?: number;
  HSAContribution?: HSAContribution;
}

export interface HSAContribution {
  employerAnnualContribution: number;
  maxEmployeeContribution: number;
  catchUpContribution: number;
  catchUpAge: number;
}

export interface EnrollmentDeadline {
  type: EnrollmentPeriodType;
  deadline: Date;
  description: string;
  gracePeriod?: number;
}

export interface BenefitEnrollment {
  id: string;
  employeeId: string;
  benefitPlan: BenefitPlan;
  coverageLevel: CoverageLevel;
  enrollmentPeriod: EnrollmentPeriod;
  status: EnrollmentStatus;
  effectiveDate: Date;
  terminationDate?: Date;
  dependents: EnrolledDependent[];
  beneficiaries: Beneficiary[];
  elections: BenefitElection[];
  waiverInfo?: WaiverInfo;
  cobraInfo?: CobraInfo;
  costBreakdown: EnrollmentCostBreakdown;
  documents: EnrollmentDocument[];
  changeHistory: EnrollmentChange[];
  createdAt: Date;
  updatedAt: Date;
  enrolledBy: string;
}

export interface EnrollmentPeriod {
  id: string;
  name: string;
  type: EnrollmentPeriodType;
  startDate: Date;
  endDate: Date;
  effectiveDate: Date;
  description: string;
  qualifyingEvent?: QualifyingEvent;
  isActive: boolean;
}

export interface QualifyingEvent {
  type: QualifyingEventType;
  eventDate: Date;
  description: string;
  documentationRequired: string[];
  enrollmentDeadline: Date;
  supportingDocuments: string[];
}

export interface EnrolledDependent {
  id: string;
  personalInfo: DependentPersonalInfo;
  relationship: DependentRelationship;
  eligibilityVerification: EligibilityVerification;
  coverageStartDate: Date;
  coverageEndDate?: Date;
  isActive: boolean;
}

export interface DependentPersonalInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  ssn?: string;
  gender: string;
  address?: Address;
  isDisabled?: boolean;
  isStudent?: boolean;
  studentEndDate?: Date;
}

export interface Address {
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface EligibilityVerification {
  verified: boolean;
  verificationDate?: Date;
  verificationMethod: string;
  documentsRequired: string[];
  documentsReceived: string[];
  verifiedBy?: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  relationship: string;
  percentage: number;
  isPrimary: boolean;
  contactInfo: BeneficiaryContact;
  contingent?: boolean;
}

export interface BeneficiaryContact {
  address: Address;
  phone?: string;
  email?: string;
}

export interface BenefitElection {
  category: string;
  option: string;
  value: string | number;
  effectiveDate: Date;
}

export interface WaiverInfo {
  reason: string;
  otherCoverageSource: string;
  waiverDate: Date;
  acknowledgment: boolean;
  waiverCredit?: number;
}

export interface CobraInfo {
  qualifyingEvent: QualifyingEventType;
  eventDate: Date;
  cobraStartDate: Date;
  cobraEndDate: Date;
  monthlyPremium: number;
  administrativeFee: number;
  paymentMethod: string;
  isActive: boolean;
}

export interface EnrollmentCostBreakdown {
  totalCost: number;
  employeeCost: number;
  employerCost: number;
  payrollDeduction: number;
  payrollFrequency: string;
  annualCost: number;
  dependentCosts: DependentCost[];
}

export interface DependentCost {
  dependentId: string;
  cost: number;
  relationship: DependentRelationship;
}

export interface EnrollmentDocument {
  id: string;
  type: string;
  name: string;
  filePath: string;
  uploadedAt: Date;
  uploadedBy: string;
}

export interface EnrollmentChange {
  id: string;
  changeType: 'enrollment' | 'termination' | 'modification' | 'waiver';
  changeReason: string;
  changeDate: Date;
  effectiveDate: Date;
  previousValues: Record<string, any>;
  newValues: Record<string, any>;
  changedBy: string;
  approvedBy?: string;
  notes?: string;
}

export interface OpenEnrollmentPeriod {
  id: string;
  year: number;
  name: string;
  startDate: Date;
  endDate: Date;
  effectiveDate: Date;
  description: string;
  eligiblePlans: string[];
  communicationSchedule: CommunicationSchedule[];
  defaultElections: DefaultElection[];
  isActive: boolean;
  statistics: OpenEnrollmentStats;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommunicationSchedule {
  date: Date;
  method: 'email' | 'mail' | 'meeting' | 'webinar';
  audience: string[];
  subject: string;
  status: 'planned' | 'sent' | 'cancelled';
}

export interface DefaultElection {
  planType: BenefitPlanType;
  defaultPlan?: string;
  autoEnroll: boolean;
  conditions: string[];
}

export interface OpenEnrollmentStats {
  totalEligible: number;
  totalEnrolled: number;
  enrollmentRate: number;
  planSelections: Record<string, number>;
  waiverRate: number;
  completedOnTime: number;
  lateEnrollments: number;
}

export interface BenefitStatement {
  id: string;
  employeeId: string;
  statementDate: Date;
  periodStart: Date;
  periodEnd: Date;
  enrollments: BenefitEnrollment[];
  totalEmployeeValue: number;
  totalEmployerValue: number;
  totalValue: number;
  valueBreakdown: ValueBreakdown[];
  generatedAt: Date;
  filePath: string;
}

export interface ValueBreakdown {
  planType: BenefitPlanType;
  planName: string;
  employeeValue: number;
  employerValue: number;
  totalValue: number;
}

// Additional interfaces for provider and contract management
export interface ProviderContact {
  primaryContact: ContactPerson;
  accountManager: ContactPerson;
  customerService: CustomerServiceInfo;
  claimsContact: ContactPerson;
}

export interface ContactPerson {
  name: string;
  title: string;
  email: string;
  phone: string;
  address: Address;
}

export interface CustomerServiceInfo {
  phone: string;
  email: string;
  website: string;
  hoursOfOperation: string;
}

export interface NetworkProvider {
  id: string;
  name: string;
  type: 'hospital' | 'clinic' | 'specialist' | 'pharmacy';
  address: Address;
  phone: string;
  specialties: string[];
  acceptingNewPatients: boolean;
}

export interface PaymentTerms {
  invoiceFrequency: 'monthly' | 'quarterly' | 'annually';
  paymentTerms: string;
  latePaymentPenalty: number;
  commissionStructure?: CommissionStructure;
}

export interface CommissionStructure {
  rate: number;
  type: 'percentage' | 'flat_fee';
  paymentSchedule: string;
}

export interface ContractInfo {
  contractNumber: string;
  effectiveDate: Date;
  renewalDate: Date;
  terminationDate?: Date;
  autoRenewal: boolean;
  terminationClause: string;
  performanceMetrics: PerformanceMetric[];
}

export interface PerformanceMetric {
  metric: string;
  target: number;
  actual?: number;
  unit: string;
  reportingFrequency: string;
}

export interface NetworkInfo {
  networkName: string;
  networkSize: number;
  geographicCoverage: string[];
  providerDirectory: string;
}

export interface FormularyInfo {
  formularyName: string;
  tierStructure: FormularyTier[];
  priorAuthorizationRequired: string[];
  stepTherapyRequired: string[];
}

export interface FormularyTier {
  tier: number;
  description: string;
  copay: number;
  coinsurance?: number;
  examples: string[];
}

export interface PreventiveCareInfo {
  coveredServices: string[];
  ageRequirements: AgeRequirement[];
  frequencyLimits: FrequencyLimit[];
}

export interface AgeRequirement {
  service: string;
  minAge: number;
  maxAge?: number;
}

export interface FrequencyLimit {
  service: string;
  frequency: string;
  period: string;
}

export interface PlanDocument {
  id: string;
  type: 'summary_of_benefits' | 'certificate' | 'formulary' | 'provider_directory' | 'claim_form' | 'other';
  name: string;
  filePath: string;
  version: string;
  effectiveDate: Date;
  language: string;
  isRequired: boolean;
}

@Injectable()
export class BenefitsAdministrationService {
  private readonly logger = new Logger(BenefitsAdministrationService.name);

  // Benefit Plan Management
  async createBenefitPlan(planData: {
    name: string;
    description: string;
    type: BenefitPlanType;
    providerId: string;
    planDetails: Partial<PlanDetails>;
    coverageLevels: CoverageOption[];
    eligibilityRules: EligibilityRule[];
    costSharing: CostSharing;
    effectiveDate: Date;
    planYear: number;
    createdBy: string;
  }): Promise<BenefitPlan> {
    try {
      const provider = await this.getBenefitProvider(planData.providerId);
      
      const benefitPlan: BenefitPlan = {
        id: this.generateId('plan'),
        name: planData.name,
        description: planData.description,
        type: planData.type,
        provider,
        planDetails: {
          summary: planData.planDetails.summary || '',
          benefits: planData.planDetails.benefits || [],
          exclusions: planData.planDetails.exclusions || [],
          limitations: planData.planDetails.limitations || [],
          ...planData.planDetails
        },
        coverageLevels: planData.coverageLevels,
        eligibilityRules: planData.eligibilityRules,
        waitingPeriods: [],
        costSharing: planData.costSharing,
        planDocuments: [],
        isActive: true,
        effectiveDate: planData.effectiveDate,
        planYear: planData.planYear,
        enrollmentDeadlines: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveBenefitPlan(benefitPlan);
      
      this.logger.log(`Benefit plan created: ${benefitPlan.id} (${benefitPlan.name})`);
      return benefitPlan;
    } catch (error) {
      throw new BadRequestException(`Failed to create benefit plan: ${error.message}`);
    }
  }

  async enrollEmployee(enrollmentData: {
    employeeId: string;
    benefitPlanId: string;
    coverageLevel: CoverageLevel;
    enrollmentPeriodId: string;
    dependents?: Partial<EnrolledDependent>[];
    beneficiaries?: Partial<Beneficiary>[];
    elections?: BenefitElection[];
    enrolledBy: string;
  }): Promise<BenefitEnrollment> {
    try {
      const employee = await this.getEmployee(enrollmentData.employeeId);
      const benefitPlan = await this.getBenefitPlan(enrollmentData.benefitPlanId);
      const enrollmentPeriod = await this.getEnrollmentPeriod(enrollmentData.enrollmentPeriodId);

      // Validate eligibility
      await this.validateEligibility(employee, benefitPlan);

      // Calculate costs
      const costBreakdown = await this.calculateEnrollmentCosts(
        benefitPlan,
        enrollmentData.coverageLevel,
        enrollmentData.dependents?.length || 0
      );

      const enrollment: BenefitEnrollment = {
        id: this.generateId('enrollment'),
        employeeId: enrollmentData.employeeId,
        benefitPlan,
        coverageLevel: enrollmentData.coverageLevel,
        enrollmentPeriod,
        status: EnrollmentStatus.ENROLLED,
        effectiveDate: enrollmentPeriod.effectiveDate,
        dependents: enrollmentData.dependents?.map(dep => ({
          id: this.generateId('dependent'),
          personalInfo: {
            firstName: dep.personalInfo?.firstName || '',
            lastName: dep.personalInfo?.lastName || '',
            dateOfBirth: dep.personalInfo?.dateOfBirth || new Date(),
            gender: dep.personalInfo?.gender || '',
            ...dep.personalInfo
          },
          relationship: dep.relationship || DependentRelationship.SPOUSE,
          eligibilityVerification: {
            verified: false,
            verificationMethod: 'pending',
            documentsRequired: ['birth_certificate', 'marriage_certificate'],
            documentsReceived: []
          },
          coverageStartDate: enrollmentPeriod.effectiveDate,
          isActive: true,
          ...dep
        })) || [],
        beneficiaries: enrollmentData.beneficiaries?.map(ben => ({
          id: this.generateId('beneficiary'),
          name: ben.name || '',
          relationship: ben.relationship || '',
          percentage: ben.percentage || 100,
          isPrimary: ben.isPrimary || true,
          contactInfo: {
            address: ben.contactInfo?.address || {
              street1: '',
              city: '',
              state: '',
              zipCode: '',
              country: 'US'
            },
            ...ben.contactInfo
          },
          ...ben
        })) || [],
        elections: enrollmentData.elections || [],
        costBreakdown,
        documents: [],
        changeHistory: [{
          id: this.generateId('change'),
          changeType: 'enrollment',
          changeReason: 'Initial enrollment',
          changeDate: new Date(),
          effectiveDate: enrollmentPeriod.effectiveDate,
          previousValues: {},
          newValues: { status: EnrollmentStatus.ENROLLED },
          changedBy: enrollmentData.enrolledBy
        }],
        createdAt: new Date(),
        updatedAt: new Date(),
        enrolledBy: enrollmentData.enrolledBy
      };

      await this.saveBenefitEnrollment(enrollment);
      
      this.logger.log(`Employee enrolled in benefit: ${enrollmentData.employeeId} -> ${benefitPlan.name}`);
      return enrollment;
    } catch (error) {
      throw new BadRequestException(`Failed to enroll employee: ${error.message}`);
    }
  }

  async waiveBenefit(waiveData: {
    employeeId: string;
    benefitPlanId: string;
    enrollmentPeriodId: string;
    reason: string;
    otherCoverageSource: string;
    waiverCredit?: number;
    waivedBy: string;
  }): Promise<BenefitEnrollment> {
    try {
      const benefitPlan = await this.getBenefitPlan(waiveData.benefitPlanId);
      const enrollmentPeriod = await this.getEnrollmentPeriod(waiveData.enrollmentPeriodId);

      const waiver: BenefitEnrollment = {
        id: this.generateId('waiver'),
        employeeId: waiveData.employeeId,
        benefitPlan,
        coverageLevel: CoverageLevel.EMPLOYEE_ONLY,
        enrollmentPeriod,
        status: EnrollmentStatus.WAIVED,
        effectiveDate: enrollmentPeriod.effectiveDate,
        dependents: [],
        beneficiaries: [],
        elections: [],
        waiverInfo: {
          reason: waiveData.reason,
          otherCoverageSource: waiveData.otherCoverageSource,
          waiverDate: new Date(),
          acknowledgment: true,
          waiverCredit: waiveData.waiverCredit
        },
        costBreakdown: {
          totalCost: 0,
          employeeCost: 0,
          employerCost: 0,
          payrollDeduction: 0,
          payrollFrequency: 'bi_weekly',
          annualCost: 0,
          dependentCosts: []
        },
        documents: [],
        changeHistory: [{
          id: this.generateId('change'),
          changeType: 'waiver',
          changeReason: waiveData.reason,
          changeDate: new Date(),
          effectiveDate: enrollmentPeriod.effectiveDate,
          previousValues: {},
          newValues: { status: EnrollmentStatus.WAIVED },
          changedBy: waiveData.waivedBy
        }],
        createdAt: new Date(),
        updatedAt: new Date(),
        enrolledBy: waiveData.waivedBy
      };

      await this.saveBenefitEnrollment(waiver);
      
      this.logger.log(`Benefit waived: ${waiveData.employeeId} -> ${benefitPlan.name}`);
      return waiver;
    } catch (error) {
      throw new BadRequestException(`Failed to waive benefit: ${error.message}`);
    }
  }

  async processQualifyingEvent(eventData: {
    employeeId: string;
    eventType: QualifyingEventType;
    eventDate: Date;
    description: string;
    supportingDocuments: string[];
    processedBy: string;
  }): Promise<EnrollmentPeriod> {
    try {
      const enrollmentDeadline = new Date(eventData.eventDate);
      enrollmentDeadline.setDate(enrollmentDeadline.getDate() + 30); // 30-day deadline

      const qualifyingEvent: QualifyingEvent = {
        type: eventData.eventType,
        eventDate: eventData.eventDate,
        description: eventData.description,
        documentationRequired: this.getRequiredDocuments(eventData.eventType),
        enrollmentDeadline,
        supportingDocuments: eventData.supportingDocuments
      };

      const enrollmentPeriod: EnrollmentPeriod = {
        id: this.generateId('period'),
        name: `Qualifying Event - ${eventData.eventType}`,
        type: EnrollmentPeriodType.QUALIFYING_EVENT,
        startDate: eventData.eventDate,
        endDate: enrollmentDeadline,
        effectiveDate: this.calculateEffectiveDate(eventData.eventType, eventData.eventDate),
        description: eventData.description,
        qualifyingEvent,
        isActive: true
      };

      await this.saveEnrollmentPeriod(enrollmentPeriod);
      
      this.logger.log(`Qualifying event processed: ${eventData.employeeId} - ${eventData.eventType}`);
      return enrollmentPeriod;
    } catch (error) {
      throw new BadRequestException(`Failed to process qualifying event: ${error.message}`);
    }
  }

  async createOpenEnrollment(openEnrollmentData: {
    year: number;
    name: string;
    startDate: Date;
    endDate: Date;
    effectiveDate: Date;
    description: string;
    eligiblePlans: string[];
    createdBy: string;
  }): Promise<OpenEnrollmentPeriod> {
    try {
      const openEnrollment: OpenEnrollmentPeriod = {
        id: this.generateId('open_enrollment'),
        year: openEnrollmentData.year,
        name: openEnrollmentData.name,
        startDate: openEnrollmentData.startDate,
        endDate: openEnrollmentData.endDate,
        effectiveDate: openEnrollmentData.effectiveDate,
        description: openEnrollmentData.description,
        eligiblePlans: openEnrollmentData.eligiblePlans,
        communicationSchedule: [],
        defaultElections: [],
        isActive: true,
        statistics: {
          totalEligible: 0,
          totalEnrolled: 0,
          enrollmentRate: 0,
          planSelections: {},
          waiverRate: 0,
          completedOnTime: 0,
          lateEnrollments: 0
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveOpenEnrollmentPeriod(openEnrollment);
      
      this.logger.log(`Open enrollment period created: ${openEnrollment.id} for year ${openEnrollmentData.year}`);
      return openEnrollment;
    } catch (error) {
      throw new BadRequestException(`Failed to create open enrollment: ${error.message}`);
    }
  }

  async generateBenefitStatement(employeeId: string, year: number): Promise<BenefitStatement> {
    try {
      const employee = await this.getEmployee(employeeId);
      const enrollments = await this.getEmployeeBenefitEnrollments(employeeId, year);
      
      let totalEmployeeValue = 0;
      let totalEmployerValue = 0;
      const valueBreakdown: ValueBreakdown[] = [];

      for (const enrollment of enrollments) {
        const employeeValue = enrollment.costBreakdown.employeeCost * 12; // Annualize
        const employerValue = enrollment.costBreakdown.employerCost * 12;
        
        totalEmployeeValue += employeeValue;
        totalEmployerValue += employerValue;
        
        valueBreakdown.push({
          planType: enrollment.benefitPlan.type,
          planName: enrollment.benefitPlan.name,
          employeeValue,
          employerValue,
          totalValue: employeeValue + employerValue
        });
      }

      const statement: BenefitStatement = {
        id: this.generateId('statement'),
        employeeId,
        statementDate: new Date(),
        periodStart: new Date(year, 0, 1),
        periodEnd: new Date(year, 11, 31),
        enrollments,
        totalEmployeeValue,
        totalEmployerValue,
        totalValue: totalEmployeeValue + totalEmployerValue,
        valueBreakdown,
        generatedAt: new Date(),
        filePath: `statements/${employeeId}_${year}.pdf`
      };

      await this.saveBenefitStatement(statement);
      
      this.logger.log(`Benefit statement generated: ${employeeId} for year ${year}`);
      return statement;
    } catch (error) {
      throw new BadRequestException(`Failed to generate benefit statement: ${error.message}`);
    }
  }

  // Private helper methods
  private async validateEligibility(employee: any, benefitPlan: BenefitPlan): Promise<void> {
    for (const rule of benefitPlan.eligibilityRules) {
      const criteria = rule.criteria;
      
      if (criteria.employmentStatus && !criteria.employmentStatus.includes(employee.employmentInfo.status)) {
        throw new BadRequestException(`Employee not eligible: employment status ${employee.employmentInfo.status}`);
      }
      
      if (criteria.employmentType && !criteria.employmentType.includes(employee.employmentInfo.type)) {
        throw new BadRequestException(`Employee not eligible: employment type ${employee.employmentInfo.type}`);
      }
      
      if (criteria.hoursPerWeek && employee.employmentInfo.workSchedule.standardHours < criteria.hoursPerWeek) {
        throw new BadRequestException(`Employee not eligible: insufficient hours per week`);
      }
    }
  }

  private async calculateEnrollmentCosts(
    benefitPlan: BenefitPlan, 
    coverageLevel: CoverageLevel, 
    dependentCount: number
  ): Promise<EnrollmentCostBreakdown> {
    const coverageOption = benefitPlan.coverageLevels.find(level => level.level === coverageLevel);
    if (!coverageOption) {
      throw new BadRequestException(`Coverage level ${coverageLevel} not available for plan ${benefitPlan.name}`);
    }

    const employeeCost = coverageOption.employeeCost;
    const employerCost = coverageOption.employerCost;
    const totalCost = coverageOption.totalCost;

    return {
      totalCost,
      employeeCost,
      employerCost,
      payrollDeduction: employeeCost,
      payrollFrequency: coverageOption.payrollDeductionFrequency,
      annualCost: employeeCost * this.getPayPeriodsPerYear(coverageOption.payrollDeductionFrequency),
      dependentCosts: []
    };
  }

  private getRequiredDocuments(eventType: QualifyingEventType): string[] {
    switch (eventType) {
      case QualifyingEventType.MARRIAGE:
        return ['marriage_certificate'];
      case QualifyingEventType.DIVORCE:
        return ['divorce_decree'];
      case QualifyingEventType.BIRTH_ADOPTION:
        return ['birth_certificate', 'adoption_papers'];
      case QualifyingEventType.DEATH:
        return ['death_certificate'];
      case QualifyingEventType.LOSS_OTHER_COVERAGE:
        return ['termination_notice', 'cobra_notice'];
      default:
        return [];
    }
  }

  private calculateEffectiveDate(eventType: QualifyingEventType, eventDate: Date): Date {
    switch (eventType) {
      case QualifyingEventType.BIRTH_ADOPTION:
      case QualifyingEventType.MARRIAGE:
        return eventDate; // Immediate coverage
      case QualifyingEventType.DIVORCE:
      case QualifyingEventType.DEATH:
        return eventDate; // Immediate termination
      default:
        const firstOfMonth = new Date(eventDate.getFullYear(), eventDate.getMonth() + 1, 1);
        return firstOfMonth;
    }
  }

  private getPayPeriodsPerYear(frequency: string): number {
    switch (frequency) {
      case 'weekly': return 52;
      case 'bi_weekly': return 26;
      case 'semi_monthly': return 24;
      case 'monthly': return 12;
      default: return 26;
    }
  }

  // Mock data access methods
  private async getBenefitProvider(providerId: string): Promise<BenefitProvider> {
    return {
      id: providerId,
      name: 'Sample Provider',
      contactInfo: {
        primaryContact: {
          name: 'John Smith',
          title: 'Account Manager',
          email: 'john@provider.com',
          phone: '555-1234',
          address: {
            street1: '123 Provider St',
            city: 'Provider City',
            state: 'ST',
            zipCode: '12345',
            country: 'US'
          }
        },
        accountManager: {
          name: 'Jane Doe',
          title: 'Account Manager',
          email: 'jane@provider.com',
          phone: '555-5678',
          address: {
            street1: '123 Provider St',
            city: 'Provider City',
            state: 'ST',
            zipCode: '12345',
            country: 'US'
          }
        },
        customerService: {
          phone: '1-800-PROVIDER',
          email: 'support@provider.com',
          website: 'www.provider.com',
          hoursOfOperation: 'M-F 8AM-5PM'
        },
        claimsContact: {
          name: 'Claims Dept',
          title: 'Claims Manager',
          email: 'claims@provider.com',
          phone: '555-CLAIMS',
          address: {
            street1: '123 Provider St',
            city: 'Provider City',
            state: 'ST',
            zipCode: '12345',
            country: 'US'
          }
        }
      },
      serviceAreas: ['US'],
      paymentTerms: {
        invoiceFrequency: 'monthly',
        paymentTerms: 'Net 30',
        latePaymentPenalty: 1.5
      },
      contractInfo: {
        contractNumber: 'CONTRACT-001',
        effectiveDate: new Date(),
        renewalDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        autoRenewal: true,
        terminationClause: '90 days notice',
        performanceMetrics: []
      }
    };
  }

  private async getBenefitPlan(planId: string): Promise<BenefitPlan> {
    // Mock implementation
    throw new NotFoundException('Benefit plan not found');
  }

  private async getEnrollmentPeriod(periodId: string): Promise<EnrollmentPeriod> {
    // Mock implementation
    throw new NotFoundException('Enrollment period not found');
  }

  private async getEmployee(employeeId: string): Promise<any> {
    // Mock implementation
    return {
      id: employeeId,
      employmentInfo: {
        status: 'active',
        type: 'full_time',
        workSchedule: { standardHours: 40 }
      }
    };
  }

  private async getEmployeeBenefitEnrollments(employeeId: string, year: number): Promise<BenefitEnrollment[]> {
    return [];
  }

  private async saveBenefitPlan(plan: BenefitPlan): Promise<void> {
    this.logger.debug(`Saved benefit plan: ${plan.id}`);
  }

  private async saveBenefitEnrollment(enrollment: BenefitEnrollment): Promise<void> {
    this.logger.debug(`Saved benefit enrollment: ${enrollment.id}`);
  }

  private async saveEnrollmentPeriod(period: EnrollmentPeriod): Promise<void> {
    this.logger.debug(`Saved enrollment period: ${period.id}`);
  }

  private async saveOpenEnrollmentPeriod(period: OpenEnrollmentPeriod): Promise<void> {
    this.logger.debug(`Saved open enrollment period: ${period.id}`);
  }

  private async saveBenefitStatement(statement: BenefitStatement): Promise<void> {
    this.logger.debug(`Saved benefit statement: ${statement.id}`);
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}