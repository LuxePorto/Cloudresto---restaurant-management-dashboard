import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { 
    MenuItem, Order, InventoryItem, StaffMember, OrderStatus, RestaurantTable,
    OrderType, StaffRole, DailyRevenue, TopSellingItem, OrderTypeDistribution, Branch, Area,
    Reservation, RecipeItem, Customer, OrderItem, PaymentStatus
} from '../types';

// --- HELPER ---
const generateId = () => Math.random().toString(36).substr(2, 9);
export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  message: string;
  type: ToastType;
}

// --- INITIAL MOCK DATA ---
const initialAreas: Area[] = [
    { id: 'area-1', name: 'Main Dining' },
    { id: 'area-2', name: 'Patio' },
];

const initialCustomers: Customer[] = [
    { id: generateId(), name: 'Loyal Larry', phone: '555-000-1111', points: 250 },
    { id: generateId(), name: 'Regular Rita', phone: '555-000-2222', points: 85 },
    { id: generateId(), name: 'Frequent Fred', phone: '555-000-3333', points: 510 },
];

const initialInventory: InventoryItem[] = [
    { id: 'inv-1', name: 'Pizza Dough', stock: 50, unit: 'kg', lowStockThreshold: 10 },
    { id: 'inv-2', name: 'Tomato Sauce', stock: 4, unit: 'l', lowStockThreshold: 5 },
    { id: 'inv-3', name: 'Mozzarella Cheese', stock: 40, unit: 'kg', lowStockThreshold: 8 },
    { id: 'inv-4', name: 'Flour', stock: 100, unit: 'kg', lowStockThreshold: 10 },
    { id: 'inv-5', name: 'Coffee Beans', stock: 15, unit: 'kg', lowStockThreshold: 5 },
    { id: 'inv-6', name: 'Pepperoni', stock: 3, unit: 'kg', lowStockThreshold: 4 },
    { id: 'inv-7', name: 'Pasta', stock: 30, unit: 'kg', lowStockThreshold: 5 },
    { id: 'inv-8', name: 'Lettuce', stock: 2, unit: 'kg', lowStockThreshold: 3 },
    { id: 'inv-9', name: 'Ladyfingers', stock: 10, unit: 'kg', lowStockThreshold: 2 },
    { id: 'inv-10', name: 'Milk', stock: 20, unit: 'l', lowStockThreshold: 5 },
    { id: 'inv-11', name: 'Mushrooms', stock: 5, unit: 'kg', lowStockThreshold: 1 },
];

