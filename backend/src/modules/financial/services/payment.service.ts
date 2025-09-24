import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

// Interfaces for payment gateway system
interface PaymentGateway {
  id: string;
  name: string;
  provider: 'STRIPE' | 'PAYPAL' | 'SQUARE' | 'AUTHORIZE_NET' | 'BRAINTREE' | 'CUSTOM';
  displayName: string;
  description?: string;
  isActive: boolean;
  isDefault: boolean;
  supportedPaymentMethods: PaymentMethod[];
  configuration: GatewayConfiguration;
  fees: GatewayFeeStructure;
  limits: GatewayLimits;
  features: GatewayFeatures;
  credentials: GatewayCredentials;
  webhookConfig?: WebhookConfiguration;
  createdAt: Date;
  updatedAt: Date;
}

interface PaymentMethod {
  type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'ACH' | 'WIRE' | 'PAYPAL' | 'APPLE_PAY' | 'GOOGLE_PAY' | 'VENMO' | 'CHECK' | 'CASH';
  isEnabled: boolean;
  minAmount?: number;
  maxAmount?: number;
  processingFee?: number;
  processingFeeType?: 'FIXED' | 'PERCENTAGE';
}

interface GatewayConfiguration {
  environment: 'SANDBOX' | 'PRODUCTION';
  currency: string;
  locale: string;
  timezone: string;
  autoCapture: boolean;
  requireCvv: boolean;
  requireBillingAddress: boolean;
  allowSavedCards: boolean;
  tokenizeCards: boolean;
  merchantDescriptor?: string;
}

interface GatewayFeeStructure {
  transactionFee: number;
  transactionFeeType: 'FIXED' | 'PERCENTAGE';
  monthlyFee?: number;
  setupFee?: number;
  chargebackFee?: number;
  refundFee?: number;
  additionalFees?: {
    name: string;
    amount: number;
    type: 'FIXED' | 'PERCENTAGE';
    condition?: string;
  }[];
}

interface GatewayLimits {
  dailyLimit?: number;
  monthlyLimit?: number;
  transactionLimit?: number;
  minimumAmount?: number;
  maximumAmount?: number;
  maxRetries?: number;
  rateLimits?: {
    requestsPerMinute: number;
    requestsPerHour: number;
  };
}

interface GatewayFeatures {
  recurringPayments: boolean;
  subscriptions: boolean;
  refunds: boolean;
  partialRefunds: boolean;
  voidTransactions: boolean;
  authOnly: boolean;
  captureDelay: number; // hours
  fraudDetection: boolean;
  tokenVault: boolean;
  webhooks: boolean;
  reporting: boolean;
}

interface GatewayCredentials {
  apiKey?: string;
  secretKey?: string;
  merchantId?: string;
  clientId?: string;
  clientSecret?: string;
  publicKey?: string;
  webhookSecret?: string;
  customFields?: Record<string, string>;
}

interface WebhookConfiguration {
  url: string;
  events: string[];
  isActive: boolean;
  retryPolicy: {
    maxRetries: number;
    backoffMultiplier: number;
    initialDelay: number;
  };
  signatureValidation: boolean;
}

interface PaymentTransaction {
  id: string;
  transactionId: string; // Gateway transaction ID
  gatewayId: string;
  studentId: string;
  billId?: string;
  paymentPlanId?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  paymentMethod: PaymentMethodInfo;
  billingAddress?: BillingAddress;
  metadata: TransactionMetadata;
  fees: TransactionFees;
  attempts: PaymentAttempt[];
  refunds: RefundRecord[];
  chargebacks: ChargebackRecord[];
  riskAssessment?: RiskAssessment;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  failedAt?: Date;
}

interface PaymentMethodInfo {
  type: string;
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  holderName?: string;
  bankName?: string;
  accountType?: string;
  fingerprint?: string;
  token?: string;
}

interface BillingAddress {
  firstName: string;
  lastName: string;
  company?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
  email?: string;
}

