import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';

// Enums
export enum PayrollStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum PayPeriodType {
  WEEKLY = 'weekly',
  BI_WEEKLY = 'bi_weekly',
  SEMI_MONTHLY = 'semi_monthly',
  MONTHLY = 'monthly'
}

export enum DeductionType {
  FEDERAL_TAX = 'federal_tax',
  STATE_TAX = 'state_tax',
  LOCAL_TAX = 'local_tax',
  SOCIAL_SECURITY = 'social_security',
  MEDICARE = 'medicare',
  UNEMPLOYMENT = 'unemployment',
  HEALTH_INSURANCE = 'health_insurance',
  DENTAL_INSURANCE = 'dental_insurance',
  VISION_INSURANCE = 'vision_insurance',
  LIFE_INSURANCE = 'life_insurance',
  RETIREMENT_401K = 'retirement_401k',
  RETIREMENT_ROTH = 'retirement_roth',
  UNION_DUES = 'union_dues',
  GARNISHMENT = 'garnishment',
  PARKING = 'parking',
  MEALS = 'meals',
  OTHER = 'other'
}

export enum EarningsType {
  REGULAR_SALARY = 'regular_salary',
  REGULAR_HOURLY = 'regular_hourly',
  OVERTIME = 'overtime',
  DOUBLE_TIME = 'double_time',
  HOLIDAY_PAY = 'holiday_pay',
  VACATION_PAY = 'vacation_pay',
  SICK_PAY = 'sick_pay',
  BONUS = 'bonus',
  COMMISSION = 'commission',
  ALLOWANCE = 'allowance',
  REIMBURSEMENT = 'reimbursement',
  BACK_PAY = 'back_pay',
  SEVERANCE = 'severance',
  OTHER = 'other'
}

export enum PaymentMethod {
  DIRECT_DEPOSIT = 'direct_deposit',
  CHECK = 'check',
  CASH = 'cash',
  PAYROLL_CARD = 'payroll_card'
}

// Interfaces
export interface PayrollRun {
  id: string;
  payPeriodStart: Date;
  payPeriodEnd: Date;
  payDate: Date;
  status: PayrollStatus;
  payPeriodType: PayPeriodType;
  totalEmployees: number;
  totalGrossPay: number;
  totalNetPay: number;
  totalTaxes: number;
  totalDeductions: number;
  totalEmployerCosts: number;
  paychecks: Paycheck[];
  approvedBy?: string;
  approvedAt?: Date;
  processedBy?: string;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
}

