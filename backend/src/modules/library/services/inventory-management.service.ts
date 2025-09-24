import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';

// Enums
export enum ItemStatus {
  AVAILABLE = 'available',
  CHECKED_OUT = 'checked_out',
  ON_HOLD = 'on_hold',
  IN_TRANSIT = 'in_transit',
  MISSING = 'missing',
  DAMAGED = 'damaged',
  WITHDRAWN = 'withdrawn',
  PROCESSING = 'processing',
  LOST = 'lost',
  REPAIRS = 'repairs'
}

export enum ItemCondition {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  DAMAGED = 'damaged',
  NEEDS_REPAIR = 'needs_repair'
}

export enum InventoryOperation {
  ADD = 'add',
  UPDATE = 'update',
  REMOVE = 'remove',
  RELOCATE = 'relocate',
  CONDITION_CHANGE = 'condition_change',
  STATUS_CHANGE = 'status_change'
}

export enum AuditType {
  FULL = 'full',
  SPOT_CHECK = 'spot_check',
  SECTION = 'section',
  COLLECTION = 'collection'
}

// Interfaces
interface InventoryItem {
  id: string;
  barcode: string;
  rfidTag?: string;
  catalogId: string;
  title: string;
  author?: string;
  isbn?: string;
  status: ItemStatus;
  condition: ItemCondition;
  location: ItemLocation;
  acquisitionDate: Date;
  lastSeen: Date;
  lastAuditDate?: Date;
  value: number;
  replacementCost: number;
  notes: string[];
  tags: string[];
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

interface ItemLocation {
  building: string;
  floor: number;
  section: string;
  shelf: string;
  position?: string;
  callNumber: string;
  isTemporary: boolean;
  lastMoved?: Date;
}

interface AuditSession {
  id: string;
  type: AuditType;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  startedBy: string;
  startDate: Date;
  endDate?: Date;
  scope: AuditScope;
  itemsScanned: number;
  itemsFound: number;
  itemsMissing: number;
  discrepancies: InventoryDiscrepancy[];
  notes: string;
}

interface AuditScope {
  buildings?: string[];
  floors?: number[];
  sections?: string[];
  collections?: string[];
  itemTypes?: string[];
  statusFilter?: ItemStatus[];
}

interface InventoryDiscrepancy {
  itemId: string;
  type: 'missing' | 'misplaced' | 'condition_mismatch' | 'duplicate';
  expectedLocation?: ItemLocation;
  actualLocation?: ItemLocation;
  expectedCondition?: ItemCondition;
  actualCondition?: ItemCondition;
  notes: string;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
}

interface InventoryReport {
  totalItems: number;
  statusBreakdown: Record<ItemStatus, number>;
  conditionBreakdown: Record<ItemCondition, number>;
  locationBreakdown: Record<string, number>;
  missingItems: number;
  recentActivity: InventoryActivity[];
  lowValueItems: number;
  highValueItems: number;
  totalValue: number;
}

interface InventoryActivity {
  id: string;
  itemId: string;
  operation: InventoryOperation;
  performedBy: string;
  timestamp: Date;
  details: Record<string, any>;
  notes?: string;
}

@Injectable()
export class InventoryManagementService {
  private readonly logger = new Logger(InventoryManagementService.name);

