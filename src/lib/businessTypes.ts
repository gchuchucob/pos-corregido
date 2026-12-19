import type { LucideIcon } from 'lucide-react';
import {
  ShoppingCart,
  Pill,
  BookOpen,
  Wrench,
  Shirt,
  Smartphone,
  Scissors,
  PawPrint,
  Building2,
} from 'lucide-react';

export interface BusinessTypeConfig {
  id: string;
  label: string;
  description: string;
  Icon: LucideIcon;
  iconColor: string;
  categories: string[];
}

export const BUSINESS_TYPES: BusinessTypeConfig[] = [
  {
    id: 'tienda',
    label: 'Abarrotes / Tienda',
    description: 'Tienda de conveniencia, miscelánea, minisuper',
    Icon: ShoppingCart,
    iconColor: 'text-amber-600',
    categories: [
      'Abarrotes', 'Bebidas', 'Lácteos', 'Carnes y Embutidos',
      'Frutas y Verduras', 'Panadería', 'Botanas y Dulces',
      'Limpieza', 'Higiene Personal', 'Tabaquería', 'Otros',
    ],
  },
  {
    id: 'farmacia',
    label: 'Farmacia',
    description: 'Medicamentos, productos de salud',
    Icon: Pill,
    iconColor: 'text-emerald-600',
    categories: [
      'Medicamentos', 'Genéricos', 'Vitaminas y Suplementos',
      'Cuidado Personal', 'Higiene', 'Bebés', 'Curaciones',
      'Aparatos Médicos', 'Naturistas', 'Otros',
    ],
  },
  {
    id: 'papeleria',
    label: 'Papelería',
    description: 'Útiles escolares, copias, impresiones',
    Icon: BookOpen,
    iconColor: 'text-blue-600',
    categories: [
      'Útiles Escolares', 'Cuadernos y Libretas', 'Escritura',
      'Papeles e Impresión', 'Arte y Manualidades', 'Mochilas y Estuches',
      'Tecnología', 'Juguetes', 'Regalos', 'Servicios', 'Otros',
    ],
  },
  {
    id: 'ferreteria',
    label: 'Ferretería',
    description: 'Herramientas, material de construcción',
    Icon: Wrench,
    iconColor: 'text-orange-600',
    categories: [
      'Herramientas Manuales', 'Herramientas Eléctricas', 'Tornillería',
      'Plomería', 'Electricidad', 'Pinturas', 'Adhesivos y Selladores',
      'Cerrajería', 'Jardinería', 'Material de Construcción', 'Otros',
    ],
  },
  {
    id: 'ropa',
    label: 'Ropa y Calzado',
    description: 'Tienda de ropa, boutique, zapatería',
    Icon: Shirt,
    iconColor: 'text-rose-600',
    categories: [
      'Ropa de Mujer', 'Ropa de Hombre', 'Ropa de Niño', 'Ropa de Bebé',
      'Calzado', 'Accesorios', 'Ropa Interior', 'Ropa Deportiva',
      'Bolsos y Carteras', 'Joyería y Bisutería', 'Otros',
    ],
  },
  {
    id: 'electronica',
    label: 'Electrónica / Celulares',
    description: 'Venta y reparación de equipos electrónicos',
    Icon: Smartphone,
    iconColor: 'text-violet-600',
    categories: [
      'Celulares', 'Accesorios de Celular', 'Fundas y Protectores',
      'Cargadores y Cables', 'Audífonos y Bocinas', 'Computadoras',
      'Tablets', 'Videojuegos', 'Reparaciones', 'Otros',
    ],
  },
  {
    id: 'belleza',
    label: 'Estética / Belleza',
    description: 'Salón de belleza, barbería, cosméticos',
    Icon: Scissors,
    iconColor: 'text-fuchsia-600',
    categories: [
      'Cortes', 'Tintes y Color', 'Tratamientos Capilares',
      'Maquillaje', 'Uñas', 'Cuidado de Piel', 'Productos Capilares',
      'Perfumería', 'Servicios', 'Otros',
    ],
  },
  {
    id: 'veterinaria',
    label: 'Veterinaria / Mascotas',
    description: 'Productos y servicios para mascotas',
    Icon: PawPrint,
    iconColor: 'text-teal-600',
    categories: [
      'Alimento para Perro', 'Alimento para Gato', 'Accesorios',
      'Higiene y Limpieza', 'Juguetes', 'Medicamentos',
      'Consultas', 'Vacunas', 'Estética Canina', 'Otros',
    ],
  },
  {
    id: 'otro',
    label: 'Otro giro',
    description: 'Mi negocio no está en la lista',
    Icon: Building2,
    iconColor: 'text-slate-500',
    categories: [
      'Productos', 'Servicios', 'Accesorios', 'Refacciones',
      'Consumibles', 'Equipos', 'Otros',
    ],
  },
];

export function getBusinessType(id: string | undefined): BusinessTypeConfig | undefined {
  return BUSINESS_TYPES.find(t => t.id === id);
}

export function getCategoriesForType(id: string | undefined): string[] {
  return getBusinessType(id)?.categories ?? BUSINESS_TYPES[BUSINESS_TYPES.length - 1].categories;
}