const initialMenuItems: MenuItem[] = [
  { id: generateId(), name: 'Margherita Pizza', category: 'Pizza', price: 12.99, imageUrl: 'https://picsum.photos/seed/pizza1/400/300', isAvailable: true, stock: 20,
    description: "A classic Italian pizza with a crisp crust, tangy tomato sauce, fresh mozzarella, and aromatic basil. Simple, yet bursting with flavor.",
    allergens: ['Gluten', 'Dairy'],
    recipe: [
        { inventoryItemId: 'inv-1', quantity: 0.3 }, // 300g
        { inventoryItemId: 'inv-2', quantity: 0.15 }, // 150ml
        { inventoryItemId: 'inv-3', quantity: 0.2 }, // 200g
    ],
    options: [
        {
            id: generateId(), name: 'Size', type: 'required',
            choices: [
                { id: generateId(), name: 'Regular', priceAdjustment: 0 },
                { id: generateId(), name: 'Large', priceAdjustment: 3.00 },
                { id: generateId(), name: 'Extra Large', priceAdjustment: 5.00 },
            ]
        },
        {
            id: generateId(), name: 'Extra Toppings', type: 'multiple',
            choices: [
                { id: generateId(), name: 'Extra Cheese', priceAdjustment: 1.50 },
                { id: generateId(), name: 'Mushrooms', priceAdjustment: 1.00 },
            ]
        }
    ]
  },
  { id: generateId(), name: 'Pepperoni Pizza', category: 'Pizza', price: 14.99, imageUrl: 'https://picsum.photos/seed/pizza2/400/300', isAvailable: true, stock: 15,
    description: "The timeless favorite. Generous slices of spicy pepperoni layered over mozzarella cheese and our signature tomato sauce.",
    allergens: ['Gluten', 'Dairy'],
    recipe: [
        { inventoryItemId: 'inv-1', quantity: 0.3 },
        { inventoryItemId: 'inv-2', quantity: 0.15 },
        { inventoryItemId: 'inv-3', quantity: 0.2 },
        { inventoryItemId: 'inv-6', quantity: 0.1 },
    ],
    options: [
      {
          id: generateId(), name: 'Size', type: 'required',
          choices: [
              { id: generateId(), name: 'Regular', priceAdjustment: 0 },
              { id: generateId(), name: 'Large', priceAdjustment: 3.00 },
          ]
      },
       {
          id: generateId(), name: 'Crust', type: 'optional',
          choices: [
              { id: generateId(), name: 'Stuffed Crust', priceAdjustment: 2.50 },
              { id: generateId(), name: 'Thin Crust', priceAdjustment: 0 },
          ]
      }
    ]
  },
  { id: generateId(), name: 'Spaghetti Carbonara', category: 'Pasta', price: 15.50, imageUrl: 'https://picsum.photos/seed/pasta1/400/300', isAvailable: true, stock: 25, 
    description: "A Roman classic. Al dente spaghetti tossed in a creamy sauce of eggs, Pecorino cheese, black pepper, and crispy guanciale.",
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    recipe: [{ inventoryItemId: 'inv-7', quantity: 0.25 }]
  },
  { id: generateId(), name: 'Lasagna', category: 'Pasta', price: 16.00, imageUrl: 'https://picsum.photos/seed/pasta2/400/300', isAvailable: true, stock: 0, 
    description: "Layers of fresh pasta, rich bolognese sauce, creamy béchamel, and Parmesan cheese, baked to golden perfection.",
    allergens: ['Gluten', 'Dairy'],
    recipe: [{ inventoryItemId: 'inv-7', quantity: 0.3 }]
  },
  { id: generateId(), name: 'Caesar Salad', category: 'Salads', price: 9.75, imageUrl: 'https://picsum.photos/seed/salad1/400/300', isAvailable: true, stock: 30,
    description: "Crisp romaine lettuce, crunchy croutons, and shaved Parmesan, all tossed in our house-made Caesar dressing.",
    allergens: ['Gluten', 'Dairy', 'Fish'],
    recipe: [{ inventoryItemId: 'inv-8', quantity: 0.4 }]
  },
  { id: generateId(), name: 'Tiramisu', category: 'Desserts', price: 7.50, imageUrl: 'https://picsum.photos/seed/dessert1/400/300', isAvailable: true, stock: 18, 
    description: "A delightful Italian dessert with coffee-soaked ladyfingers, layered with a rich and airy mascarpone cream, and dusted with cocoa powder.",
    allergens: ['Gluten', 'Dairy', 'Eggs'],
    recipe: [{ inventoryItemId: 'inv-9', quantity: 0.2 }]
  },
  { id: generateId(), name: 'Espresso', category: 'Beverages', price: 3.00, imageUrl: 'https://picsum.photos/seed/coffee1/400/300', isAvailable: true, stock: 50, 
    description: "A single, intense shot of freshly brewed coffee with a rich crema. The perfect pick-me-up.",
    recipe: [{ inventoryItemId: 'inv-5', quantity: 0.02 }]
  },
  { id: generateId(), name: 'Latte', category: 'Beverages', price: 4.50, imageUrl: 'https://picsum.photos/seed/coffee2/400/300', isAvailable: true, stock: 40, 
    description: "A smooth, creamy coffee made with a shot of espresso and steamed milk, topped with a light layer of foam.",
    allergens: ['Dairy'],
    recipe: [{ inventoryItemId: 'inv-5', quantity: 0.02 }, { inventoryItemId: 'inv-10', quantity: 0.2 }]
  },
];

const initialStaff: StaffMember[] = [
  { id: generateId(), name: 'Admin User', role: StaffRole.Admin, lastLogin: new Date(Date.now() - (15 * 60 * 1000)), avatarUrl: 'https://picsum.photos/seed/admin/100' },
  { id: generateId(), name: 'Jane Doe', role: StaffRole.Manager, lastLogin: new Date(Date.now() - (2 * 60 * 60 * 1000)), avatarUrl: 'https://picsum.photos/seed/jane/100' },
  { id: generateId(), name: 'John Smith', role: StaffRole.Waiter, lastLogin: new Date(Date.now() - (24 * 60 * 60 * 1000)), avatarUrl: 'https://picsum.photos/seed/john/100' },
  { id: generateId(), name: 'Emily White', role: StaffRole.Cashier, lastLogin: new Date(Date.now() - (3 * 24 * 60 * 60 * 1000)), avatarUrl: 'https://picsum.photos/seed/emily/100' },
];