  // Item Management
  async addItem(itemData: {
    barcode: string;
    rfidTag?: string;
    catalogId: string;
    title: string;
    author?: string;
    isbn?: string;
    location: Partial<ItemLocation>;
    condition?: ItemCondition;
    value: number;
    addedBy: string;
  }): Promise<InventoryItem> {
    try {
      // Validate barcode uniqueness
      const existingItem = await this.findItemByBarcode(itemData.barcode);
      if (existingItem) {
        throw new BadRequestException('Barcode already exists');
      }

      const item: InventoryItem = {
        id: this.generateId('item'),
        barcode: itemData.barcode,
        rfidTag: itemData.rfidTag,
        catalogId: itemData.catalogId,
        title: itemData.title,
        author: itemData.author,
        isbn: itemData.isbn,
        status: ItemStatus.PROCESSING,
        condition: itemData.condition || ItemCondition.GOOD,
        location: {
          building: '',
          floor: 1,
          section: '',
          shelf: '',
          callNumber: '',
          isTemporary: false,
          ...itemData.location
        },
        acquisitionDate: new Date(),
        lastSeen: new Date(),
        value: itemData.value,
        replacementCost: itemData.value,
        notes: [],
        tags: [],
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveItem(item);
      await this.logActivity(item.id, InventoryOperation.ADD, itemData.addedBy, {
        location: item.location,
        condition: item.condition
      });

      this.logger.log(`Item added: ${item.id} (${item.barcode})`);
      return item;
    } catch (error) {
      throw new BadRequestException(`Failed to add item: ${error.message}`);
    }
  }

  async updateItemLocation(itemId: string, newLocation: Partial<ItemLocation>, movedBy: string): Promise<InventoryItem> {
    try {
      const item = await this.getItem(itemId);
      const oldLocation = { ...item.location };

      item.location = { ...item.location, ...newLocation, lastMoved: new Date() };
      item.lastSeen = new Date();
      item.updatedAt = new Date();

      await this.saveItem(item);
      await this.logActivity(item.id, InventoryOperation.RELOCATE, movedBy, {
        oldLocation,
        newLocation: item.location
      });

      this.logger.log(`Item relocated: ${item.id} from ${oldLocation.shelf} to ${item.location.shelf}`);
      return item;
    } catch (error) {
      throw new BadRequestException(`Failed to update location: ${error.message}`);
    }
  }

  async updateItemCondition(itemId: string, newCondition: ItemCondition, notes: string, updatedBy: string): Promise<InventoryItem> {
    try {
      const item = await this.getItem(itemId);
      const oldCondition = item.condition;

      item.condition = newCondition;
      item.notes.push(`Condition changed from ${oldCondition} to ${newCondition}: ${notes}`);
      item.lastSeen = new Date();
      item.updatedAt = new Date();

      await this.saveItem(item);
      await this.logActivity(item.id, InventoryOperation.CONDITION_CHANGE, updatedBy, {
        oldCondition,
        newCondition,
        notes
      });

      this.logger.log(`Item condition updated: ${item.id} (${oldCondition} → ${newCondition})`);
      return item;
    } catch (error) {
      throw new BadRequestException(`Failed to update condition: ${error.message}`);
    }
  }

  async scanItem(barcode: string, scannedBy: string, location?: Partial<ItemLocation>): Promise<{
    item: InventoryItem;
    locationMatch: boolean;
    conditionCheck: boolean;
  }> {
    try {
      const item = await this.findItemByBarcode(barcode);
      if (!item) {
        throw new NotFoundException(`Item not found: ${barcode}`);
      }

      item.lastSeen = new Date();
      item.updatedAt = new Date();

      const locationMatch = location ? this.compareLocations(item.location, location) : true;
      const conditionCheck = item.condition !== ItemCondition.DAMAGED && item.condition !== ItemCondition.NEEDS_REPAIR;

      // Update location if provided and different
      if (location && !locationMatch) {
        await this.updateItemLocation(item.id, location, scannedBy);
      }

      await this.saveItem(item);
      this.logger.log(`Item scanned: ${item.id} (${barcode})`);

      return {
        item,
        locationMatch,
        conditionCheck
      };
    } catch (error) {
      throw new BadRequestException(`Scan failed: ${error.message}`);
    }
  }

  // Audit Management
  async startAudit(auditData: {
    type: AuditType;
    scope: AuditScope;
    notes: string;
    startedBy: string;
  }): Promise<AuditSession> {
    try {
      const audit: AuditSession = {
        id: this.generateId('audit'),
        type: auditData.type,
        status: 'active',
        startedBy: auditData.startedBy,
        startDate: new Date(),
        scope: auditData.scope,
        itemsScanned: 0,
        itemsFound: 0,
        itemsMissing: 0,
        discrepancies: [],
        notes: auditData.notes
      };

      await this.saveAudit(audit);
      this.logger.log(`Audit started: ${audit.id} (${audit.type})`);
      return audit;
    } catch (error) {
      throw new BadRequestException(`Failed to start audit: ${error.message}`);
    }
  }

  async processAuditScan(auditId: string, barcode: string, location: Partial<ItemLocation>, scannedBy: string): Promise<{
    success: boolean;
    discrepancy?: InventoryDiscrepancy;
  }> {
    try {
      const audit = await this.getAudit(auditId);
      const scanResult = await this.scanItem(barcode, scannedBy, location);

      audit.itemsScanned++;

      if (scanResult.locationMatch) {
        audit.itemsFound++;
        return { success: true };
      } else {
        // Create discrepancy
        const discrepancy: InventoryDiscrepancy = {
          itemId: scanResult.item.id,
          type: 'misplaced',
          expectedLocation: scanResult.item.location,
          actualLocation: location as ItemLocation,
          notes: `Item found in different location during audit`,
          resolved: false
        };

        audit.discrepancies.push(discrepancy);
        await this.saveAudit(audit);

        return { success: false, discrepancy };
      }
    } catch (error) {
      throw new BadRequestException(`Audit scan failed: ${error.message}`);
    }
  }

  async completeAudit(auditId: string, completedBy: string): Promise<AuditSession> {
    try {
      const audit = await this.getAudit(auditId);
      audit.status = 'completed';
      audit.endDate = new Date();

      // Calculate missing items
      const expectedItems = await this.getItemsInScope(audit.scope);
      const scannedItems = audit.itemsScanned;
      audit.itemsMissing = expectedItems.length - scannedItems;

      await this.saveAudit(audit);
      await this.generateAuditReport(audit);

      this.logger.log(`Audit completed: ${audit.id} (${audit.itemsFound}/${expectedItems.length} found)`);
      return audit;
    } catch (error) {
      throw new BadRequestException(`Failed to complete audit: ${error.message}`);
    }
  }

  // Search and Reporting
  async searchItems(criteria: {
    barcode?: string;
    title?: string;
    author?: string;
    status?: ItemStatus;
    condition?: ItemCondition;
    location?: Partial<ItemLocation>;
    tags?: string[];
    lastSeenBefore?: Date;
    lastSeenAfter?: Date;
  }): Promise<InventoryItem[]> {
    try {
      // Mock search implementation
      const allItems = await this.getAllItems();
      return allItems.filter(item => {
        if (criteria.barcode && !item.barcode.includes(criteria.barcode)) return false;
        if (criteria.title && !item.title.toLowerCase().includes(criteria.title.toLowerCase())) return false;
        if (criteria.status && item.status !== criteria.status) return false;
        if (criteria.condition && item.condition !== criteria.condition) return false;
        return true;
      });
    } catch (error) {
      throw new BadRequestException(`Search failed: ${error.message}`);
    }
  }

  async generateInventoryReport(filters?: {
    buildings?: string[];
    collections?: string[];
    dateRange?: { start: Date; end: Date };
  }): Promise<InventoryReport> {
    try {
      const items = await this.getAllItems();
      
      return {
        totalItems: items.length,
        statusBreakdown: this.calculateStatusBreakdown(items),
        conditionBreakdown: this.calculateConditionBreakdown(items),
        locationBreakdown: this.calculateLocationBreakdown(items),
        missingItems: items.filter(i => i.status === ItemStatus.MISSING).length,
        recentActivity: await this.getRecentActivity(10),
        lowValueItems: items.filter(i => i.value < 50).length,
        highValueItems: items.filter(i => i.value > 1000).length,
        totalValue: items.reduce((sum, item) => sum + item.value, 0)
      };
    } catch (error) {
      throw new BadRequestException(`Report generation failed: ${error.message}`);
    }
  }

  async getMissingItems(daysNotSeen: number = 30): Promise<InventoryItem[]> {
    try {
      const cutoffDate = new Date(Date.now() - daysNotSeen * 24 * 60 * 60 * 1000);
      const items = await this.getAllItems();
      
      return items.filter(item => 
        item.status !== ItemStatus.WITHDRAWN &&
        item.status !== ItemStatus.LOST &&
        item.lastSeen < cutoffDate
      );
    } catch (error) {
      throw new BadRequestException(`Failed to get missing items: ${error.message}`);
    }
  }

  // Bulk Operations
  async bulkUpdateLocation(itemIds: string[], newLocation: Partial<ItemLocation>, updatedBy: string): Promise<{
    successful: number;
    failed: number;
    errors: string[];
  }> {
    let successful = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const itemId of itemIds) {
      try {
        await this.updateItemLocation(itemId, newLocation, updatedBy);
        successful++;
      } catch (error) {
        failed++;
        errors.push(`${itemId}: ${error.message}`);
      }
    }

    this.logger.log(`Bulk location update: ${successful} successful, ${failed} failed`);
    return { successful, failed, errors };
  }

