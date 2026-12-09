import FootwearDashboard from './FootwearDashboard';
import GarmentsDashboard from './GarmentsDashboard';
import SupermartDashboard from './SupermartDashboard';
import PerfumeDashboard from './PerfumeDashboard';
import CosmeticsDashboard from './CosmeticsDashboard';
import RestaurantDashboard from './RestaurantDashboard';
import PharmacyDashboard from './PharmacyDashboard';
import WholesaleDashboard from './WholesaleDashboard';
import { normalizeBusinessType } from '../../../config/businessVerticals';

export const MODULE_DASHBOARD_COMPONENTS = {
  FOOTWEAR: FootwearDashboard,
  GARMENTS: GarmentsDashboard,
  PERFUME: PerfumeDashboard,
  COSMETICS: CosmeticsDashboard,
  RESTAURANT_CAFE: RestaurantDashboard,
  PHARMACY: PharmacyDashboard,
  WHOLESALE: WholesaleDashboard,
  SUPERMARKET: SupermartDashboard,
  GENERAL_STORE: SupermartDashboard,
};

export const getModuleDashboardComponent = (businessType) => {
  const normalized = normalizeBusinessType(businessType);
  return MODULE_DASHBOARD_COMPONENTS[normalized] || SupermartDashboard;
};

export {
  FootwearDashboard,
  GarmentsDashboard,
  SupermartDashboard,
  PerfumeDashboard,
  CosmeticsDashboard,
  RestaurantDashboard,
  PharmacyDashboard,
  WholesaleDashboard,
};
