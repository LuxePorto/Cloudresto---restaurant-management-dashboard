export enum Page {
  Dashboard = 'Dashboard',
  POS = 'POS',
  Orders = 'Orders',
  Menu = 'Menu',
  Inventory = 'Inventory',
  Staff = 'Staff',
  Tables = 'Tables',
  KDS = 'KDS',
  Loyalty = 'Loyalty',
  Reservations = 'Reservations',
  Reports = 'Reports',
  Settings = 'Settings',
}

export enum OrderType {
  DineIn = 'Dine-In',
  Takeaway = 'Takeaway',
  Delivery = 'Delivery',
}

export enum OrderStatus {
  Pending = 'Pending',
  Preparing = 'Preparing',
  Ready = 'Ready',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled',
}

export enum PaymentStatus {
  Unpaid = 'Unpaid',
  Paid = 'Paid',
}

export enum StaffRole {
    Admin = 'Admin',
    Manager = 'Manager',
    Cashier = 'Cashier',
    Waiter = 'Waiter',
}

export interface RecipeItem {
  inventoryItemId: string;
  quantity: number;
}

export interface MenuItemOptionChoice {
  id: string;
  name: string;
  priceAdjustment: number;
}

export interface MenuItemOptionGroup {
  id: string;
  name: string;
  type: 'required' | 'optional' | 'multiple';
  choices: MenuItemOptionChoice[];
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description?: string;
  allergens?: string[];
  isAvailable: boolean;
  stock: number; // Represents a manual limit or total produced
  recipe?: RecipeItem[];
  options?: MenuItemOptionGroup[];
  calculatedStock?: number; // Represents stock based on ingredients
}

export interface SelectedOption {
    groupName: string;
    choiceName: string;
    priceAdjustment: number;
}

export interface OrderItem {
  id: string; // Unique ID for this specific item in the cart
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
  selectedOptions?: SelectedOption[];
}

export interface Order {
  id: string;
  type: OrderType;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: Date;
  isPriority: boolean;
  notes?: string;
  tableId?: string;
  customerId?: string;
  staffId?: string;
  pointsEarned?: number;
  pointsRedeemed?: number;
  redeemedDiscount?: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: 'Cash' | 'Card';
  cashReceived?: number;
  isCustomerPlaced?: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  unit: 'kg' | 'g' | 'l' | 'ml' | 'pcs';
  lowStockThreshold: number;
}

export interface StaffMember {
    id: string;
    name: string;
    role: StaffRole;
    lastLogin: Date;
    avatarUrl: string;
}

export interface Customer {
    id: string;
    name: string;
    phone: string;
    points: number;
}

export interface Area {
    id: string;
    name: string;
}

export interface RestaurantTable {
    id: string;
    name: string;
    capacity: number;
    status: 'available' | 'occupied' | 'reserved';
    areaId: string;
    orderId?: string;
    reservationId?: string;
    mergedId?: string;
    shape: 'square' | 'round';
    x: number;
    y: number;
}

export interface Reservation {
    id: string;
    tableId: string;
    customerName: string;
    reservationTime: Date;
    partySize: number;
    status: 'confirmed' | 'completed' | 'cancelled';
}

export interface Branch {
    id: string;
    name: string;
    address: string;
}

export interface DailyRevenue {
    date: string;
    revenue: number;
}

export interface TopSellingItem {
    name: string;
    sales: number;
}

export interface OrderTypeDistribution {
    name: OrderType;
    value: number;
}