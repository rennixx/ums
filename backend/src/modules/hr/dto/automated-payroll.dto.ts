import { IsString, IsDateString, IsNumber, IsEnum, IsOptional, IsBoolean, IsArray, ValidateNested, Min, Max, IsUUID } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayrollStatus, PayPeriodType, PaymentMethod, EarningsType, DeductionType } from '../services/automated-payroll.service';

export class CreatePayrollRunDto {
  @ApiProperty({ description: 'Pay period start date' })
  @IsDateString()
  payPeriodStart: string;

  @ApiProperty({ description: 'Pay period end date' })
  @IsDateString()
  payPeriodEnd: string;

  @ApiProperty({ description: 'Pay date' })
  @IsDateString()
  payDate: string;

  @ApiProperty({ description: 'Pay period type', enum: PayPeriodType })
  @IsEnum(PayPeriodType)
  payPeriodType: PayPeriodType;

  @ApiPropertyOptional({ description: 'Specific employee IDs to include (if not provided, all eligible employees)' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employeeIds?: string[];
}

export class PayrollEarningDto {
  @ApiProperty({ description: 'Earning type', enum: EarningsType })
  @IsEnum(EarningsType)
  type: EarningsType;

  @ApiProperty({ description: 'Earning description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Hourly rate or salary amount', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  rate: number;

  @ApiPropertyOptional({ description: 'Hours worked (for hourly employees)', minimum: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  hours?: number;

  @ApiProperty({ description: 'Total earning amount', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @ApiProperty({ description: 'Is earning taxable' })
  @IsBoolean()
  isTaxable: boolean;

  @ApiProperty({ description: 'Is subject to overtime laws' })
  @IsBoolean()
  isSubjectToOvertimeLaws: boolean;
}

export class PayrollDeductionDto {
  @ApiProperty({ description: 'Deduction type', enum: DeductionType })
  @IsEnum(DeductionType)
  type: DeductionType;

  @ApiProperty({ description: 'Deduction description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Deduction amount', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @ApiProperty({ description: 'Is pre-tax deduction' })
  @IsBoolean()
  isPreTax: boolean;

  @ApiProperty({ description: 'Is employee contribution' })
  @IsBoolean()
  isEmployeeContribution: boolean;

  @ApiPropertyOptional({ description: 'Is employer match' })
  @IsOptional()
  @IsBoolean()
  isEmployerMatch?: boolean;

  @ApiPropertyOptional({ description: 'Maximum amount per pay period' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  maxAmount?: number;

  @ApiPropertyOptional({ description: 'Percentage of gross pay' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(0)
  @Max(100)
  percentage?: number;
}

export class PayrollTaxDto {
  @ApiProperty({ description: 'Tax jurisdiction (Federal, State, Local)' })
  @IsString()
  jurisdiction: string;

  @ApiProperty({ description: 'Tax type (Income, FICA, SUTA, etc.)' })
  @IsString()
  taxType: string;

  @ApiProperty({ description: 'Taxable wages for this tax', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  taxableWages: number;

  @ApiProperty({ description: 'Tax rate as decimal (e.g., 0.12 for 12%)', minimum: 0, maximum: 1 })
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0)
  @Max(1)
  taxRate: number;

  @ApiProperty({ description: 'Tax amount calculated', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  taxAmount: number;

  @ApiProperty({ description: 'Is employee contribution' })
  @IsBoolean()
  isEmployeeContribution: boolean;

  @ApiProperty({ description: 'Is employer contribution' })
  @IsBoolean()
  isEmployerContribution: boolean;
}

export class DirectDepositDto {
  @ApiProperty({ description: 'Bank account type', enum: ['checking', 'savings'] })
  @IsEnum(['checking', 'savings'])
  accountType: 'checking' | 'savings';

  @ApiProperty({ description: 'Bank routing number' })
  @IsString()
  routingNumber: string;

  @ApiProperty({ description: 'Bank account number' })
  @IsString()
  accountNumber: string;

  @ApiProperty({ description: 'Bank name' })
  @IsString()
  bankName: string;

  @ApiProperty({ description: 'Deposit amount', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ description: 'Percentage of net pay' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100)
  percentage?: number;

  @ApiProperty({ description: 'Is remainder account (gets all remaining funds)' })
  @IsBoolean()
  isRemainder: boolean;
}

export class CreatePaycheckDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  employeeId: string;

  @ApiProperty({ description: 'Pay period start date' })
  @IsDateString()
  payPeriodStart: string;

  @ApiProperty({ description: 'Pay period end date' })
  @IsDateString()
  payPeriodEnd: string;

  @ApiProperty({ description: 'Pay date' })
  @IsDateString()
  payDate: string;

  @ApiProperty({ description: 'Earnings for this pay period', type: [PayrollEarningDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PayrollEarningDto)
  earnings: PayrollEarningDto[];

  @ApiPropertyOptional({ description: 'Deductions for this pay period', type: [PayrollDeductionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PayrollDeductionDto)
  deductions?: PayrollDeductionDto[];

  @ApiProperty({ description: 'Payment method', enum: PaymentMethod })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional({ description: 'Direct deposit allocations', type: [DirectDepositDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DirectDepositDto)
  directDeposits?: DirectDepositDto[];
}

export class UpdatePayrollRunDto {
  @ApiPropertyOptional({ description: 'Payroll run status', enum: PayrollStatus })
  @IsOptional()
  @IsEnum(PayrollStatus)
  status?: PayrollStatus;

  @ApiPropertyOptional({ description: 'Notes about the payroll run' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ApprovePayrollRunDto {
  @ApiPropertyOptional({ description: 'Approval notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class TaxBracketDto {
  @ApiProperty({ description: 'Minimum income for this bracket', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  minIncome: number;

  @ApiPropertyOptional({ description: 'Maximum income for this bracket' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  maxIncome?: number;

  @ApiProperty({ description: 'Tax rate for this bracket', minimum: 0, maximum: 1 })
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0)
  @Max(1)
  rate: number;

  @ApiProperty({ description: 'Base tax amount for this bracket', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  baseTax: number;
}

export class TaxConfigurationDto {
  @ApiProperty({ description: 'Tax year' })
  @IsNumber()
  @Min(2020)
  @Max(2030)
  taxYear: number;

  @ApiProperty({ description: 'Standard deduction amount', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  standardDeduction: number;

  @ApiProperty({ description: 'Tax brackets', type: [TaxBracketDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TaxBracketDto)
  taxBrackets: TaxBracketDto[];

  @ApiProperty({ description: 'Social Security tax rate', minimum: 0, maximum: 1 })
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0)
  @Max(1)
  socialSecurityRate: number;

  @ApiProperty({ description: 'Medicare tax rate', minimum: 0, maximum: 1 })
  @IsNumber({ maxDecimalPlaces: 6 })
  @Min(0)
  @Max(1)
  medicareRate: number;

  @ApiProperty({ description: 'Social Security wage base', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  socialSecurityWageBase: number;
}

export class PayrollSearchDto {
  @ApiPropertyOptional({ description: 'Search by employee ID' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Search by department' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ description: 'Search by payroll run status', enum: PayrollStatus })
  @IsOptional()
  @IsEnum(PayrollStatus)
  status?: PayrollStatus;

  @ApiPropertyOptional({ description: 'Pay period start date' })
  @IsOptional()
  @IsDateString()
  payPeriodStart?: string;

  @ApiPropertyOptional({ description: 'Pay period end date' })
  @IsOptional()
  @IsDateString()
  payPeriodEnd?: string;

  @ApiPropertyOptional({ description: 'Pay date start' })
  @IsOptional()
  @IsDateString()
  payDateStart?: string;

  @ApiPropertyOptional({ description: 'Pay date end' })
  @IsOptional()
  @IsDateString()
  payDateEnd?: string;

  @ApiPropertyOptional({ description: 'Results limit', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  @ApiPropertyOptional({ description: 'Results offset', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseInt(value))
  offset?: number;
}

export class PayrollReportRequestDto {
  @ApiProperty({ 
    description: 'Report type', 
    enum: ['payroll_register', 'payroll_summary', 'tax_liability', 'quarterly_report', 'annual_report'] 
  })
  @IsEnum(['payroll_register', 'payroll_summary', 'tax_liability', 'quarterly_report', 'annual_report'])
  type: 'payroll_register' | 'payroll_summary' | 'tax_liability' | 'quarterly_report' | 'annual_report';

  @ApiPropertyOptional({ description: 'Payroll run ID (for run-specific reports)' })
  @IsOptional()
  @IsString()
  payrollRunId?: string;

  @ApiPropertyOptional({ description: 'Report period start date' })
  @IsOptional()
  @IsDateString()
  periodStart?: string;

  @ApiPropertyOptional({ description: 'Report period end date' })
  @IsOptional()
  @IsDateString()
  periodEnd?: string;

  @ApiPropertyOptional({ description: 'Report format', enum: ['pdf', 'excel', 'csv'] })
  @IsOptional()
  @IsEnum(['pdf', 'excel', 'csv'])
  format?: 'pdf' | 'excel' | 'csv';
}

export class OvertimeCalculationDto {
  @ApiProperty({ description: 'Regular hours worked', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  regularHours: number;

  @ApiProperty({ description: 'Total hours worked', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  totalHours: number;

  @ApiProperty({ description: 'Regular hourly rate', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  regularRate: number;

  @ApiPropertyOptional({ description: 'Overtime multiplier (default 1.5)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  overtimeMultiplier?: number;

  @ApiPropertyOptional({ description: 'Double time multiplier (default 2.0)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  doubleTimeMultiplier?: number;
}

export class PayrollCalendarDto {
  @ApiProperty({ description: 'Calendar year' })
  @IsNumber()
  @Min(2020)
  @Max(2030)
  year: number;

  @ApiProperty({ description: 'Pay period type', enum: PayPeriodType })
  @IsEnum(PayPeriodType)
  payPeriodType: PayPeriodType;

  @ApiPropertyOptional({ description: 'First pay date of the year' })
  @IsOptional()
  @IsDateString()
  firstPayDate?: string;
}

// Response DTOs
export class PayrollRunResponseDto {
  @ApiProperty({ description: 'Payroll run ID' })
  id: string;

  @ApiProperty({ description: 'Pay period start date' })
  payPeriodStart: Date;

  @ApiProperty({ description: 'Pay period end date' })
  payPeriodEnd: Date;

  @ApiProperty({ description: 'Pay date' })
  payDate: Date;

  @ApiProperty({ description: 'Payroll status', enum: PayrollStatus })
  status: PayrollStatus;

  @ApiProperty({ description: 'Pay period type', enum: PayPeriodType })
  payPeriodType: PayPeriodType;

  @ApiProperty({ description: 'Total number of employees' })
  totalEmployees: number;

  @ApiProperty({ description: 'Total gross pay amount' })
  totalGrossPay: number;

  @ApiProperty({ description: 'Total net pay amount' })
  totalNetPay: number;

  @ApiProperty({ description: 'Total taxes amount' })
  totalTaxes: number;

  @ApiProperty({ description: 'Total deductions amount' })
  totalDeductions: number;

  @ApiProperty({ description: 'Total employer costs' })
  totalEmployerCosts: number;

  @ApiProperty({ description: 'Approved by user ID' })
  approvedBy?: string;

  @ApiProperty({ description: 'Approval timestamp' })
  approvedAt?: Date;

  @ApiProperty({ description: 'Processed by user ID' })
  processedBy?: string;

  @ApiProperty({ description: 'Processing timestamp' })
  processedAt?: Date;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;

  @ApiProperty({ description: 'Notes' })
  notes?: string;
}

export class PaycheckResponseDto {
  @ApiProperty({ description: 'Paycheck ID' })
  id: string;

  @ApiProperty({ description: 'Employee ID' })
  employeeId: string;

  @ApiProperty({ description: 'Payroll run ID' })
  payrollRunId: string;

  @ApiProperty({ description: 'Pay period start date' })
  payPeriodStart: Date;

  @ApiProperty({ description: 'Pay period end date' })
  payPeriodEnd: Date;

  @ApiProperty({ description: 'Pay date' })
  payDate: Date;

  @ApiProperty({ description: 'Gross pay amount' })
  grossPay: number;

  @ApiProperty({ description: 'Net pay amount' })
  netPay: number;

  @ApiProperty({ description: 'Total taxes amount' })
  totalTaxes: number;

  @ApiProperty({ description: 'Total deductions amount' })
  totalDeductions: number;

  @ApiProperty({ description: 'Earnings breakdown', type: [PayrollEarningDto] })
  earnings: PayrollEarningDto[];

  @ApiProperty({ description: 'Deductions breakdown', type: [PayrollDeductionDto] })
  deductions: PayrollDeductionDto[];

  @ApiProperty({ description: 'Taxes breakdown', type: [PayrollTaxDto] })
  taxes: PayrollTaxDto[];

  @ApiProperty({ description: 'Direct deposit allocations', type: [DirectDepositDto] })
  directDeposits: DirectDepositDto[];

  @ApiProperty({ description: 'Payment method', enum: PaymentMethod })
  paymentMethod: PaymentMethod;

  @ApiProperty({ description: 'Paycheck status', enum: ['pending', 'approved', 'paid', 'voided'] })
  status: 'pending' | 'approved' | 'paid' | 'voided';

  @ApiProperty({ description: 'Check number (if applicable)' })
  checkNumber?: string;

  @ApiProperty({ description: 'Paystub generated flag' })
  paystubGenerated: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class PayrollSearchResponseDto {
  @ApiProperty({ description: 'Payroll runs found', type: [PayrollRunResponseDto] })
  payrollRuns: PayrollRunResponseDto[];

  @ApiProperty({ description: 'Total count' })
  total: number;

  @ApiProperty({ description: 'Search summary' })
  summary: {
    totalFound: number;
    page: number;
    totalPages: number;
  };
}

export class PayrollReportResponseDto {
  @ApiProperty({ description: 'Report ID' })
  id: string;

  @ApiProperty({ description: 'Report type' })
  type: string;

  @ApiProperty({ description: 'Associated payroll run ID' })
  payrollRunId?: string;

  @ApiProperty({ description: 'Report period' })
  period: {
    start: Date;
    end: Date;
  };

  @ApiProperty({ description: 'Generation timestamp' })
  generatedAt: Date;

  @ApiProperty({ description: 'Generated by user ID' })
  generatedBy: string;

  @ApiProperty({ description: 'Report file path' })
  filePath: string;

  @ApiProperty({ description: 'Report data/content' })
  data: any;
}

export class TaxCalculationResponseDto {
  @ApiProperty({ description: 'Federal income tax amount' })
  federalIncomeTax: number;

  @ApiProperty({ description: 'State income tax amount' })
  stateIncomeTax: number;

  @ApiProperty({ description: 'Social Security tax amount' })
  socialSecurityTax: number;

  @ApiProperty({ description: 'Medicare tax amount' })
  medicareTax: number;

  @ApiProperty({ description: 'Additional Medicare tax amount' })
  additionalMedicareTax: number;

  @ApiProperty({ description: 'Total tax amount' })
  totalTax: number;

  @ApiProperty({ description: 'Tax breakdown details' })
  breakdown: PayrollTaxDto[];
}

export class OvertimeCalculationResponseDto {
  @ApiProperty({ description: 'Regular hours worked' })
  regularHours: number;

  @ApiProperty({ description: 'Overtime hours worked' })
  overtimeHours: number;

  @ApiProperty({ description: 'Double time hours worked' })
  doubleTimeHours: number;

  @ApiProperty({ description: 'Regular pay amount' })
  regularPay: number;

  @ApiProperty({ description: 'Overtime pay amount' })
  overtimePay: number;

  @ApiProperty({ description: 'Double time pay amount' })
  doubleTimePay: number;

  @ApiProperty({ description: 'Total pay amount' })
  totalPay: number;
}