interface TransactionMetadata {
  userAgent?: string;
  ipAddress?: string;
  deviceId?: string;
  sessionId?: string;
  referrer?: string;
  source: 'ONLINE' | 'MOBILE' | 'ADMIN' | 'AUTOMATED' | 'PHONE' | 'MAIL';
  description?: string;
  customFields?: Record<string, any>;
}

interface TransactionFees {
  gatewayFee: number;
  processingFee: number;
  additionalFees: {
    name: string;
    amount: number;
    type: string;
  }[];
  totalFees: number;
}

interface PaymentAttempt {
  attemptNumber: number;
  timestamp: Date;
  status: string;
  errorCode?: string;
  errorMessage?: string;
  gatewayResponse?: Record<string, any>;
  duration: number; // milliseconds
}

interface RefundRecord {
  id: string;
  refundId: string; // Gateway refund ID
  amount: number;
  reason: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  requestedBy: string;
  requestedAt: Date;
  completedAt?: Date;
  gatewayResponse?: Record<string, any>;
}

interface ChargebackRecord {
  id: string;
  chargebackId: string;
  amount: number;
  reason: string;
  status: 'RECEIVED' | 'UNDER_REVIEW' | 'ACCEPTED' | 'DISPUTED' | 'WON' | 'LOST';
  receivedAt: Date;
  dueDate?: Date;
  evidence?: ChargebackEvidence[];
  gatewayResponse?: Record<string, any>;
}

interface ChargebackEvidence {
  type: string;
  description: string;
  fileUrl?: string;
  submittedAt: Date;
}

interface RiskAssessment {
  score: number; // 0-100
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: RiskFactor[];
  recommendation: 'APPROVE' | 'REVIEW' | 'DECLINE';
  rules: RiskRule[];
}

interface RiskFactor {
  type: string;
  description: string;
  score: number;
  weight: number;
}

interface RiskRule {
  id: string;
  name: string;
  triggered: boolean;
  action: string;
  description?: string;
}