const initialTables: RestaurantTable[] = Array.from({ length: 12 }, (_, i) => ({
    id: `tbl-${i}`,
    name: `T${i + 1}`,
    capacity: (i % 3 === 0) ? 6 : (i % 2 === 0) ? 4 : 2,
    status: 'available',
    areaId: i < 7 ? initialAreas[0].id : initialAreas[1].id,
    shape: (i % 3 === 0) ? 'round' : 'square',
    x: (i % 4) * 120 + 50,
    y: Math.floor(i / 4) * 120 + 50
}));

const initialOrders: Order[] = Array.from({ length: 25 }, (_, i) => {
    const items: OrderItem[] = [ { id: generateId(), menuItem: initialMenuItems[Math.floor(Math.random() * initialMenuItems.length)], quantity: Math.ceil(Math.random() * 2) } ];
    const subtotal = items.reduce((acc, item) => acc + item.menuItem.price * item.quantity, 0);
    const total = subtotal * 1.08;
    const isDineIn = Math.random() > 0.3;
    const orderType = isDineIn ? OrderType.DineIn : [OrderType.Takeaway, OrderType.Delivery][Math.floor(Math.random() * 2)];
    const status = Object.values(OrderStatus)[Math.floor(Math.random() * 5)];
    const paymentStatus = (status === OrderStatus.Delivered || status === OrderStatus.Cancelled) ? PaymentStatus.Paid : PaymentStatus.Unpaid;

    return { 
        id: `ORD-${1001 + i}`, 
        type: orderType, 
        items, 
        subtotal, 
        discount: 0,
        redeemedDiscount: 0,
        total, 
        status,
        paymentStatus,
        paymentMethod: paymentStatus === PaymentStatus.Paid ? (Math.random() > 0.5 ? 'Cash' : 'Card') : undefined,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), 
        tableId: orderType === OrderType.DineIn ? initialTables[Math.floor(Math.random() * initialTables.length)].id : undefined,
        staffId: initialStaff[Math.floor(Math.random() * initialStaff.length)].id,
        isPriority: false,
        notes: i % 5 === 0 ? 'Customer is allergic to peanuts. Please be extra careful.' : undefined,
    };
});

const initialReservations: Reservation[] = [
    { id: generateId(), tableId: 'tbl-3', customerName: 'John Doe', reservationTime: new Date(Date.now() + 2 * 60 * 60 * 1000), partySize: 5, status: 'confirmed' }
];
initialTables[3].status = 'reserved';
initialTables[3].reservationId = initialReservations[0].id;


const initialBranches: Branch[] = [{id: generateId(), name: 'Main Branch (HQ)', address: '123 Culinary Lane, Foodville'}];

// --- CONTEXT DEFINITION ---
interface DataContextType {
    // State
    menuItems: MenuItem[];
    orders: Order[];
    inventory: InventoryItem[];
    staff: StaffMember[];
    customers: Customer[];
    tables: RestaurantTable[];
    reservations: Reservation[];
    branches: Branch[];
    areas: Area[];
    toastMessage: ToastMessage | null;
    editingOrderId: string | null;
    taxRate: number;

    // Derived Data
    totalSales: number;
    dailyRevenue: DailyRevenue[];
    topSellingItems: TopSellingItem[];
    orderTypeDistribution: OrderTypeDistribution[];
    lowStockItems: InventoryItem[];

    // Actions
    addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
    updateMenuItem: (item: MenuItem) => void;
    deleteMenuItem: (id: string) => void;
    addOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus' | 'staffId'> & { isCustomerPlaced?: boolean }) => void;
    updateOrder: (orderId: string, updatedOrderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus'>) => void;
    updateOrderStatus: (orderId: string, newStatus: OrderStatus) => void;
    completeOrderPayment: (orderId: string, method: 'Cash' | 'Card', cashReceived?: number) => void;
    toggleOrderPriority: (orderId: string) => void;
    updateOrderNotes: (orderId: string, notes: string) => void;
    addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
    updateInventoryItem: (item: InventoryItem) => void;
    addStaffMember: (item: Omit<StaffMember, 'id' | 'lastLogin'>) => void;
    updateStaffMember: (item: StaffMember) => void;
    deleteStaffMember: (id: string) => void;
    addCustomer: (item: Omit<Customer, 'id' | 'points'>) => Customer | undefined;
    addTable: (item: Omit<RestaurantTable, 'id' | 'status' | 'orderId' | 'reservationId' | 'mergedId'>) => void;
    updateTable: (item: RestaurantTable) => void;
    deleteTable: (id: string) => void;
    deleteMultipleTables: (ids: string[]) => void;
    mergeTables: (tableIds: string[]) => void;
    unmergeTables: (tableId: string) => void;
    addReservation: (item: Omit<Reservation, 'id' | 'status'>) => void;
    updateReservation: (item: Reservation) => void;
    deleteReservation: (id: string) => void;
    addBranch: (item: Omit<Branch, 'id'>) => void;
    addArea: (item: Omit<Area, 'id'>) => void;
    updateArea: (item: Area) => void;
    deleteArea: (id: string) => void;
    setToast: (message: string, type?: ToastType) => void;
    startEditingOrder: (orderId: string) => void;
    clearEditingOrder: () => void;
    updateTaxRate: (newRate: number) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>(initialMenuItems);
    const [orders, setOrders] = useState<Order[]>(initialOrders);
    const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
    const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
    const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
    const [tables, setTables] = useState<RestaurantTable[]>(initialTables);
    const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
    const [branches, setBranches] = useState<Branch[]>(initialBranches);
    const [areas, setAreas] = useState<Area[]>(initialAreas);
    const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);
    const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
    const [taxRate, setTaxRate] = useState<number>(8);