export interface Paycheck {
  id: string;
  employeeId: string;
  payrollRunId: string;
  payPeriodStart: Date;
  payPeriodEnd: Date;
  payDate: Date;
  grossPay: number;
  netPay: number;
  totalTaxes: number;
  totalDeductions: number;
  earnings: PayrollEarning[];
  deductions: PayrollDeduction[];
  taxes: PayrollTax[];
  directDeposits: DirectDepositAllocation[];
  paymentMethod: PaymentMethod;
  status: 'pending' | 'approved' | 'paid' | 'voided';
  voidReason?: string;
  checkNumber?: string;
  paystubGenerated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PayrollEarning {
  id: string;
  type: EarningsType;
  description: string;
  rate: number;
  hours?: number;
  amount: number;
  ytdAmount: number;
  isTaxable: boolean;
  isSubjectToOvertimeLaws: boolean;
}

export interface PayrollDeduction {
  id: string;
  type: DeductionType;
  description: string;
  amount: number;
  ytdAmount: number;
  isPreTax: boolean;
  isEmployeeContribution: boolean;
  isEmployerMatch?: boolean;
  maxAmount?: number;
  percentage?: number;
}

export interface PayrollTax {
  id: string;
  jurisdiction: string; // Federal, State, Local
  taxType: string; // Income, FICA, SUTA, etc.
  taxableWages: number;
  taxRate: number;
  taxAmount: number;
  ytdTaxableWages: number;
  ytdTaxAmount: number;
  maxTaxableWages?: number;
  isEmployeeContribution: boolean;
  isEmployerContribution: boolean;
}

export interface DirectDepositAllocation {
  accountId: string;
  accountType: 'checking' | 'savings';
  routingNumber: string;
  accountNumber: string;
  bankName: string;
  amount: number;
  percentage?: number;
  isRemainder: boolean;
}

export interface PayrollConfiguration {
  id: string;
  defaultPayPeriodType: PayPeriodType;
  standardWorkWeek: number;
  overtimeThreshold: number;
  doubleTimeThreshold?: number;
  payrollCalendar: PayrollCalendar[];
  taxConfiguration: TaxConfiguration;
  benefitsConfiguration: BenefitsConfiguration;
  companyInfo: CompanyPayrollInfo;
  directDepositSettings: DirectDepositSettings;
  checkSettings: CheckSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface PayrollCalendar {
  year: number;
  payPeriods: PayPeriod[];
}

export interface PayPeriod {
  id: string;
  periodNumber: number;
  startDate: Date;
  endDate: Date;
  payDate: Date;
  isProcessed: boolean;
}

export interface TaxConfiguration {
  federalTaxSettings: FederalTaxSettings;
  stateTaxSettings: StateTaxSettings[];
  localTaxSettings: LocalTaxSettings[];
  ficaSettings: FicaSettings;
  fuTASettings: FutaSettings;
  sutaSettings: SutaSettings[];
}

export interface FederalTaxSettings {
  taxYear: number;
  standardDeduction: number;
  taxBrackets: TaxBracket[];
  socialSecurityRate: number;
  medicareRate: number;
  additionalMedicareRate: number;
  additionalMedicareThreshold: number;
  socialSecurityWageBase: number;
}

export interface StateTaxSettings {
  state: string;
  taxYear: number;
  hasIncomeTax: boolean;
  standardDeduction?: number;
  taxBrackets?: TaxBracket[];
  flatRate?: number;
  disabilityInsuranceRate?: number;
  disabilityInsuranceWageBase?: number;
}

export interface LocalTaxSettings {
  jurisdiction: string;
  state: string;
  taxType: 'income' | 'occupational' | 'school_district';
  rate: number;
  flatAmount?: number;
  isResidentTax: boolean;
  isWorkLocationTax: boolean;
}

export interface TaxBracket {
  minIncome: number;
  maxIncome?: number;
  rate: number;
  baseTax: number;
}

export interface FicaSettings {
  socialSecurityRate: number;
  medicareRate: number;
  additionalMedicareRate: number;
  additionalMedicareThreshold: number;
  socialSecurityWageBase: number;
}

export interface FutaSettings {
  rate: number;
  wageBase: number;
  creditReduction?: number;
}

export interface SutaSettings {
  state: string;
  rate: number;
  wageBase: number;
  experienceRate?: number;
}

export interface BenefitsConfiguration {
  healthInsurancePlans: InsurancePlan[];
  dentalInsurancePlans: InsurancePlan[];
  visionInsurancePlans: InsurancePlan[];
  lifeInsurancePlans: InsurancePlan[];
  retirementPlans: RetirementPlan[];
}

export interface InsurancePlan {
  id: string;
  name: string;
  provider: string;
  employeeContribution: number;
  employerContribution: number;
  isPreTax: boolean;
  familyTiers: FamilyTier[];
}

export interface FamilyTier {
  tier: 'employee' | 'employee_spouse' | 'employee_children' | 'family';
  employeeCost: number;
  employerCost: number;
}

export interface RetirementPlan {
  id: string;
  name: string;
  type: '401k' | '403b' | '457' | 'pension';
  maxEmployeeContribution: number;
  maxEmployerMatch: number;
  employerMatchFormula: string;
  vestingSchedule: VestingSchedule[];
  isPreTax: boolean;
  allowsRothContributions: boolean;
}

export interface VestingSchedule {
  yearsOfService: number;
  vestedPercentage: number;
}

export interface CompanyPayrollInfo {
  companyName: string;
  employerIdentificationNumber: string;
  address: {
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zipCode: string;
  };
  phoneNumber: string;
  payrollContact: string;
  payrollContactEmail: string;
}

export interface DirectDepositSettings {
  prenoteRequired: boolean;
  prenoteDays: number;
  maxAccountsPerEmployee: number;
  allowPercentageDistribution: boolean;
  allowFixedAmountDistribution: boolean;
  bankFileFormat: 'ACH' | 'NACHA';
}

export interface CheckSettings {
  checkNumberSequence: number;
  routingNumber: string;
  accountNumber: string;
  signatureRequired: boolean;
  micrerRequired: boolean;
  logoPath?: string;
}

export interface PayrollReport {
  id: string;
  type: 'payroll_register' | 'payroll_summary' | 'tax_liability' | 'quarterly_report' | 'annual_report';
  payrollRunId?: string;
  period: {
    start: Date;
    end: Date;
  };
  generatedAt: Date;
  generatedBy: string;
  filePath: string;
  data: any;
}

export interface TaxDeposit {
  id: string;
  taxPeriod: {
    start: Date;
    end: Date;
  };
  jurisdiction: string;
  taxType: string;
  amount: number;
  dueDate: Date;
  depositDate?: Date;
  confirmationNumber?: string;
  status: 'pending' | 'deposited' | 'late' | 'failed';
  penalties?: number;
  interest?: number;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class AutomatedPayrollService {
  private readonly logger = new Logger(AutomatedPayrollService.name);

  // Payroll Run Management
  async createPayrollRun(data: {
    payPeriodStart: Date;
    payPeriodEnd: Date;
    payDate: Date;
    payPeriodType: PayPeriodType;
    employeeIds?: string[];
    createdBy: string;
  }): Promise<PayrollRun> {
    try {
      const payrollRun: PayrollRun = {
        id: this.generateId('payroll'),
        payPeriodStart: data.payPeriodStart,
        payPeriodEnd: data.payPeriodEnd,
        payDate: data.payDate,
        status: PayrollStatus.DRAFT,
        payPeriodType: data.payPeriodType,
        totalEmployees: 0,
        totalGrossPay: 0,
        totalNetPay: 0,
        totalTaxes: 0,
        totalDeductions: 0,
        totalEmployerCosts: 0,
        paychecks: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Generate paychecks for eligible employees
      const employees = await this.getEligibleEmployees(data.employeeIds);
      const paychecks = await this.generatePaychecks(payrollRun, employees);
      
      payrollRun.paychecks = paychecks;
      payrollRun.totalEmployees = paychecks.length;
      
      // Calculate totals
      this.calculatePayrollTotals(payrollRun);

      await this.savePayrollRun(payrollRun);
      
      this.logger.log(`Payroll run created: ${payrollRun.id} for period ${data.payPeriodStart.toISOString()} - ${data.payPeriodEnd.toISOString()}`);
      return payrollRun;
    } catch (error) {
      throw new BadRequestException(`Failed to create payroll run: ${error.message}`);
    }
  }

  async calculatePaycheck(employeeId: string, payPeriodStart: Date, payPeriodEnd: Date): Promise<Paycheck> {
    try {
      const employee = await this.getEmployee(employeeId);
      const timeData = await this.getTimeData(employeeId, payPeriodStart, payPeriodEnd);
      const ytdData = await this.getYTDData(employeeId, payPeriodStart.getFullYear());
      
      const earnings = await this.calculateEarnings(employee, timeData);
      const deductions = await this.calculateDeductions(employee, earnings, ytdData);
      const taxes = await this.calculateTaxes(employee, earnings, deductions, ytdData);
      
      const grossPay = earnings.reduce((sum, earning) => sum + earning.amount, 0);
      const totalDeductions = deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
      const totalTaxes = taxes.reduce((sum, tax) => sum + (tax.isEmployeeContribution ? tax.taxAmount : 0), 0);
      const netPay = grossPay - totalDeductions - totalTaxes;

      const directDeposits = await this.calculateDirectDeposits(employee, netPay);

      const paycheck: Paycheck = {
        id: this.generateId('paycheck'),
        employeeId,
        payrollRunId: '',
        payPeriodStart,
        payPeriodEnd,
        payDate: new Date(),
        grossPay,
        netPay,
        totalTaxes,
        totalDeductions,
        earnings,
        deductions,
        taxes,
        directDeposits,
        paymentMethod: employee.paymentMethod || PaymentMethod.DIRECT_DEPOSIT,
        status: 'pending',
        paystubGenerated: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return paycheck;
    } catch (error) {
      throw new BadRequestException(`Failed to calculate paycheck for employee ${employeeId}: ${error.message}`);
    }
  }

  async approvePayrollRun(payrollRunId: string, approvedBy: string): Promise<PayrollRun> {
    try {
      const payrollRun = await this.getPayrollRun(payrollRunId);
      
      if (payrollRun.status !== PayrollStatus.PENDING_APPROVAL) {
        throw new BadRequestException('Payroll run is not in pending approval status');
      }

      payrollRun.status = PayrollStatus.APPROVED;
      payrollRun.approvedBy = approvedBy;
      payrollRun.approvedAt = new Date();
      payrollRun.updatedAt = new Date();

      await this.savePayrollRun(payrollRun);
      
      this.logger.log(`Payroll run approved: ${payrollRunId} by ${approvedBy}`);
      return payrollRun;
    } catch (error) {
      throw new BadRequestException(`Failed to approve payroll run: ${error.message}`);
    }
  }

  async processPayrollRun(payrollRunId: string, processedBy: string): Promise<PayrollRun> {
    try {
      const payrollRun = await this.getPayrollRun(payrollRunId);
      
      if (payrollRun.status !== PayrollStatus.APPROVED) {
        throw new BadRequestException('Payroll run must be approved before processing');
      }

      payrollRun.status = PayrollStatus.PROCESSING;
      payrollRun.processedBy = processedBy;
      payrollRun.processedAt = new Date();
      payrollRun.updatedAt = new Date();

      await this.savePayrollRun(payrollRun);

      // Process direct deposits
      await this.processDirectDeposits(payrollRun);
      
      // Generate paystubs
      await this.generatePaystubs(payrollRun);
      
      // Create tax deposits
      await this.createTaxDeposits(payrollRun);

      payrollRun.status = PayrollStatus.COMPLETED;
      payrollRun.updatedAt = new Date();
      await this.savePayrollRun(payrollRun);
      
      this.logger.log(`Payroll run processed: ${payrollRunId}`);
      return payrollRun;
    } catch (error) {
      this.logger.error(`Failed to process payroll run ${payrollRunId}: ${error.message}`);
      
      // Update status to failed
      const payrollRun = await this.getPayrollRun(payrollRunId);
      payrollRun.status = PayrollStatus.FAILED;
      payrollRun.updatedAt = new Date();
      await this.savePayrollRun(payrollRun);
      
      throw new BadRequestException(`Failed to process payroll run: ${error.message}`);
    }
  }

  // Tax Calculations
  async calculateFederalIncomeTax(grossPay: number, payPeriods: number, filingStatus: string, allowances: number): Promise<number> {
    try {
      const annualGross = grossPay * payPeriods;
      const taxConfig = await this.getTaxConfiguration();
      
      // Simplified federal tax calculation
      const standardDeduction = taxConfig.federalTaxSettings.standardDeduction;
      const taxableIncome = Math.max(0, annualGross - standardDeduction - (allowances * 4300));
      
      let federalTax = 0;
      for (const bracket of taxConfig.federalTaxSettings.taxBrackets) {
        if (taxableIncome > bracket.minIncome) {
          const taxableAtBracket = Math.min(
            taxableIncome - bracket.minIncome,
            (bracket.maxIncome || Infinity) - bracket.minIncome
          );
          federalTax += bracket.baseTax + (taxableAtBracket * bracket.rate);
        }
      }

      return Math.round((federalTax / payPeriods) * 100) / 100;
    } catch (error) {
      throw new BadRequestException(`Failed to calculate federal income tax: ${error.message}`);
    }
  }

  async calculateStateTax(grossPay: number, payPeriods: number, state: string, filingStatus: string): Promise<number> {
    try {
      const taxConfig = await this.getTaxConfiguration();
      const stateConfig = taxConfig.stateTaxSettings.find(s => s.state === state);
      
      if (!stateConfig || !stateConfig.hasIncomeTax) {
        return 0;
      }

      const annualGross = grossPay * payPeriods;
      
      if (stateConfig.flatRate) {
        return Math.round((annualGross * stateConfig.flatRate / payPeriods) * 100) / 100;
      }

      // Progressive tax calculation
      let stateTax = 0;
      if (stateConfig.taxBrackets) {
        const taxableIncome = Math.max(0, annualGross - (stateConfig.standardDeduction || 0));
        
        for (const bracket of stateConfig.taxBrackets) {
          if (taxableIncome > bracket.minIncome) {
            const taxableAtBracket = Math.min(
              taxableIncome - bracket.minIncome,
              (bracket.maxIncome || Infinity) - bracket.minIncome
            );
            stateTax += bracket.baseTax + (taxableAtBracket * bracket.rate);
          }
        }
      }

      return Math.round((stateTax / payPeriods) * 100) / 100;
    } catch (error) {
      throw new BadRequestException(`Failed to calculate state tax: ${error.message}`);
    }
  }

  async calculateFICATaxes(grossPay: number, ytdGross: number): Promise<{ socialSecurity: number; medicare: number; additionalMedicare: number }> {
    try {
      const taxConfig = await this.getTaxConfiguration();
      const fica = taxConfig.ficaSettings;
      
      // Social Security tax
      const currentYearGross = ytdGross + grossPay;
      const socialSecurityWages = Math.min(currentYearGross, fica.socialSecurityWageBase) - Math.min(ytdGross, fica.socialSecurityWageBase);
      const socialSecurity = Math.round(socialSecurityWages * fica.socialSecurityRate * 100) / 100;
      
      // Medicare tax
      const medicare = Math.round(grossPay * fica.medicareRate * 100) / 100;
      
      // Additional Medicare tax
      let additionalMedicare = 0;
      if (currentYearGross > fica.additionalMedicareThreshold) {
        const additionalMedicareWages = currentYearGross - Math.max(ytdGross, fica.additionalMedicareThreshold);
        additionalMedicare = Math.round(additionalMedicareWages * fica.additionalMedicareRate * 100) / 100;
      }

      return { socialSecurity, medicare, additionalMedicare };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate FICA taxes: ${error.message}`);
    }
  }

  // Overtime Calculations
  async calculateOvertimeHours(employeeId: string, regularHours: number, totalHours: number): Promise<{ overtimeHours: number; doubleTimeHours: number }> {
    try {
      const config = await this.getPayrollConfiguration();
      const overtime = Math.max(0, totalHours - config.overtimeThreshold);
      
      let overtimeHours = overtime;
      let doubleTimeHours = 0;
      
      if (config.doubleTimeThreshold && totalHours > config.doubleTimeThreshold) {
        doubleTimeHours = totalHours - config.doubleTimeThreshold;
        overtimeHours = config.doubleTimeThreshold - config.overtimeThreshold;
      }

      return { overtimeHours, doubleTimeHours };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate overtime hours: ${error.message}`);
    }
  }

  // Direct Deposit Processing
  async processDirectDeposits(payrollRun: PayrollRun): Promise<void> {
    try {
      const directDepositFile = await this.generateDirectDepositFile(payrollRun);
      
      // In a real implementation, this would integrate with banking systems
      this.logger.log(`Direct deposit file generated for payroll run: ${payrollRun.id}`);
      
      // Update paycheck statuses
      for (const paycheck of payrollRun.paychecks) {
        if (paycheck.paymentMethod === PaymentMethod.DIRECT_DEPOSIT) {
          paycheck.status = 'paid';
        }
      }
    } catch (error) {
      throw new BadRequestException(`Failed to process direct deposits: ${error.message}`);
    }
  }

  // Report Generation
  async generatePayrollReport(type: PayrollReport['type'], payrollRunId?: string, period?: { start: Date; end: Date }): Promise<PayrollReport> {
    try {
      let data: any;
      
      switch (type) {
        case 'payroll_register':
          data = await this.generatePayrollRegister(payrollRunId);
          break;
        case 'payroll_summary':
          data = await this.generatePayrollSummary(payrollRunId);
          break;
        case 'tax_liability':
          data = await this.generateTaxLiabilityReport(period);
          break;
        case 'quarterly_report':
          data = await this.generateQuarterlyReport(period);
          break;
        case 'annual_report':
          data = await this.generateAnnualReport(period);
          break;
        default:
          throw new BadRequestException(`Unsupported report type: ${type}`);
      }

      const report: PayrollReport = {
        id: this.generateId('report'),
        type,
        payrollRunId,
        period: period || { start: new Date(), end: new Date() },
        generatedAt: new Date(),
        generatedBy: 'system',
        filePath: `reports/${type}_${Date.now()}.pdf`,
        data
      };

      await this.savePayrollReport(report);
      
      this.logger.log(`Payroll report generated: ${report.id} (${type})`);
      return report;
    } catch (error) {
      throw new BadRequestException(`Failed to generate payroll report: ${error.message}`);
    }
  }

  // Private helper methods
  private async getEligibleEmployees(employeeIds?: string[]): Promise<any[]> {
    // Mock implementation - get active employees
    return [];
  }

  private async generatePaychecks(payrollRun: PayrollRun, employees: any[]): Promise<Paycheck[]> {
    const paychecks: Paycheck[] = [];
    
    for (const employee of employees) {
      const paycheck = await this.calculatePaycheck(
        employee.id,
        payrollRun.payPeriodStart,
        payrollRun.payPeriodEnd
      );
      paycheck.payrollRunId = payrollRun.id;
      paycheck.payDate = payrollRun.payDate;
      paychecks.push(paycheck);
    }
    
    return paychecks;
  }

  private calculatePayrollTotals(payrollRun: PayrollRun): void {
    payrollRun.totalGrossPay = payrollRun.paychecks.reduce((sum, pc) => sum + pc.grossPay, 0);
    payrollRun.totalNetPay = payrollRun.paychecks.reduce((sum, pc) => sum + pc.netPay, 0);
    payrollRun.totalTaxes = payrollRun.paychecks.reduce((sum, pc) => sum + pc.totalTaxes, 0);
    payrollRun.totalDeductions = payrollRun.paychecks.reduce((sum, pc) => sum + pc.totalDeductions, 0);
  }

  private async calculateEarnings(employee: any, timeData: any): Promise<PayrollEarning[]> {
    const earnings: PayrollEarning[] = [];
    
    // Regular salary/hourly calculation
    if (employee.salaryInfo.salaryType === 'salary') {
      earnings.push({
        id: this.generateId('earning'),
        type: EarningsType.REGULAR_SALARY,
        description: 'Regular Salary',
        rate: employee.salaryInfo.currentSalary,
        amount: employee.salaryInfo.currentSalary / this.getPayPeriodsPerYear(employee.salaryInfo.payFrequency),
        ytdAmount: 0,
        isTaxable: true,
        isSubjectToOvertimeLaws: false
      });
    }
    
    return earnings;
  }

  private async calculateDeductions(employee: any, earnings: PayrollEarning[], ytdData: any): Promise<PayrollDeduction[]> {
    const deductions: PayrollDeduction[] = [];
    
    // Add benefit deductions
    for (const benefit of employee.benefits || []) {
      if (benefit.status === 'active' && benefit.employeeContribution > 0) {
        deductions.push({
          id: this.generateId('deduction'),
          type: this.mapBenefitTypeToDeduction(benefit.benefitPlan.type),
          description: benefit.benefitPlan.name,
          amount: benefit.employeeContribution,
          ytdAmount: 0,
          isPreTax: benefit.benefitPlan.type === 'health' || benefit.benefitPlan.type === 'dental',
          isEmployeeContribution: true
        });
      }
    }
    
    return deductions;
  }

  private async calculateTaxes(employee: any, earnings: PayrollEarning[], deductions: PayrollDeduction[], ytdData: any): Promise<PayrollTax[]> {
    const taxes: PayrollTax[] = [];
    const grossPay = earnings.reduce((sum, e) => sum + e.amount, 0);
    
    // Federal income tax
    const federalTax = await this.calculateFederalIncomeTax(
      grossPay,
      this.getPayPeriodsPerYear(employee.salaryInfo.payFrequency),
      employee.payrollInfo.taxWithholdings.federalStatus,
      employee.payrollInfo.taxWithholdings.federalAllowances
    );
    
    taxes.push({
      id: this.generateId('tax'),
      jurisdiction: 'Federal',
      taxType: 'Income Tax',
      taxableWages: grossPay,
      taxRate: 0,
      taxAmount: federalTax,
      ytdTaxableWages: 0,
      ytdTaxAmount: 0,
      isEmployeeContribution: true,
      isEmployerContribution: false
    });
    
    return taxes;
  }

  private async calculateDirectDeposits(employee: any, netPay: number): Promise<DirectDepositAllocation[]> {
    const allocations: DirectDepositAllocation[] = [];
    
    for (const dd of employee.payrollInfo.directDeposit || []) {
      if (dd.isActive) {
        let amount = 0;
        if (dd.fixedAmount) {
          amount = Math.min(dd.fixedAmount, netPay);
        } else if (dd.percentage) {
          amount = netPay * (dd.percentage / 100);
        }
        
        allocations.push({
          accountId: dd.id,
          accountType: dd.accountType,
          routingNumber: dd.routingNumber,
          accountNumber: dd.accountNumber,
          bankName: dd.bankName,
          amount,
          percentage: dd.percentage,
          isRemainder: false
        });
      }
    }
    
    return allocations;
  }

  private mapBenefitTypeToDeduction(benefitType: string): DeductionType {
    switch (benefitType) {
      case 'health': return DeductionType.HEALTH_INSURANCE;
      case 'dental': return DeductionType.DENTAL_INSURANCE;
      case 'vision': return DeductionType.VISION_INSURANCE;
      case 'life': return DeductionType.LIFE_INSURANCE;
      case 'retirement': return DeductionType.RETIREMENT_401K;
      default: return DeductionType.OTHER;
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

  private async getEmployee(employeeId: string): Promise<any> {
    // Mock employee data
    return {
      id: employeeId,
      salaryInfo: { currentSalary: 75000, salaryType: 'salary', payFrequency: 'bi_weekly' },
      payrollInfo: {
        taxWithholdings: { federalStatus: 'married', federalAllowances: 2 },
        directDeposit: []
      },
      benefits: []
    };
  }

  private async getTimeData(employeeId: string, start: Date, end: Date): Promise<any> {
    return { regularHours: 80, overtimeHours: 0 };
  }

  private async getYTDData(employeeId: string, year: number): Promise<any> {
    return { grossPay: 0, taxes: 0, deductions: 0 };
  }

  public async getPayrollRun(payrollRunId: string): Promise<PayrollRun> {
    // Mock implementation
    throw new NotFoundException('Payroll run not found');
  }

  private async getTaxConfiguration(): Promise<TaxConfiguration> {
    // Mock tax configuration
    return {
      federalTaxSettings: {
        taxYear: 2024,
        standardDeduction: 13850,
        taxBrackets: [
          { minIncome: 0, maxIncome: 10275, rate: 0.10, baseTax: 0 },
          { minIncome: 10275, maxIncome: 41775, rate: 0.12, baseTax: 1027.50 }
        ],
        socialSecurityRate: 0.062,
        medicareRate: 0.0145,
        additionalMedicareRate: 0.009,
        additionalMedicareThreshold: 200000,
        socialSecurityWageBase: 160200
      },
      stateTaxSettings: [],
      localTaxSettings: [],
      ficaSettings: {
        socialSecurityRate: 0.062,
        medicareRate: 0.0145,
        additionalMedicareRate: 0.009,
        additionalMedicareThreshold: 200000,
        socialSecurityWageBase: 160200
      },
      fuTASettings: { rate: 0.006, wageBase: 7000 },
      sutaSettings: []
    };
  }

  private async getPayrollConfiguration(): Promise<PayrollConfiguration> {
    // Mock configuration
    return {
      id: 'config1',
      defaultPayPeriodType: PayPeriodType.BI_WEEKLY,
      standardWorkWeek: 40,
      overtimeThreshold: 40,
      doubleTimeThreshold: 60,
      payrollCalendar: [],
      taxConfiguration: await this.getTaxConfiguration(),
      benefitsConfiguration: { healthInsurancePlans: [], dentalInsurancePlans: [], visionInsurancePlans: [], lifeInsurancePlans: [], retirementPlans: [] },
      companyInfo: {
        companyName: 'University',
        employerIdentificationNumber: '12-3456789',
        address: { street1: '123 Main St', city: 'City', state: 'ST', zipCode: '12345' },
        phoneNumber: '555-1234',
        payrollContact: 'HR Department',
        payrollContactEmail: 'hr@university.edu'
      },
      directDepositSettings: {
        prenoteRequired: true,
        prenoteDays: 3,
        maxAccountsPerEmployee: 3,
        allowPercentageDistribution: true,
        allowFixedAmountDistribution: true,
        bankFileFormat: 'ACH'
      },
      checkSettings: {
        checkNumberSequence: 1000,
        routingNumber: '123456789',
        accountNumber: '987654321',
        signatureRequired: true,
        micrerRequired: true
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async generateDirectDepositFile(payrollRun: PayrollRun): Promise<string> {
    // Generate ACH file for direct deposits
    return 'ach_file_content';
  }

  private async generatePaystubs(payrollRun: PayrollRun): Promise<void> {
    // Generate PDF paystubs for each paycheck
    for (const paycheck of payrollRun.paychecks) {
      paycheck.paystubGenerated = true;
    }
  }

  private async createTaxDeposits(payrollRun: PayrollRun): Promise<void> {
    // Create tax deposit records
  }

  private async generatePayrollRegister(payrollRunId: string): Promise<any> {
    return { type: 'payroll_register', data: {} };
  }

  private async generatePayrollSummary(payrollRunId: string): Promise<any> {
    return { type: 'payroll_summary', data: {} };
  }

  private async generateTaxLiabilityReport(period: any): Promise<any> {
    return { type: 'tax_liability', data: {} };
  }

  private async generateQuarterlyReport(period: any): Promise<any> {
    return { type: 'quarterly_report', data: {} };
  }

  private async generateAnnualReport(period: any): Promise<any> {
    return { type: 'annual_report', data: {} };
  }

  private async savePayrollRun(payrollRun: PayrollRun): Promise<void> {
    this.logger.debug(`Saved payroll run: ${payrollRun.id}`);
  }

  private async savePayrollReport(report: PayrollReport): Promise<void> {
    this.logger.debug(`Saved payroll report: ${report.id}`);
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}