interface SavedPaymentMethod {
  id: string;
  studentId: string;
  gatewayId: string;
  token: string;
  paymentMethod: PaymentMethodInfo;
  billingAddress?: BillingAddress;
  isDefault: boolean;
  isActive: boolean;
  nickname?: string;
  lastUsedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface PaymentIntent {
  id: string;
  studentId: string;
  gatewayId: string;
  amount: number;
  currency: string;
  description: string;
  metadata: Record<string, any>;
  status: 'REQUIRES_PAYMENT_METHOD' | 'REQUIRES_CONFIRMATION' | 'REQUIRES_ACTION' | 'PROCESSING' | 'SUCCEEDED' | 'CANCELED';
  clientSecret?: string;
  paymentMethodId?: string;
  confirmationMethod: 'AUTOMATIC' | 'MANUAL';
  captureMethod: 'AUTOMATIC' | 'MANUAL';
  setupFutureUsage?: 'ON_SESSION' | 'OFF_SESSION';
  errorCode?: string;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

interface WebhookEvent {
  id: string;
  gatewayId: string;
  eventType: string;
  eventId: string; // Gateway event ID
  data: Record<string, any>;
  status: 'RECEIVED' | 'PROCESSED' | 'FAILED' | 'IGNORED';
  attempts: WebhookAttempt[];
  signature?: string;
  verificationStatus: 'VERIFIED' | 'FAILED' | 'SKIPPED';
  receivedAt: Date;
  processedAt?: Date;
}

interface WebhookAttempt {
  attemptNumber: number;
  timestamp: Date;
  status: string;
  errorMessage?: string;
  processingTime: number;
}

interface FraudRule {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  conditions: FraudCondition[];
  action: 'ALLOW' | 'REVIEW' | 'DECLINE' | 'REQUIRE_3DS';
  priority: number;
  thresholds: {
    maxAmount?: number;
    maxTransactionsPerDay?: number;
    maxTransactionsPerHour?: number;
    velocityLimits?: Record<string, number>;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface FraudCondition {
  field: string;
  operator: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS' | 'NOT_CONTAINS' | 'IN' | 'NOT_IN';
  value: any;
  weight: number;
}

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  // Payment Gateway Management
  async createPaymentGateway(gateway: Partial<PaymentGateway>): Promise<PaymentGateway> {
    try {
      this.validateGatewayConfiguration(gateway);

      const paymentGateway: PaymentGateway = {
        id: `gateway_${Date.now()}`,
        name: gateway.name,
        provider: gateway.provider,
        displayName: gateway.displayName,
        description: gateway.description,
        isActive: gateway.isActive ?? true,
        isDefault: gateway.isDefault ?? false,
        supportedPaymentMethods: gateway.supportedPaymentMethods || [],
        configuration: gateway.configuration || this.getDefaultConfiguration(gateway.provider),
        fees: gateway.fees || this.getDefaultFees(gateway.provider),
        limits: gateway.limits || this.getDefaultLimits(),
        features: gateway.features || this.getDefaultFeatures(gateway.provider),
        credentials: gateway.credentials || {},
        webhookConfig: gateway.webhookConfig,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // If setting as default, unset other default gateways
      if (paymentGateway.isDefault) {
        await this.unsetDefaultGateways();
      }

      return paymentGateway;
    } catch (error) {
      throw new BadRequestException(`Failed to create payment gateway: ${error.message}`);
    }
  }

  // Process payment
  async processPayment(
    studentId: string,
    amount: number,
    paymentMethodData: {
      gatewayId: string;
      paymentMethodId?: string;
      savePaymentMethod?: boolean;
      billingAddress?: BillingAddress;
      metadata?: Record<string, any>;
    },
    options: {
      billId?: string;
      paymentPlanId?: string;
      description?: string;
      captureMethod?: 'AUTOMATIC' | 'MANUAL';
      confirmationMethod?: 'AUTOMATIC' | 'MANUAL';
    } = {}
  ): Promise<PaymentTransaction> {
    try {
      const gateway = await this.getPaymentGateway(paymentMethodData.gatewayId);
      
      if (!gateway.isActive) {
        throw new BadRequestException('Payment gateway is not active');
      }

      // Validate amount against gateway limits
      this.validatePaymentAmount(amount, gateway);

      // Perform risk assessment
      const riskAssessment = await this.assessPaymentRisk(studentId, amount, paymentMethodData);

      if (riskAssessment.recommendation === 'DECLINE') {
        throw new BadRequestException('Payment declined due to risk assessment');
      }

      // Create payment transaction record
      const transaction: PaymentTransaction = {
        id: `txn_${Date.now()}`,
        transactionId: '', // Will be set after gateway processing
        gatewayId: paymentMethodData.gatewayId,
        studentId,
        billId: options.billId,
        paymentPlanId: options.paymentPlanId,
        amount,
        currency: gateway.configuration.currency || 'USD',
        status: 'PENDING',
        paymentMethod: await this.getPaymentMethodInfo(paymentMethodData.paymentMethodId),
        billingAddress: paymentMethodData.billingAddress,
        metadata: {
          source: 'ONLINE',
          description: options.description || 'Student payment',
          customFields: paymentMethodData.metadata || {},
          userAgent: 'UMS/1.0',
          ipAddress: '127.0.0.1' // Would come from request
        },
        fees: await this.calculateTransactionFees(amount, gateway),
        attempts: [],
        refunds: [],
        chargebacks: [],
        riskAssessment,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Process payment through gateway
      const gatewayResult = await this.processGatewayPayment(gateway, transaction, paymentMethodData, options);

      // Update transaction with gateway response
      transaction.transactionId = gatewayResult.transactionId;
      transaction.status = gatewayResult.status;
      transaction.attempts.push({
        attemptNumber: 1,
        timestamp: new Date(),
        status: gatewayResult.status,
        errorCode: gatewayResult.errorCode,
        errorMessage: gatewayResult.errorMessage,
        gatewayResponse: gatewayResult.response,
        duration: gatewayResult.processingTime || 0
      });

      if (gatewayResult.status === 'COMPLETED') {
        transaction.completedAt = new Date();
      } else if (gatewayResult.status === 'FAILED') {
        transaction.failedAt = new Date();
      }

      // Save payment method if requested
      if (paymentMethodData.savePaymentMethod && gatewayResult.paymentMethodToken) {
        await this.savePaymentMethod(
          studentId,
          paymentMethodData.gatewayId,
          gatewayResult.paymentMethodToken,
          transaction.paymentMethod,
          paymentMethodData.billingAddress
        );
      }

      return transaction;
    } catch (error) {
      throw new BadRequestException(`Payment processing failed: ${error.message}`);
    }
  }

  // Create payment intent for frontend processing
  async createPaymentIntent(
    studentId: string,
    amount: number,
    gatewayId: string,
    options: {
      currency?: string;
      description?: string;
      metadata?: Record<string, any>;
      paymentMethodTypes?: string[];
      captureMethod?: 'AUTOMATIC' | 'MANUAL';
      confirmationMethod?: 'AUTOMATIC' | 'MANUAL';
      setupFutureUsage?: 'ON_SESSION' | 'OFF_SESSION';
    } = {}
  ): Promise<PaymentIntent> {
    try {
      const gateway = await this.getPaymentGateway(gatewayId);

      if (!gateway.isActive) {
        throw new BadRequestException('Payment gateway is not active');
      }

      const paymentIntent: PaymentIntent = {
        id: `pi_${Date.now()}`,
        studentId,
        gatewayId,
        amount,
        currency: options.currency || gateway.configuration.currency || 'USD',
        description: options.description || 'Student payment',
        metadata: options.metadata || {},
        status: 'REQUIRES_PAYMENT_METHOD',
        confirmationMethod: options.confirmationMethod || 'AUTOMATIC',
        captureMethod: options.captureMethod || 'AUTOMATIC',
        setupFutureUsage: options.setupFutureUsage,
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      };

      // Create intent with gateway
      const gatewayIntent = await this.createGatewayPaymentIntent(gateway, paymentIntent, options);
      
      paymentIntent.clientSecret = gatewayIntent.clientSecret;
      paymentIntent.status = gatewayIntent.status;

      return paymentIntent;
    } catch (error) {
      throw new BadRequestException(`Failed to create payment intent: ${error.message}`);
    }
  }

  // Confirm payment intent
  async confirmPaymentIntent(
    intentId: string,
    paymentMethodId?: string,
    returnUrl?: string
  ): Promise<PaymentIntent> {
    try {
      const intent = await this.getPaymentIntent(intentId);
      const gateway = await this.getPaymentGateway(intent.gatewayId);

      const confirmationResult = await this.confirmGatewayPaymentIntent(
        gateway,
        intent,
        paymentMethodId,
        returnUrl
      );

      intent.status = confirmationResult.status;
      intent.updatedAt = new Date();
      intent.errorCode = confirmationResult.errorCode;
      intent.errorMessage = confirmationResult.errorMessage;

      return intent;
    } catch (error) {
      throw new BadRequestException(`Failed to confirm payment intent: ${error.message}`);
    }
  }

  // Refund payment
  async refundPayment(
    transactionId: string,
    amount?: number,
    reason?: string,
    requestedBy?: string
  ): Promise<RefundRecord> {
    try {
      const transaction = await this.getPaymentTransaction(transactionId);
      
      if (transaction.status !== 'COMPLETED') {
        throw new BadRequestException('Can only refund completed transactions');
      }

      const refundAmount = amount || transaction.amount;
      
      if (refundAmount > transaction.amount) {
        throw new BadRequestException('Refund amount cannot exceed transaction amount');
      }

      const totalRefunded = transaction.refunds
        .filter(r => r.status === 'COMPLETED')
        .reduce((sum, r) => sum + r.amount, 0);

      if (totalRefunded + refundAmount > transaction.amount) {
        throw new BadRequestException('Total refund amount would exceed transaction amount');
      }

      const gateway = await this.getPaymentGateway(transaction.gatewayId);

      const refund: RefundRecord = {
        id: `ref_${Date.now()}`,
        refundId: '', // Will be set by gateway
        amount: refundAmount,
        reason: reason || 'Customer request',
        status: 'PENDING',
        requestedBy: requestedBy || 'system',
        requestedAt: new Date()
      };

      // Process refund through gateway
      const gatewayResult = await this.processGatewayRefund(gateway, transaction, refund);

      refund.refundId = gatewayResult.refundId;
      refund.status = gatewayResult.status;
      refund.gatewayResponse = gatewayResult.response;

      if (gatewayResult.status === 'COMPLETED') {
        refund.completedAt = new Date();
        
        // Update transaction status
        const newTotalRefunded = totalRefunded + refundAmount;
        if (newTotalRefunded >= transaction.amount) {
          transaction.status = 'REFUNDED';
        } else {
          transaction.status = 'PARTIALLY_REFUNDED';
        }
      }

      transaction.refunds.push(refund);
      transaction.updatedAt = new Date();

      return refund;
    } catch (error) {
      throw new BadRequestException(`Refund failed: ${error.message}`);
    }
  }

  // Void/Cancel payment
  async voidPayment(transactionId: string, reason?: string): Promise<void> {
    try {
      const transaction = await this.getPaymentTransaction(transactionId);
      
      if (!['PENDING', 'PROCESSING'].includes(transaction.status)) {
        throw new BadRequestException('Can only void pending or processing transactions');
      }

      const gateway = await this.getPaymentGateway(transaction.gatewayId);

      if (!gateway.features.voidTransactions) {
        throw new BadRequestException('Gateway does not support voiding transactions');
      }

      await this.voidGatewayTransaction(gateway, transaction, reason);

      transaction.status = 'CANCELLED';
      transaction.updatedAt = new Date();
    } catch (error) {
      throw new BadRequestException(`Failed to void payment: ${error.message}`);
    }
  }

  // Capture authorized payment
  async capturePayment(transactionId: string, amount?: number): Promise<void> {
    try {
      const transaction = await this.getPaymentTransaction(transactionId);
      
      if (transaction.status !== 'PENDING') {
        throw new BadRequestException('Can only capture pending (authorized) transactions');
      }

      const captureAmount = amount || transaction.amount;
      
      if (captureAmount > transaction.amount) {
        throw new BadRequestException('Capture amount cannot exceed authorized amount');
      }

      const gateway = await this.getPaymentGateway(transaction.gatewayId);

      await this.captureGatewayTransaction(gateway, transaction, captureAmount);

      transaction.status = 'COMPLETED';
      transaction.completedAt = new Date();
      transaction.updatedAt = new Date();
    } catch (error) {
      throw new BadRequestException(`Failed to capture payment: ${error.message}`);
    }
  }

  // Saved payment methods management
  async savePaymentMethod(
    studentId: string,
    gatewayId: string,
    token: string,
    paymentMethodInfo: PaymentMethodInfo,
    billingAddress?: BillingAddress,
    nickname?: string
  ): Promise<SavedPaymentMethod> {
    try {
      const savedMethod: SavedPaymentMethod = {
        id: `pm_${Date.now()}`,
        studentId,
        gatewayId,
        token,
        paymentMethod: paymentMethodInfo,
        billingAddress,
        isDefault: false,
        isActive: true,
        nickname,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Set as default if it's the first saved method for the student
      const existingMethods = await this.getStudentPaymentMethods(studentId);
      if (existingMethods.length === 0) {
        savedMethod.isDefault = true;
      }

      return savedMethod;
    } catch (error) {
      throw new BadRequestException(`Failed to save payment method: ${error.message}`);
    }
  }

  // Webhook processing
  async processWebhook(
    gatewayId: string,
    eventType: string,
    payload: Record<string, any>,
    signature?: string
  ): Promise<WebhookEvent> {
    try {
      const gateway = await this.getPaymentGateway(gatewayId);

      // Verify webhook signature
      const verificationStatus = signature 
        ? await this.verifyWebhookSignature(gateway, payload, signature)
        : 'SKIPPED';

      const webhookEvent: WebhookEvent = {
        id: `wh_${Date.now()}`,
        gatewayId,
        eventType,
        eventId: payload.id || `event_${Date.now()}`,
        data: payload,
        status: 'RECEIVED',
        attempts: [],
        signature,
        verificationStatus,
        receivedAt: new Date()
      };

      // Process webhook event
      try {
        await this.handleWebhookEvent(webhookEvent);
        webhookEvent.status = 'PROCESSED';
        webhookEvent.processedAt = new Date();
      } catch (error) {
        webhookEvent.status = 'FAILED';
        webhookEvent.attempts.push({
          attemptNumber: 1,
          timestamp: new Date(),
          status: 'FAILED',
          errorMessage: error.message,
          processingTime: 0
        });
      }

      return webhookEvent;
    } catch (error) {
      throw new BadRequestException(`Webhook processing failed: ${error.message}`);
    }
  }

  // Risk assessment
  async assessPaymentRisk(
    studentId: string,
    amount: number,
    paymentData: any
  ): Promise<RiskAssessment> {
    try {
      const factors: RiskFactor[] = [];
      let totalScore = 0;

      // Amount-based risk
      if (amount > 10000) {
        factors.push({
          type: 'HIGH_AMOUNT',
          description: 'Transaction amount is unusually high',
          score: 30,
          weight: 1.0
        });
        totalScore += 30;
      }

      // Velocity checks
      const recentTransactions = await this.getStudentRecentTransactions(studentId, 24); // Last 24 hours
      if (recentTransactions.length > 5) {
        factors.push({
          type: 'HIGH_VELOCITY',
          description: 'Multiple transactions in short time period',
          score: 25,
          weight: 1.0
        });
        totalScore += 25;
      }

      // IP-based risk (mock)
      if (paymentData.ipAddress && this.isHighRiskIP(paymentData.ipAddress)) {
        factors.push({
          type: 'HIGH_RISK_IP',
          description: 'Payment from high-risk IP address',
          score: 40,
          weight: 1.0
        });
        totalScore += 40;
      }

      // Determine risk level and recommendation
      let level: RiskAssessment['level'];
      let recommendation: RiskAssessment['recommendation'];

      if (totalScore >= 70) {
        level = 'CRITICAL';
        recommendation = 'DECLINE';
      } else if (totalScore >= 50) {
        level = 'HIGH';
        recommendation = 'REVIEW';
      } else if (totalScore >= 30) {
        level = 'MEDIUM';
        recommendation = 'REVIEW';
      } else {
        level = 'LOW';
        recommendation = 'APPROVE';
      }

      return {
        score: Math.min(totalScore, 100),
        level,
        factors,
        recommendation,
        rules: await this.evaluateFraudRules(studentId, amount, paymentData)
      };
    } catch (error) {
      // Default to medium risk if assessment fails
      return {
        score: 50,
        level: 'MEDIUM',
        factors: [],
        recommendation: 'REVIEW',
        rules: []
      };
    }
  }

  // Private helper methods
  private validateGatewayConfiguration(gateway: Partial<PaymentGateway>): void {
    if (!gateway.name || gateway.name.trim().length === 0) {
      throw new BadRequestException('Gateway name is required');
    }

    if (!gateway.provider) {
      throw new BadRequestException('Gateway provider is required');
    }

    if (!gateway.displayName || gateway.displayName.trim().length === 0) {
      throw new BadRequestException('Gateway display name is required');
    }
  }

  private async unsetDefaultGateways(): Promise<void> {
    // Implementation would unset other default gateways
    console.log('Unsetting other default gateways');
  }

  private getDefaultConfiguration(provider: string): GatewayConfiguration {
    return {
      environment: 'SANDBOX',
      currency: 'USD',
      locale: 'en-US',
      timezone: 'America/New_York',
      autoCapture: true,
      requireCvv: true,
      requireBillingAddress: true,
      allowSavedCards: true,
      tokenizeCards: true,
      merchantDescriptor: 'University Payment'
    };
  }

  private getDefaultFees(provider: string): GatewayFeeStructure {
    const feeStructures = {
      STRIPE: { transactionFee: 2.9, transactionFeeType: 'PERCENTAGE' as const, chargebackFee: 15 },
      PAYPAL: { transactionFee: 3.49, transactionFeeType: 'PERCENTAGE' as const, chargebackFee: 20 },
      SQUARE: { transactionFee: 2.9, transactionFeeType: 'PERCENTAGE' as const, chargebackFee: 15 },
      AUTHORIZE_NET: { transactionFee: 2.9, transactionFeeType: 'PERCENTAGE' as const, monthlyFee: 25 },
      BRAINTREE: { transactionFee: 2.9, transactionFeeType: 'PERCENTAGE' as const, chargebackFee: 15 }
    };

    return feeStructures[provider] || { transactionFee: 3.0, transactionFeeType: 'PERCENTAGE' as const };
  }

  private getDefaultLimits(): GatewayLimits {
    return {
      dailyLimit: 100000,
      monthlyLimit: 1000000,
      transactionLimit: 25000,
      minimumAmount: 1,
      maximumAmount: 25000,
      maxRetries: 3,
      rateLimits: {
        requestsPerMinute: 100,
        requestsPerHour: 1000
      }
    };
  }

  private getDefaultFeatures(provider: string): GatewayFeatures {
    return {
      recurringPayments: true,
      subscriptions: true,
      refunds: true,
      partialRefunds: true,
      voidTransactions: true,
      authOnly: true,
      captureDelay: 7 * 24, // 7 days
      fraudDetection: true,
      tokenVault: true,
      webhooks: true,
      reporting: true
    };
  }

  private validatePaymentAmount(amount: number, gateway: PaymentGateway): void {
    if (gateway.limits.minimumAmount && amount < gateway.limits.minimumAmount) {
      throw new BadRequestException(`Amount below minimum limit of ${gateway.limits.minimumAmount}`);
    }

    if (gateway.limits.maximumAmount && amount > gateway.limits.maximumAmount) {
      throw new BadRequestException(`Amount exceeds maximum limit of ${gateway.limits.maximumAmount}`);
    }
  }

  private async getPaymentGateway(id: string): Promise<PaymentGateway> {
    // Mock implementation
    return {
      id,
      name: 'Stripe Gateway',
      provider: 'STRIPE',
      displayName: 'Credit Card',
      isActive: true,
      isDefault: true,
      supportedPaymentMethods: [
        { type: 'CREDIT_CARD', isEnabled: true, minAmount: 1, maxAmount: 25000 }
      ],
      configuration: this.getDefaultConfiguration('STRIPE'),
      fees: this.getDefaultFees('STRIPE'),
      limits: this.getDefaultLimits(),
      features: this.getDefaultFeatures('STRIPE'),
      credentials: {
        apiKey: 'sk_test_...',
        publicKey: 'pk_test_...'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async getPaymentMethodInfo(paymentMethodId?: string): Promise<PaymentMethodInfo> {
    // Mock implementation
    return {
      type: 'CREDIT_CARD',
      last4: '4242',
      brand: 'visa',
      expiryMonth: 12,
      expiryYear: 2025,
      holderName: 'John Doe'
    };
  }

  private async calculateTransactionFees(amount: number, gateway: PaymentGateway): Promise<TransactionFees> {
    const gatewayFee = gateway.fees.transactionFeeType === 'PERCENTAGE'
      ? amount * (gateway.fees.transactionFee / 100)
      : gateway.fees.transactionFee;

    return {
      gatewayFee,
      processingFee: 0,
      additionalFees: [],
      totalFees: gatewayFee
    };
  }

  private async processGatewayPayment(
    gateway: PaymentGateway,
    transaction: PaymentTransaction,
    paymentMethodData: any,
    options: any
  ): Promise<any> {
    // Mock implementation
    return {
      transactionId: `${gateway.provider.toLowerCase()}_${Date.now()}`,
      status: 'COMPLETED',
      processingTime: 1500,
      response: { success: true },
      paymentMethodToken: paymentMethodData.savePaymentMethod ? `pm_${Date.now()}` : undefined
    };
  }

  private async createGatewayPaymentIntent(
    gateway: PaymentGateway,
    intent: PaymentIntent,
    options: any
  ): Promise<any> {
    return {
      clientSecret: `pi_${intent.id}_secret_${Date.now()}`,
      status: 'REQUIRES_PAYMENT_METHOD'
    };
  }

  private async confirmGatewayPaymentIntent(
    gateway: PaymentGateway,
    intent: PaymentIntent,
    paymentMethodId?: string,
    returnUrl?: string
  ): Promise<any> {
    return {
      status: 'SUCCEEDED'
    };
  }

  private async getPaymentIntent(id: string): Promise<PaymentIntent> {
    // Mock implementation
    return {
      id,
      studentId: 'student_123',
      gatewayId: 'gateway_123',
      amount: 1000,
      currency: 'USD',
      description: 'Test payment',
      metadata: {},
      status: 'REQUIRES_PAYMENT_METHOD',
      confirmationMethod: 'AUTOMATIC',
      captureMethod: 'AUTOMATIC',
      createdAt: new Date(),
      updatedAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };
  }

  private async getPaymentTransaction(id: string): Promise<PaymentTransaction> {
    // Mock implementation - would fetch from database
    return {
      id,
      transactionId: 'stripe_123',
      gatewayId: 'gateway_123',
      studentId: 'student_123',
      amount: 1000,
      currency: 'USD',
      status: 'COMPLETED',
      paymentMethod: {
        type: 'CREDIT_CARD',
        last4: '4242',
        brand: 'visa'
      },
      metadata: {
        source: 'ONLINE',
        description: 'Test payment'
      },
      fees: {
        gatewayFee: 29,
        processingFee: 0,
        additionalFees: [],
        totalFees: 29
      },
      attempts: [],
      refunds: [],
      chargebacks: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      completedAt: new Date()
    };
  }

  private async processGatewayRefund(
    gateway: PaymentGateway,
    transaction: PaymentTransaction,
    refund: RefundRecord
  ): Promise<any> {
    return {
      refundId: `ref_${Date.now()}`,
      status: 'COMPLETED',
      response: { success: true }
    };
  }

  private async voidGatewayTransaction(
    gateway: PaymentGateway,
    transaction: PaymentTransaction,
    reason?: string
  ): Promise<void> {
    // Mock implementation
    console.log(`Voiding transaction ${transaction.id} with reason: ${reason}`);
  }

  private async captureGatewayTransaction(
    gateway: PaymentGateway,
    transaction: PaymentTransaction,
    amount: number
  ): Promise<void> {
    // Mock implementation
    console.log(`Capturing transaction ${transaction.id} for amount: ${amount}`);
  }

  private async getStudentPaymentMethods(studentId: string): Promise<SavedPaymentMethod[]> {
    // Mock implementation
    return [];
  }

  private async verifyWebhookSignature(
    gateway: PaymentGateway,
    payload: Record<string, any>,
    signature: string
  ): Promise<'VERIFIED' | 'FAILED'> {
    // Mock implementation
    return 'VERIFIED';
  }

  private async handleWebhookEvent(event: WebhookEvent): Promise<void> {
    // Implementation would handle different webhook events
    console.log(`Processing webhook event: ${event.eventType}`);
  }

  private async getStudentRecentTransactions(
    studentId: string,
    hours: number
  ): Promise<PaymentTransaction[]> {
    // Mock implementation
    return [];
  }

  private isHighRiskIP(ipAddress: string): boolean {
    // Mock implementation
    return false;
  }

  private async evaluateFraudRules(
    studentId: string,
    amount: number,
    paymentData: any
  ): Promise<RiskRule[]> {
    // Mock implementation
    return [];
  }
}