    // --- ACTIONS ---
    const setToast = (message: string, type: ToastType = 'success') => {
        setToastMessage({ message, type });
        setTimeout(() => setToastMessage(null), 3000);
    };

    const updateTaxRate = (newRate: number) => {
        if (newRate >= 0 && newRate <= 100) {
            setTaxRate(newRate);
        } else {
            setToast("Please enter a valid tax rate between 0 and 100.", "error");
        }
    };

    // Edit Order State
    const startEditingOrder = (orderId: string) => setEditingOrderId(orderId);
    const clearEditingOrder = () => setEditingOrderId(null);

    // Menu
    const addMenuItem = (item: Omit<MenuItem, 'id'>) => setMenuItems(prev => [...prev, { ...item, id: generateId() }]);
    const updateMenuItem = (item: MenuItem) => setMenuItems(prev => prev.map(i => i.id === item.id ? item : i));
    const deleteMenuItem = (id: string) => {
        const isItemInActiveOrder = orders.some(order =>
            (order.status === OrderStatus.Pending || order.status === OrderStatus.Preparing) &&
            order.items.some(item => item.menuItem.id === id)
        );

        if (isItemInActiveOrder) {
            setToast("Cannot delete item. It is part of an active order in the kitchen.", "error");
            return;
        }
        setMenuItems(prev => prev.filter(i => i.id !== id));
    };

    // Order
    const addOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus' | 'staffId'> & { isCustomerPlaced?: boolean }) => {
        const newOrder: Order = {
            ...orderData,
            id: `ORD-${1000 + orders.length + 1}`,
            createdAt: new Date(),
            status: OrderStatus.Pending,
            paymentStatus: PaymentStatus.Unpaid,
            isCustomerPlaced: orderData.isCustomerPlaced || false,
            staffId: orderData.isCustomerPlaced ? undefined : initialStaff[0].id, // Assign Admin User by default unless customer-placed
        };
        setOrders(prev => [newOrder, ...prev]);

        // Update customer points
        if (newOrder.customerId && (newOrder.pointsEarned || newOrder.pointsRedeemed)) {
            setCustomers(prev => prev.map(c => {
                if (c.id === newOrder.customerId) {
                    const earned = newOrder.pointsEarned || 0;
                    const redeemed = newOrder.pointsRedeemed || 0;
                    return { ...c, points: c.points + earned - redeemed };
                }
                return c;
            }));
        }


        if (newOrder.type === OrderType.DineIn && newOrder.tableId) {
            const mainTable = tables.find(t => t.id === newOrder.tableId);
            const tableIdsToUpdate = mainTable?.mergedId 
                ? tables.filter(t => t.mergedId === mainTable.mergedId).map(t => t.id)
                : [newOrder.tableId];

            const reservationIdToComplete = mainTable?.reservationId;
            if(mainTable?.status === 'reserved' && reservationIdToComplete) {
                setReservations(prev => prev.map(r => r.id === reservationIdToComplete ? {...r, status: 'completed'} : r));
            }

            setTables(prev => prev.map(t => 
                tableIdsToUpdate.includes(t.id) ? { ...t, status: 'occupied', orderId: newOrder.id, reservationId: undefined } : t
            ));
        }

        // Deduct stock from menu item count
        newOrder.items.forEach(orderItem => {
            // Find the most recent version of the item from state to avoid race conditions
            const freshMenuItem = menuItems.find(mi => mi.id === orderItem.menuItem.id);
            if (freshMenuItem) {
                updateMenuItem({
                    ...freshMenuItem,
                    stock: freshMenuItem.stock - orderItem.quantity
                });
            }
        });

