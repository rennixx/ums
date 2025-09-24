import { Module } from '@nestjs/common';

// Services
import { CatalogManagementService } from './services/catalog-management.service';
import { CirculationManagementService } from './services/circulation-management.service';
import { DigitalResourcePortalService } from './services/digital-resource-portal.service';
import { UserAccountManagementService } from './services/user-account-management.service';
import { FineCalculationService } from './services/fine-calculation.service';
import { ReservationSystemService } from './services/reservation-system.service';
import { InventoryManagementService } from './services/inventory-management.service';
import { UsageAnalyticsService } from './services/usage-analytics.service';

// Controllers
import { CatalogController } from './controllers/catalog.controller';
import { 
  CirculationController,
  DigitalResourceController,
  UserController,
  FinesController,
  ReservationsController,
  InventoryController,
  AnalyticsController 
} from './controllers';

@Module({
  controllers: [
    CatalogController,
    CirculationController,
    DigitalResourceController,
    UserController,
    FinesController,
    ReservationsController,
    InventoryController,
    AnalyticsController
  ],
  providers: [
    CatalogManagementService,
    CirculationManagementService,
    DigitalResourcePortalService,
    UserAccountManagementService,
    FineCalculationService,
    ReservationSystemService,
    InventoryManagementService,
    UsageAnalyticsService
  ],
  exports: [
    CatalogManagementService,
    CirculationManagementService,
    DigitalResourcePortalService,
    UserAccountManagementService,
    FineCalculationService,
    ReservationSystemService,
    InventoryManagementService,
    UsageAnalyticsService
  ]
})
export class LibraryModule {}