  async bulkUpdateStatus(itemIds: string[], newStatus: ItemStatus, updatedBy: string): Promise<{
    successful: number;
    failed: number;
    errors: string[];
  }> {
    let successful = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const itemId of itemIds) {
      try {
        const item = await this.getItem(itemId);
        item.status = newStatus;
        item.updatedAt = new Date();
        await this.saveItem(item);
        await this.logActivity(item.id, InventoryOperation.STATUS_CHANGE, updatedBy, {
          newStatus
        });
        successful++;
      } catch (error) {
        failed++;
        errors.push(`${itemId}: ${error.message}`);
      }
    }

    this.logger.log(`Bulk status update: ${successful} successful, ${failed} failed`);
    return { successful, failed, errors };
  }

  // Private helper methods
  private async getItem(itemId: string): Promise<InventoryItem> {
    // Mock item retrieval
    return {
      id: itemId,
      barcode: '123456789',
      catalogId: 'cat_001',
      title: 'Sample Book',
      status: ItemStatus.AVAILABLE,
      condition: ItemCondition.GOOD,
      location: {
        building: 'Main',
        floor: 2,
        section: 'Fiction',
        shelf: 'A1',
        callNumber: '813.54 SMI',
        isTemporary: false
      },
      acquisitionDate: new Date(),
      lastSeen: new Date(),
      value: 25.99,
      replacementCost: 35.99,
      notes: [],
      tags: [],
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async findItemByBarcode(barcode: string): Promise<InventoryItem | null> {
    // Mock barcode lookup
    return null;
  }

  private async saveItem(item: InventoryItem): Promise<void> {
    this.logger.debug(`Saved item: ${item.id}`);
  }

  private async logActivity(itemId: string, operation: InventoryOperation, performedBy: string, details: any): Promise<void> {
    this.logger.debug(`Logged activity for item ${itemId}: ${operation}`);
  }

  private async saveAudit(audit: AuditSession): Promise<void> {
    this.logger.debug(`Saved audit: ${audit.id}`);
  }

  private async getAudit(auditId: string): Promise<AuditSession> {
    return {
      id: auditId,
      type: AuditType.SPOT_CHECK,
      status: 'active',
      startedBy: 'admin',
      startDate: new Date(),
      scope: {},
      itemsScanned: 0,
      itemsFound: 0,
      itemsMissing: 0,
      discrepancies: [],
      notes: ''
    };
  }

  private async getItemsInScope(scope: AuditScope): Promise<InventoryItem[]> {
    return [];
  }

  private async generateAuditReport(audit: AuditSession): Promise<void> {
    this.logger.debug(`Generated audit report for: ${audit.id}`);
  }

  private async getAllItems(): Promise<InventoryItem[]> {
    return [];
  }

  private async getRecentActivity(limit: number): Promise<InventoryActivity[]> {
    return [];
  }

  private calculateStatusBreakdown(items: InventoryItem[]): Record<ItemStatus, number> {
    const breakdown: Record<ItemStatus, number> = {} as Record<ItemStatus, number>;
    Object.values(ItemStatus).forEach(status => breakdown[status] = 0);
    items.forEach(item => breakdown[item.status]++);
    return breakdown;
  }

  private calculateConditionBreakdown(items: InventoryItem[]): Record<ItemCondition, number> {
    const breakdown: Record<ItemCondition, number> = {} as Record<ItemCondition, number>;
    Object.values(ItemCondition).forEach(condition => breakdown[condition] = 0);
    items.forEach(item => breakdown[item.condition]++);
    return breakdown;
  }

  private calculateLocationBreakdown(items: InventoryItem[]): Record<string, number> {
    const breakdown: Record<string, number> = {};
    items.forEach(item => {
      const key = `${item.location.building}-${item.location.section}`;
      breakdown[key] = (breakdown[key] || 0) + 1;
    });
    return breakdown;
  }

  private compareLocations(loc1: ItemLocation, loc2: Partial<ItemLocation>): boolean {
    return loc1.building === loc2.building &&
           loc1.section === loc2.section &&
           loc1.shelf === loc2.shelf;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}