        // Deduct ingredient stock based on recipe
        setInventory(currentInventory => {
            const newInventory = JSON.parse(JSON.stringify(currentInventory));
            newOrder.items.forEach(orderItem => {
                const freshMenuItem = menuItems.find(mi => mi.id === orderItem.menuItem.id);
                if (freshMenuItem && freshMenuItem.recipe) {
                    freshMenuItem.recipe.forEach(recipeItem => {
                        const inventoryIndex = newInventory.findIndex((invItem: InventoryItem) => invItem.id === recipeItem.inventoryItemId);
                        if (inventoryIndex > -1) {
                            const totalDeduction = recipeItem.quantity * orderItem.quantity;
                            newInventory[inventoryIndex].stock -= totalDeduction;
                            // handle floating point issues
                            newInventory[inventoryIndex].stock = parseFloat(newInventory[inventoryIndex].stock.toPrecision(15));
                        }
                    });
                }
            });
            return newInventory;
        });
    };

    const updateOrder = (orderId: string, updatedOrderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus'>) => {
        const originalOrder = orders.find(o => o.id === orderId);
        if (!originalOrder) {
            setToast("Could not find order to update.", "error");
            return;
        }
        
        // Create copies of state to modify
        let newInventory = [...inventory];
        let newCustomers = [...customers];
        let newTables = [...tables];

        // 1. Reverse original effects
        // Inventory
        originalOrder.items.forEach(item => {
            if (item.menuItem.recipe) {
                item.menuItem.recipe.forEach(recipeItem => {
                    const invIndex = newInventory.findIndex(i => i.id === recipeItem.inventoryItemId);
                    if(invIndex > -1) newInventory[invIndex] = {...newInventory[invIndex], stock: newInventory[invIndex].stock + (recipeItem.quantity * item.quantity)};
                });
            }
        });
        // Customer Points
        if(originalOrder.customerId) {
            const custIndex = newCustomers.findIndex(c => c.id === originalOrder.customerId);
            if(custIndex > -1) {
                const originalEarned = originalOrder.pointsEarned || 0;
                const originalRedeemed = originalOrder.pointsRedeemed || 0;
                newCustomers[custIndex] = {...newCustomers[custIndex], points: newCustomers[custIndex].points - originalEarned + originalRedeemed};
            }
        }
        
        // 2. Apply new effects
        // Inventory
        updatedOrderData.items.forEach(item => {
            const menuItem = menuItems.find(m => m.id === item.menuItem.id);
            if (menuItem?.recipe) {
                menuItem.recipe.forEach(recipeItem => {
                    const invIndex = newInventory.findIndex(i => i.id === recipeItem.inventoryItemId);
                    if(invIndex > -1) newInventory[invIndex] = {...newInventory[invIndex], stock: newInventory[invIndex].stock - (recipeItem.quantity * item.quantity)};
                });
            }
        });
        // Customer Points
        if (updatedOrderData.customerId) {
            const custIndex = newCustomers.findIndex(c => c.id === updatedOrderData.customerId);
            if(custIndex > -1) {
                const newEarned = updatedOrderData.pointsEarned || 0;
                const newRedeemed = updatedOrderData.pointsRedeemed || 0;
                newCustomers[custIndex] = {...newCustomers[custIndex], points: newCustomers[custIndex].points + newEarned - newRedeemed};
            }
        }
        // Tables
        if (originalOrder.tableId !== updatedOrderData.tableId) {
            newTables = newTables.map(t => {
                if (t.id === originalOrder.tableId) return {...t, status: 'available', orderId: undefined};
                if (t.id === updatedOrderData.tableId) return {...t, status: 'occupied', orderId: orderId};
                return t;
            })
        }
        
        // 3. Update states
        setInventory(newInventory);
        setCustomers(newCustomers);
        setTables(newTables);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, ...updatedOrderData } : o));

        setToast("Order updated successfully!");
        clearEditingOrder();
    };
    
    const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
        const orderToUpdate = orders.find(o => o.id === orderId);

        if (orderToUpdate) {
            // When a Dine-In order is completed (Delivered) or Cancelled, we must free up the table.
            if (newStatus === OrderStatus.Delivered || newStatus === OrderStatus.Cancelled) {
                if (orderToUpdate.type === OrderType.DineIn && orderToUpdate.tableId) {
                    const mainTable = tables.find(t => t.id === orderToUpdate.tableId);

                    if (mainTable) {
                        // If the table was part of a merged group, free all tables in that group.
                        const tableIdsToUpdate = mainTable.mergedId
                            ? tables.filter(t => t.mergedId === mainTable.mergedId).map(t => t.id)
                            : [mainTable.id];

                        setTables(prevTables =>
                            prevTables.map(t =>
                                tableIdsToUpdate.includes(t.id)
                                    // Set status to available and clear the orderId.
                                    ? { ...t, status: 'available', orderId: undefined }
                                    : t
                            )
                        );
                    }
                }
            }
        }
    
        setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o)));
    };

    const completeOrderPayment = (orderId: string, method: 'Cash' | 'Card', cashReceived?: number) => {
        const orderToUpdate = orders.find(o => o.id === orderId);
        if (!orderToUpdate) {
            setToast("Order not found.", "error");
            return;
        }

        if (orderToUpdate.type === OrderType.DineIn && orderToUpdate.tableId) {
            const mainTable = tables.find(t => t.id === orderToUpdate.tableId);
            if (mainTable) {
                const tableIdsToUpdate = mainTable.mergedId
                    ? tables.filter(t => t.mergedId === mainTable.mergedId).map(t => t.id)
                    : [mainTable.id];
                setTables(prevTables =>
                    prevTables.map(t =>
                        tableIdsToUpdate.includes(t.id)
                            ? { ...t, status: 'available', orderId: undefined }
                            : t
                    )
                );
            }
        }

        setOrders(prev => prev.map(o => o.id === orderId ? {
            ...o,
            status: OrderStatus.Delivered,
            paymentStatus: PaymentStatus.Paid,
            paymentMethod: method,
            cashReceived: cashReceived,
        } : o));

        setToast("Payment received and order completed!");
    };


    const toggleOrderPriority = (orderId: string) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, isPriority: !o.isPriority } : o));
    };

    const updateOrderNotes = (orderId: string, notes: string) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, notes } : o));
        setToast("Order notes updated.");
    };

    // Inventory
    const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => setInventory(prev => [...prev, {...item, id: generateId()}]);
    const updateInventoryItem = (item: InventoryItem) => setInventory(prev => prev.map(i => i.id === item.id ? item : i));

    // Staff
    const addStaffMember = (item: Omit<StaffMember, 'id' | 'lastLogin'>) => setStaff(prev => [...prev, {...item, id: generateId(), lastLogin: new Date()}]);
    const updateStaffMember = (item: StaffMember) => setStaff(prev => prev.map(s => s.id === item.id ? item : s));
    const deleteStaffMember = (id: string) => {
        const isStaffOnActiveOrder = orders.some(order =>
            (order.status === OrderStatus.Pending || order.status === OrderStatus.Preparing) &&
            order.staffId === id
        );

        if (isStaffOnActiveOrder) {
            setToast("Cannot remove staff member. They are assigned to an active order.", "error");
            return;
        }
        setStaff(prev => prev.filter(s => s.id !== id));
    };
    
    // Customer
    const addCustomer = (item: Omit<Customer, 'id' | 'points'>): Customer | undefined => {
        if (customers.some(c => c.phone === item.phone)) {
            setToast("A customer with this phone number already exists.", "error");
            return;
        }
        const newCustomer = {...item, id: generateId(), points: 0};
        setCustomers(prev => [...prev, newCustomer]);
        setToast("Customer added successfully!");
        return newCustomer;
    };

    // Tables
    const addTable = (item: Omit<RestaurantTable, 'id' | 'status' | 'orderId' | 'reservationId' | 'mergedId'>) => {
        const newTable: RestaurantTable = {
            ...item,
            id: generateId(),
            status: 'available',
            x: item.x ?? 20,
            y: item.y ?? 20,
        };
        setTables(prev => [...prev, newTable]);
    };
    
    const updateTable = (item: RestaurantTable) => {
        const originalTable = tables.find(t => t.id === item.id);
        
        // This check is slightly modified: allow position updates even if merged.
        if (originalTable?.mergedId && (item.name !== originalTable.name || item.capacity !== originalTable.capacity)) {
            setToast("Cannot edit details of a merged table. Please unmerge first.", "error");
            return;
        }

        let tableToUpdate = { ...item };
        if(originalTable?.status === 'reserved' && item.status !== 'reserved' && originalTable.reservationId) {
            const reservationIdToCancel = originalTable.reservationId;
            setReservations(prev => prev.map(r => r.id === reservationIdToCancel ? {...r, status: 'cancelled'} : r));
            tableToUpdate.reservationId = undefined;
        }
        setTables(prev => prev.map(t => t.id === item.id ? tableToUpdate : t));
    };

    const deleteTable = (id: string) => {
        const tableToDelete = tables.find(t => t.id === id);
        if (!tableToDelete) return;

        if (tableToDelete.status === 'occupied' || tableToDelete.status === 'reserved') {
            setToast(`Cannot delete table ${tableToDelete.name} while it is ${tableToDelete.status}.`, "error");
            return;
        }

        if (tableToDelete.mergedId) {
            setToast("Cannot delete a merged table. Please unmerge it first.", "error");
            return;
        }

        setTables(prev => prev.filter(t => t.id !== id));
    };
    
    const deleteMultipleTables = (ids: string[]) => {
        const tablesToDelete = tables.filter(t => ids.includes(t.id));
        const isUndeletable = tablesToDelete.some(t => t.status !== 'available' || t.mergedId);
        if (isUndeletable) {
            setToast("Only available, unmerged tables can be deleted.", "error");
            return;
        }
        setTables(prev => prev.filter(t => !ids.includes(t.id)));
        setToast(`${ids.length} table(s) deleted.`);
    };

    const mergeTables = (tableIds: string[]) => {
        if (tableIds.length < 2) {
            setToast("Select at least two tables to merge.", "error");
            return;
        }
        const tablesToMerge = tables.filter(t => tableIds.includes(t.id));
        const allAvailable = tablesToMerge.every(t => t.status === 'available');
        if (!allAvailable) {
            setToast("Only available tables can be merged.", "error");
            return;
        }

        const mergeId = `mrg-${generateId()}`;
        setTables(prev => prev.map(t => 
            tableIds.includes(t.id) ? { ...t, mergedId: mergeId } : t
        ));
        setToast("Tables merged successfully!");
    };

    const unmergeTables = (tableId: string) => {
        const table = tables.find(t => t.id === tableId);
        if (!table || !table.mergedId) return;
        
        const mergeId = table.mergedId;
        setTables(prev => prev.map(t => 
            t.mergedId === mergeId ? { ...t, mergedId: undefined, status: 'available', orderId: undefined, reservationId: undefined } : t
        ));
        setToast("Table group unmerged.");
    };

    // Reservations
    const addReservation = (item: Omit<Reservation, 'id' | 'status'>) => {
        const newReservation = {...item, id: `RES-${100 + reservations.length + 1}`, status: 'confirmed' as const };
        setReservations(prev => [newReservation, ...prev]);

        const mainTable = tables.find(t => t.id === item.tableId);
        const tableIdsToUpdate = mainTable?.mergedId 
            ? tables.filter(t => t.mergedId === mainTable.mergedId).map(t => t.id)
            : [item.tableId];
        
        setTables(prev => prev.map(t => 
            tableIdsToUpdate.includes(t.id) ? { ...t, status: 'reserved', reservationId: newReservation.id } : t
        ));
    };

    const updateReservation = (item: Reservation) => {
        const originalReservation = reservations.find(r => r.id === item.id);
        setReservations(prev => prev.map(r => r.id === item.id ? item : r));
        
        if (originalReservation && originalReservation.tableId !== item.tableId) {
            const oldMainTable = tables.find(t => t.id === originalReservation.tableId);
            const oldTableIds = oldMainTable?.mergedId ? tables.filter(t => t.mergedId === oldMainTable.mergedId).map(t => t.id) : [originalReservation.tableId];

            const newMainTable = tables.find(t => t.id === item.tableId);
            const newTableIds = newMainTable?.mergedId ? tables.filter(t => t.mergedId === newMainTable.mergedId).map(t => t.id) : [item.tableId];

            setTables(prev => prev.map(t => {
                if (oldTableIds.includes(t.id)) {
                    return { ...t, status: 'available', reservationId: undefined };
                }
                if (newTableIds.includes(t.id)) {
                    return { ...t, status: 'reserved', reservationId: item.id };
                }
                return t;
            }));
        }
    };

    const deleteReservation = (id: string) => {
        const resToCancel = reservations.find(r => r.id === id);
        if (resToCancel) {
            setReservations(prev => prev.map(r => r.id === id ? {...r, status: 'cancelled'} : r));
            
            const mainTable = tables.find(t => t.id === resToCancel.tableId);
            const tableIdsToUpdate = mainTable?.mergedId 
                ? tables.filter(t => t.mergedId === mainTable.mergedId).map(t => t.id)
                : [resToCancel.tableId];
            
            setTables(prev => prev.map(t => tableIdsToUpdate.includes(t.id) ? {...t, status: 'available', reservationId: undefined} : t));
        }
    };


    // Branches
    const addBranch = (item: Omit<Branch, 'id'>) => setBranches(prev => [...prev, {...item, id: generateId()}]);
    
    // Areas
    const addArea = (item: Omit<Area, 'id'>) => setAreas(prev => [...prev, {...item, id: generateId()}]);
    const updateArea = (item: Area) => setAreas(prev => prev.map(a => a.id === item.id ? item : a));
    const deleteArea = (id: string) => {
        const tablesInArea = tables.filter(t => t.areaId === id);
        if (tablesInArea.length > 0) {
            setToast("Cannot delete area. Please remove all tables from this area first.", "error");
            return;
        }
        setAreas(prev => prev.filter(a => a.id !== id));
    };


    // --- DERIVED DATA (recalculated on change) ---

    const menuItemsWithCalculatedStock = useMemo(() => {
        return menuItems.map(item => {
            if (!item.recipe || item.recipe.length === 0) {
                // If no recipe, availability is based on its own stock count.
                return {
                    ...item,
                    calculatedStock: item.stock,
                    isAvailable: item.isAvailable && item.stock > 0
                };
            }
    
            const makeableQuantities = item.recipe.map(recipeItem => {
                const inventoryItem = inventory.find(inv => inv.id === recipeItem.inventoryItemId);
                if (!inventoryItem || inventoryItem.stock <= 0) {
                    return 0; // Ingredient not found or out of stock
                }
                return Math.floor(inventoryItem.stock / recipeItem.quantity);
            });
    
            const calculatedStock = Math.min(...makeableQuantities);
            
            return {
                ...item,
                // The final makeable stock is the minimum of what ingredients allow and the manual cap.
                calculatedStock: Math.min(item.stock, calculatedStock), 
                isAvailable: item.isAvailable && calculatedStock > 0 && item.stock > 0
            };
        });
    }, [menuItems, inventory]);


    const totalSales = useMemo(() => orders.reduce((sum, order) => sum + order.total, 0), [orders]);

    const dailyRevenue: DailyRevenue[] = useMemo(() => {
        const revenueMap: { [key: string]: number } = {};
        orders.forEach(order => {
            const dateStr = new Date(order.createdAt).toLocaleString('en-US', { weekday: 'short' });
            revenueMap[dateStr] = (revenueMap[dateStr] || 0) + order.total;
        });
        // Create data for the last 7 days
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toLocaleString('en-US', { weekday: 'short' });
            return { date: dateStr, revenue: revenueMap[dateStr] || 0 };
        }).reverse();
    }, [orders]);
    
    const topSellingItems: TopSellingItem[] = useMemo(() => {
        const salesCount: { [key: string]: number } = {};
        orders.flatMap(o => o.items).forEach(item => {
            salesCount[item.menuItem.name] = (salesCount[item.menuItem.name] || 0) + item.quantity;
        });
        return Object.entries(salesCount)
            .map(([name, sales]) => ({ name, sales }))
            .sort((a, b) => b.sales - a.sales)
            .slice(0, 5);
    }, [orders]);

    const orderTypeDistribution: OrderTypeDistribution[] = useMemo(() => {
        const dist = orders.reduce((acc, order) => {
            acc[order.type] = (acc[order.type] || 0) + 1;
            return acc;
        }, {} as Record<OrderType, number>);
        return Object.entries(dist).map(([name, value]) => ({ name: name as OrderType, value }));
    }, [orders]);
    
    const lowStockItems = useMemo(() => inventory.filter(item => item.stock <= item.lowStockThreshold), [inventory]);


    const value = {
        menuItems: menuItemsWithCalculatedStock, 
        orders, inventory, staff, customers, tables, reservations, branches, areas, toastMessage, editingOrderId,
        taxRate,
        totalSales, dailyRevenue, topSellingItems, orderTypeDistribution, lowStockItems,
        addMenuItem, updateMenuItem, deleteMenuItem,
        addOrder, updateOrder,
        updateOrderStatus,
        completeOrderPayment,
        toggleOrderPriority,
        updateOrderNotes,
        addInventoryItem, updateInventoryItem,
        addStaffMember, updateStaffMember, deleteStaffMember,
        addCustomer,
        addTable, updateTable, deleteTable, deleteMultipleTables,
        mergeTables, unmergeTables,
        addReservation, updateReservation, deleteReservation,
        addBranch,
        addArea, updateArea, deleteArea,
        setToast,
        startEditingOrder, clearEditingOrder,
        updateTaxRate,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = (): DataContextType => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};