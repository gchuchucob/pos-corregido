import { Role } from '../types';

export type Permission =
  | 'void_sale'
  | 'manage_inventory'
  | 'manage_settings'
  | 'manage_team'
  | 'view_reports'
  | 'view_profits'
  | 'adjust_stock'
  | 'apply_discount'
  | 'create_product';

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  cashier: ['adjust_stock', 'create_product'],
  supervisor: ['void_sale', 'manage_inventory', 'view_reports', 'adjust_stock', 'apply_discount', 'create_product'],
  owner: ['void_sale', 'manage_inventory', 'view_reports', 'view_profits', 'manage_settings', 'manage_team', 'adjust_stock', 'apply_discount', 'create_product'],
};

/** Sin rol conocido no hay permisos. */
export function hasPermission(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Encargado',
  supervisor: 'Supervisor',
  cashier: 'Cajero',
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  owner: 'Dueño del negocio. Acceso completo, incluido el equipo y la configuración.',
  supervisor: 'Vende, maneja inventario, anula ventas y ve reportes.',
  cashier: 'Vende, registra clientes, da de alta artículos y hace entradas o salidas de stock por devolución, caducidad o ajuste.',
};

export const PERMISSION_DENIED_MESSAGE: Record<Permission, string> = {
  void_sale: 'Solo el encargado o un supervisor pueden anular ventas.',
  manage_inventory: 'Solo el encargado o un supervisor pueden modificar el inventario.',
  manage_settings: 'Solo el encargado puede modificar la configuración.',
  manage_team: 'Solo el encargado puede administrar el equipo.',
  view_reports: 'Solo el encargado o un supervisor pueden ver los reportes.',
  view_profits: 'Solo el encargado puede ver costos y ganancias.',
  adjust_stock: 'Tu rol no permite ajustar existencias.',
  apply_discount: 'Solo el encargado o un supervisor pueden aplicar descuentos.',
  create_product: 'Tu rol no permite dar de alta artículos.',
};
