
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../hooks/useData';
import { MenuItem, OrderItem, OrderType, RestaurantTable, Customer, SelectedOption, MenuItemOptionGroup, MenuItemOptionChoice, Page } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { Icons } from '../constants';
import Toggle from '../components/ui/Toggle';
import { useTheme } from '../hooks/useTheme';

const generateId = () => Math.random().toString(36).substr(2, 9);

const OrderSummaryContent = ({
  currentOrder, orderType, setOrderType, tableId, selectedTableInfo, setIsTableModalOpen,
  selectedCustomer, setIsCustomerModalOpen, updateQuantity, openNotesModal, subtotal, discountAmount,
  setIsDiscountModalOpen, selectedCustomerPoints, setIsRedeemModalOpen, redeemedDiscount, tax, pointsEarned,
  total, isPriority, setIsPriority, clearOrder, handleProceedToPayment, isProceedDisabled, orderNote, setIsOrderNoteModalOpen,
  onClose, isEditMode, taxRate, isCustomerView, setIsCustomerView,
}: any) => (
  <>
    <div className={`p-4 flex-shrink-0 border-b border-light-border dark:border-dark-border relative ${isCustomerView ? 'bg-blue-50 dark:bg-blue-900/30' : ''}`}>
      {onClose && (
          <div className="absolute inset-x-0 top-0 h-8 cursor-pointer" onClick={onClose}>
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
          </div>
      )}
      <div className={`flex justify-between items-center ${onClose ? 'pt-4' : ''}`}>
        <h3 className={`font-bold ${isCustomerView ? 'text-2xl' : 'text-lg'}`} id="order-summary-title">{isEditMode ? 'Editing Order' : 'Current Order'}</h3>
        <div className="flex items-center gap-2">
            <Toggle 
                checked={isCustomerView} 
                onChange={() => setIsCustomerView(!isCustomerView)}
                iconOn={<Icons.eye className="w-3 h-3"/>}
                iconOff={<Icons.eye className="w-3 h-3 text-gray-400"/>}
                srText="Toggle Customer View"
            />
          {onClose && (
            <button onClick={onClose} aria-label="Close" className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
              <Icons.close className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
      {!isCustomerView && (
          <>
            <div className="flex my-4 rounded-lg bg-gray-100 dark:bg-gray-900 p-1">
                {Object.values(OrderType).map(type => (
                <button key={type} onClick={() => setOrderType(type)} className={`w-full py-2 text-sm rounded-md transition-colors ${orderType === type ? 'bg-primary-500 text-white shadow' : 'text-gray-600 dark:text-gray-300'}`}>{type}</button>
                ))}
            </div>

            {orderType === OrderType.DineIn && (
                <div className="mb-2">
                <Button type="button" variant={tableId ? 'primary' : 'secondary'} className="w-full" onClick={() => setIsTableModalOpen(true)}>
                    {selectedTableInfo ? `${selectedTableInfo.name} - ${selectedTableInfo.area}` : 'Select a Table'}
                </Button>
                </div>
            )}

            <div>
                <Button type="button" variant={selectedCustomer ? 'primary' : 'secondary'} className="w-full" onClick={() => setIsCustomerModalOpen(true)}>
                {selectedCustomer ? `Customer: ${selectedCustomer.name}` : 'Select Customer'}
                </Button>
                {selectedCustomer && <p className="text-xs text-center mt-1 text-gray-500">Points: {selectedCustomerPoints}</p>}
            </div>
         </>
      )}
    </div>

    <div className={`flex-grow overflow-y-auto px-4 py-2 min-h-0 ${isCustomerView ? 'bg-blue-50 dark:bg-blue-900/30' : ''}`}>
      {currentOrder.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">Select items to start an order</div>
      ) : (
        <ul className="space-y-3">
          {currentOrder.map((orderItem: OrderItem) => (
            <li key={orderItem.id} className="flex items-center">
              <img src={orderItem.menuItem.imageUrl} alt={orderItem.menuItem.name} className={`${isCustomerView ? 'w-16 h-16' : 'w-12 h-12'} rounded-md object-cover mr-3`}/>
              <div className="flex-grow">
                <div className="flex items-center">
                  <p className={`font-medium ${isCustomerView ? 'text-lg' : 'text-sm'}`}>{orderItem.menuItem.name}</p>
                   {!isCustomerView && (
                    <button onClick={() => openNotesModal(orderItem)} className="ml-2 text-gray-400 hover:text-primary-500" title="Add item note">
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${orderItem.notes ? 'text-blue-500' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                    </button>
                   )}
                </div>
                <p className={`text-gray-500 ${isCustomerView ? 'text-base' : 'text-xs'}`}>
                    PKR {orderItem.menuItem.price.toFixed(2)}
                </p>
                {orderItem.selectedOptions && orderItem.selectedOptions.map((opt, i) => (
                    <p key={i} className={`text-gray-500 pl-2 ${isCustomerView ? 'text-sm' : 'text-xs'}`}>
                        &bull; {opt.choiceName} (+{opt.priceAdjustment.toFixed(2)})
                    </p>
                ))}
                {orderItem.notes && <p className={`text-blue-500 italic mt-1 max-w-xs truncate ${isCustomerView ? 'text-sm' : 'text-xs'}`}>Note: {orderItem.notes}</p>}
              </div>
              <div className={`flex items-center space-x-2 ${isCustomerView ? 'text-lg' : ''}`}>
                <button onClick={() => updateQuantity(orderItem.id, orderItem.quantity - 1)} className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700">-</button>
                <span>{orderItem.quantity}</span>
                <button onClick={() => updateQuantity(orderItem.id, orderItem.quantity + 1)} className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700">+</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
    {currentOrder.length > 0 && (
      <div className={`border-t border-light-border dark:border-dark-border p-4 space-y-2 text-sm flex-shrink-0 ${isCustomerView ? 'bg-blue-50 dark:bg-blue-900/30 text-lg' : ''}`}>
        <div className="space-y-1">
            <div className="flex justify-between">
                <span>Subtotal</span>
                <span>PKR {subtotal.toFixed(2)}</span>
            </div>
            {!isCustomerView && (
                 <div className="flex justify-between items-center text-primary-600 dark:text-primary-400">
                    <div className="space-x-4">
                        <button onClick={() => setIsDiscountModalOpen(true)} className="text-sm font-medium hover:underline">
                            {discountAmount > 0 ? 'Edit Discount' : 'Add Discount'}
                        </button>
                        <button onClick={() => setIsOrderNoteModalOpen(true)} className="text-sm font-medium hover:underline">
                            {orderNote ? 'Edit Note' : 'Add Note'}
                        </button>
                    </div>
                    {discountAmount > 0 && <span className="font-medium text-red-500">-PKR {discountAmount.toFixed(2)}</span>}
                </div>
            )}
            {discountAmount > 0 && isCustomerView && <div className="flex justify-between text-red-500"><span>Discount</span><span>-PKR {discountAmount.toFixed(2)}</span></div>}

             {orderNote && !isCustomerView && <p className="text-xs text-blue-500 italic truncate pt-1">Note: {orderNote}</p>}
        </div>

        {selectedCustomer && selectedCustomerPoints > 0 && !isCustomerView && (
          <div className="flex justify-between items-center">
             <button onClick={() => setIsRedeemModalOpen(true)} className="text-sm font-medium text-primary-600 hover:underline">
              {redeemedDiscount > 0 ? 'Edit Points' : 'Redeem Points'}
            </button>
            {redeemedDiscount > 0 && <span className="font-medium text-red-500">-PKR {redeemedDiscount.toFixed(2)}</span>}
          </div>
        )}
        {redeemedDiscount > 0 && isCustomerView && <div className="flex justify-between text-red-500"><span>Points Redeemed</span><span>-PKR {redeemedDiscount.toFixed(2)}</span></div>}
        
        <div className="border-t border-dashed border-light-border dark:border-dark-border -mx-4 my-2"></div>
        
        <div className="flex justify-between"><span>Tax ({taxRate}%)</span><span>PKR {tax.toFixed(2)}</span></div>
        {selectedCustomer && !isCustomerView && <div className="flex justify-between text-green-600 dark:text-green-400"><span>Points Earned</span><span>+{pointsEarned}</span></div>}
        
        <div className={`flex justify-between font-bold mt-2 pt-2 border-t border-light-border dark:border-dark-border ${isCustomerView ? 'text-3xl' : 'text-lg'}`}>
            <span>Total</span>
            <span>PKR {total.toFixed(2)}</span>
        </div>
        
        {!isCustomerView && (
            <>
            <div className="flex justify-between items-center pt-2">
            <label htmlFor="priority-toggle" className="font-medium text-red-600 dark:text-red-400 flex items-center">
                <Icons.loyalty className="w-4 h-4 mr-2"/>
                Mark as Priority
            </label>
            <Toggle 
                checked={isPriority} 
                onChange={() => setIsPriority(!isPriority)}
                iconOn={<Icons.loyalty className="w-3 h-3"/>}
                iconOff={<Icons.loyalty className="w-3 h-3 text-gray-300 dark:text-gray-600"/>}
                srText={isPriority ? 'Unmark as priority' : 'Mark as priority'}
            />
            </div>

            <div className="flex space-x-2 pt-4">
            <Button className="w-full" size="lg" variant="secondary" onClick={clearOrder}>
                {isEditMode ? 'Cancel Edit' : 'Clear'}
                </Button>
            <Button className="w-full" size="lg" onClick={handleProceedToPayment} disabled={isProceedDisabled}>
                {isEditMode ? 'Update Order' : 'Place Order'}
            </Button>
            </div>
          </>
        )}
      </div>
    )}
  </>
);

const OrderSummary: React.FC<any> = (props) => (
    <div className="bg-light-card dark:bg-dark-card rounded-2xl shadow-lg border border-light-border dark:border-dark-border flex flex-col lg:flex-shrink-0 overflow-hidden h-full">
        <OrderSummaryContent {...props} />
    </div>
);

const MenuItemCard: React.FC<{ item: MenuItem; onViewItem: (item: MenuItem) => void; onQuickAdd: (item: MenuItem) => void; }> = ({ item, onViewItem, onQuickAdd }) => {
    const isOutOfStock = item.calculatedStock !== undefined && item.calculatedStock <= 0;
    
    const stockLevel = item.calculatedStock ?? 0;
    const stockColor = stockLevel <= 0 ? 'bg-red-500' : stockLevel <= 10 ? 'bg-yellow-500' : 'bg-green-500';

    return (
      <div className="relative">
        <Card
          className={`p-0 overflow-hidden transition-all duration-200 h-full flex flex-col ${isOutOfStock ? 'opacity-60' : 'cursor-pointer hover:shadow-xl hover:-translate-y-1'}`}
          onClick={!isOutOfStock ? () => onViewItem(item) : undefined}
        >
          <div className="relative">
            <img src={item.imageUrl} alt={item.name} className="w-full h-24 object-cover" />
            {isOutOfStock && <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white font-bold text-xs uppercase tracking-wider">Out of Stock</div>}
          </div>
          <div className="p-3 flex-grow flex flex-col">
            <h5 className="text-sm font-semibold truncate flex-grow">{item.name}</h5>
            <p className="text-xs text-gray-500 mt-1">PKR {item.price.toFixed(2)}</p>
          </div>
          <div className={`h-1 w-full ${stockColor}`}></div>
        </Card>
        {!isOutOfStock && !item.options?.length && (
            <button 
                onClick={(e) => { e.stopPropagation(); onQuickAdd(item); }} 
                className="absolute top-2 right-2 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-primary-700 transition-transform hover:scale-110"
                title="Quick Add"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
            </button>
        )}
      </div>
    );
};

interface POSPageProps {
  setCurrentPage: (page: Page) => void;
}

const POSPage: React.FC<POSPageProps> = ({ setCurrentPage }) => {
  const { 
    menuItems, addOrder, setToast, tables, areas, customers, addCustomer,
    editingOrderId, orders, clearEditingOrder, updateOrder, taxRate
  } = useData();
  const { theme } = useTheme();

  const [isEditMode, setIsEditMode] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>(OrderType.DineIn);
  const [tableId, setTableId] = useState<string>('');
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(0);

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });
  const [isRedeemModalOpen, setIsRedeemModalOpen] = useState(false);
  const [pointsToRedeem, setPointsToRedeem] = useState<number>(0);
  const [customerSearch, setCustomerSearch] = useState('');

  const [isNotesModalOpen, setNotesModalOpen] = useState(false);
  const [editingOrderItem, setEditingOrderItem] = useState<OrderItem | null>(null);
  const [itemNote, setItemNote] = useState('');
  
  const [isOrderNoteModalOpen, setIsOrderNoteModalOpen] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  const [isPriority, setIsPriority] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileOrderSummaryOpen, setIsMobileOrderSummaryOpen] = useState(false);
  
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [itemForDetail, setItemForDetail] = useState<MenuItem | null>(null);
  const [isCustomerView, setIsCustomerView] = useState(false);

  useEffect(() => {
    if (editingOrderId) {
        const orderToEdit = orders.find(o => o.id === editingOrderId);
        if (orderToEdit) {
            setIsEditMode(true);
            setCurrentOrder(orderToEdit.items);
            setOrderType(orderToEdit.type);
            setTableId(orderToEdit.tableId || '');
            setSelectedCustomerId(orderToEdit.customerId || null);
            setOrderNote(orderToEdit.notes || '');
            setIsPriority(orderToEdit.isPriority);
            setPointsToRedeem(orderToEdit.pointsRedeemed || 0);
            setDiscountValue(0); 
        } else {
            clearEditingOrder();
        }
    } else {
        setIsEditMode(false);
    }
  }, [editingOrderId, orders]);


  const categories = useMemo(() => ['All', ...[...new Set(menuItems.map(item => item.category))].sort()], [menuItems]);
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  
  useEffect(() => {
    if (!categories.includes(activeCategory)) {
        setActiveCategory('All');
    }
  }, [categories, activeCategory]);

  const groupedMenuItems = useMemo(() => {
    const sortedCategories = [...new Set(menuItems.map(item => item.category))].sort();
    
    const initialGroups = sortedCategories.reduce((acc, category) => {
        acc[category] = [];
        return acc;
    }, {} as Record<string, MenuItem[]>);

    return menuItems.reduce((acc, item) => {
        if (acc[item.category]) {
            acc[item.category].push(item);
        }
        return acc;
    }, initialGroups);
  }, [menuItems]);
  
  const filteredMenuItems = useMemo(() => {
    if (searchQuery) {
        return menuItems.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return menuItems.filter(item => item.category === activeCategory);
  }, [menuItems, activeCategory, searchQuery]);


  const addWithOptionsToCart = (menuItem: MenuItem, selectedOptions: SelectedOption[], quantity: number = 1) => {
    const newOrderItem: OrderItem = {
      id: generateId(),
      menuItem,
      quantity,
      selectedOptions
    };
    setCurrentOrder(prev => [...prev, newOrderItem]);
    setIsDetailModalOpen(false);
    setItemForDetail(null);
  };

  const handleViewItem = (menuItem: MenuItem) => {
    setItemForDetail(menuItem);
    setIsDetailModalOpen(true);
  };

  const handleQuickAdd = (menuItem: MenuItem) => {
    if(menuItem.options && Array.isArray(menuItem.options) && menuItem.options.length > 0) {
        handleViewItem(menuItem);
        return;
    }

    const freshMenuItem = menuItems.find(item => item.id === menuItem.id);
    if (!freshMenuItem || (freshMenuItem.calculatedStock !== undefined && freshMenuItem.calculatedStock <= 0)) {
      setToast(`${menuItem.name} is out of stock!`, 'error');
      return;
    }
    
    const existingItem = currentOrder.find(item => item.menuItem.id === freshMenuItem.id && (!item.selectedOptions || item.selectedOptions.length === 0));
    
    if (existingItem) {
        if(existingItem.quantity >= freshMenuItem.calculatedStock!) {
            setToast(`No more ${freshMenuItem.name} in stock.`, 'error');
            return;
        }
      updateQuantity(existingItem.id, existingItem.quantity + 1);
    } else {
      setCurrentOrder([...currentOrder, { id: generateId(), menuItem: freshMenuItem, quantity: 1 }]);
    }
     setToast(`${menuItem.name} added to order.`, 'info');
  };

  const updateQuantity = (orderItemId: string, newQuantity: number) => {
    const orderItem = currentOrder.find(item => item.id === orderItemId);
    if (!orderItem) return;

    const menuItem = menuItems.find(item => item.id === orderItem.menuItem.id);
    if (!menuItem) return;

    if (newQuantity <= 0) {
      setCurrentOrder(currentOrder.filter(item => item.id !== orderItemId));
    } else {
       if(menuItem.calculatedStock !== undefined && newQuantity > menuItem.calculatedStock) {
            setToast(`Only ${menuItem.calculatedStock} ${menuItem.name}(s) can be made.`, 'error');
            return;
        }
      setCurrentOrder(currentOrder.map(item => 
        item.id === orderItemId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };
  
  const subtotal = useMemo(() => {
    return currentOrder.reduce((sum, item) => {
      const optionsPrice = item.selectedOptions?.reduce((optSum, opt) => optSum + opt.priceAdjustment, 0) || 0;
      const itemTotal = (item.menuItem.price + optionsPrice) * item.quantity;
      return sum + itemTotal;
    }, 0);
  }, [currentOrder]);
  
  const discountAmount = useMemo(() => {
    if (discountValue <= 0 || subtotal <= 0) return 0;
    if (discountType === 'fixed') {
      return Math.min(subtotal, discountValue);
    } else {
      return subtotal * (Math.min(100, discountValue) / 100);
    }
  }, [subtotal, discountType, discountValue]);

  const selectedCustomer = useMemo(() => customers.find(c => c.id === selectedCustomerId), [customers, selectedCustomerId]);
  
  const redeemedDiscount = useMemo(() => {
    if (!selectedCustomer || pointsToRedeem <= 0) return 0;
    return Math.min(subtotal, pointsToRedeem / 10);
  }, [pointsToRedeem, selectedCustomer, subtotal]);

  const subtotalAfterDiscounts = subtotal - discountAmount - redeemedDiscount;
  const tax = subtotalAfterDiscounts * (taxRate / 100);
  const total = subtotalAfterDiscounts + tax;
  const pointsEarned = Math.floor(subtotalAfterDiscounts);
  
  const isProceedDisabled = currentOrder.length === 0 || (orderType === OrderType.DineIn && !tableId);


  const handlePlaceOrder = () => {
    if (isProceedDisabled) {
        setToast('Please complete the order details.', 'error');
        return;
    }
    
    addOrder({
      items: currentOrder,
      type: orderType,
      subtotal,
      discount: discountAmount,
      total,
      tableId: orderType === OrderType.DineIn ? tableId : undefined,
      customerId: selectedCustomerId || undefined,
      pointsEarned,
      pointsRedeemed: pointsToRedeem,
      redeemedDiscount,
      isPriority,
      notes: orderNote,
    });
    
    clearOrder();
    setToast('Order placed successfully!');
  };

  const handleUpdateOrder = () => {
    if (!editingOrderId || isProceedDisabled) return;

    updateOrder(editingOrderId, {
      items: currentOrder,
      type: orderType,
      subtotal,
      discount: discountAmount,
      total,
      tableId: orderType === OrderType.DineIn ? tableId : undefined,
      customerId: selectedCustomerId || undefined,
      pointsEarned,
      pointsRedeemed: pointsToRedeem,
      redeemedDiscount,
      isPriority,
      notes: orderNote,
    });
    
    clearOrder();
    setCurrentPage(Page.KDS);
  };

  const handleProceedToPayment = () => {
    if(isEditMode) {
      handleUpdateOrder();
    } else {
      if (isProceedDisabled) return;
      handlePlaceOrder();
    }
  }

  const clearOrder = () => {
      setCurrentOrder([]);
      setTableId('');
      setDiscountType('fixed');
      setDiscountValue(0);
      setSelectedCustomerId(null);
      setPointsToRedeem(0);
      setIsPriority(false);
      setOrderNote('');
      setIsMobileOrderSummaryOpen(false);
      clearEditingOrder();
  }

  const selectedTableInfo = useMemo(() => {
    if (!tableId) return null;
    const table = tables.find(t => t.id === tableId);
    if (!table) return null;

    if (table.mergedId) {
      const mergedGroup = tables.filter(t => t.mergedId === table.mergedId);
      return { name: mergedGroup.map(t => t.name).join(' + '), area: areas.find(a => a.id === table.areaId)?.name };
    } else {
      return { name: table.name, area: areas.find(a => a.id === table.areaId)?.name };
    }
  }, [tableId, tables, areas]);
  
  // Modals Logic
  const [tempDiscountType, setTempDiscountType] = useState(discountType);
  const [tempDiscountValue, setTempDiscountValue] = useState(String(discountValue || ''));

  useEffect(() => {
    if (isDiscountModalOpen) {
        setTempDiscountType(discountType);
        setTempDiscountValue(String(discountValue === 0 ? '' : discountValue));
    }
  }, [isDiscountModalOpen, discountType, discountValue]);

  const handleApplyDiscount = () => {
      const value = parseFloat(tempDiscountValue);
      setDiscountValue((!isNaN(value) && value >= 0) ? value : 0);
      setDiscountType(tempDiscountType);
      setIsDiscountModalOpen(false);
  };

  const handleRemoveDiscount = () => {
      setDiscountValue(0);
      setIsDiscountModalOpen(false);
  };

  const handleRedeemPoints = (points: number) => {
    if (!selectedCustomer) return;
    const maxRedeemable = Math.min(selectedCustomer.points, Math.floor(subtotalAfterDiscounts * 10));
    setPointsToRedeem(Math.max(0, Math.min(maxRedeemable, points)));
    setIsRedeemModalOpen(false);
  }
  
  const filteredCustomers = useMemo(() => {
    if (!customerSearch) return customers;
    return customers.filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
        c.phone.includes(customerSearch)
    );
  }, [customerSearch, customers]);
  
  const handleAddNewCustomer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const createdCustomer = addCustomer(newCustomer);
    if(createdCustomer) {
        setSelectedCustomerId(createdCustomer.id);
        setIsNewCustomerModalOpen(false);
        setIsCustomerModalOpen(false);
        setNewCustomer({name: '', phone: ''});
    }
  };

  const openNotesModal = (orderItem: OrderItem) => {
    setEditingOrderItem(orderItem);
    setItemNote(orderItem.notes || '');
    setNotesModalOpen(true);
  };

  const handleSaveNote = () => {
    if (!editingOrderItem) return;
    setCurrentOrder(currentOrder.map(item => 
        item.id === editingOrderItem.id ? { ...item, notes: itemNote } : item
    ));
    setNotesModalOpen(false);
    setEditingOrderItem(null);
    setItemNote('');
  };
  
  const handleSaveOrderNote = () => {
    setIsOrderNoteModalOpen(false);
  };
  
  const getTableStatusStyles = (status: RestaurantTable['status']) => {
      switch (status) {
          case 'available': return 'bg-green-100 dark:bg-green-900 border-green-500';
          case 'occupied': return 'bg-red-100 dark:bg-red-900 border-red-500 opacity-60';
          case 'reserved': return 'bg-yellow-100 dark:bg-yellow-900 border-yellow-500 opacity-60';
          default: return 'bg-gray-200 dark:bg-gray-700 border-gray-400';
      }
  };
  
  const orderSummaryProps = {
    currentOrder, orderType, setOrderType, tableId, selectedTableInfo, setIsTableModalOpen,
    selectedCustomer, setIsCustomerModalOpen, updateQuantity, openNotesModal, subtotal, discountAmount,
    setIsDiscountModalOpen, selectedCustomerPoints: selectedCustomer?.points, setIsRedeemModalOpen, redeemedDiscount, tax, pointsEarned,
    total, isPriority, setIsPriority, clearOrder, handleProceedToPayment, isProceedDisabled, orderNote, setIsOrderNoteModalOpen, isEditMode, taxRate,
    isCustomerView, setIsCustomerView,
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="sticky top-0 bg-light-bg dark:bg-dark-bg py-2 z-10 px-1">
            <div className="relative mb-2">
              <Input 
                placeholder="Search for food..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              <Icons.search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"/>
            </div>
            
            {!searchQuery && (
              <div className="flex space-x-2 overflow-x-auto pb-2 -mx-1 px-1">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap transition-colors ${
                      activeCategory === cat ? 'bg-primary-600 text-white' : 'bg-light-card dark:bg-dark-card hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 overflow-y-auto flex-1 p-1">
            {searchQuery ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                    {filteredMenuItems.map(item => <MenuItemCard key={item.id} item={item} onViewItem={handleViewItem} onQuickAdd={handleQuickAdd} />)}
                </div>
            ) : activeCategory === 'All' ? (
                <div className="space-y-6">
                    {Object.entries(groupedMenuItems).map(([category, items]) => (
                        items.length > 0 && (
                            <div key={category} className="animate-stagger">
                                <h4 className="text-xl font-bold mb-3 px-1 text-gray-800 dark:text-gray-200 sticky top-0 bg-light-bg/80 dark:bg-dark-bg/80 backdrop-blur-sm py-2 z-[1]">{category}</h4>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                                    {items.map(item => <MenuItemCard key={item.id} item={item} onViewItem={handleViewItem} onQuickAdd={handleQuickAdd} />)}
                                </div>
                            </div>
                        )
                    ))}
                </div>
            ) : (
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                    {filteredMenuItems.map(item => <MenuItemCard key={item.id} item={item} onViewItem={handleViewItem} onQuickAdd={handleQuickAdd} />)}
                </div>
            )}
            </div>

        </div>
        
        <div className="hidden lg:block lg:w-[400px] lg:flex-shrink-0">
          <OrderSummary {...orderSummaryProps} />
        </div>
      </div>
      
      {/* Mobile "View Order" Bar */}
      <div className={`lg:hidden fixed bottom-0 left-0 right-0 z-20 p-4 transition-transform duration-300 ease-in-out ${currentOrder.length > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
        <Button 
          size="lg"
          onClick={() => setIsMobileOrderSummaryOpen(true)} 
          className="w-full shadow-lg !p-4 flex justify-between items-center"
        >
          <div className="flex items-center">
            <div className="relative mr-3">
                <Icons.orders className="w-6 h-6"/>
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                  {currentOrder.reduce((acc, item) => acc + item.quantity, 0)}
                </span>
            </div>
            <span className="font-semibold text-base">
                {isEditMode ? 'Update Order' : 'View Order'}
            </span>
          </div>
          <span className="font-bold text-base">
            PKR {total.toFixed(2)}
          </span>
        </Button>
      </div>

      {/* Mobile Order Summary Bottom Sheet */}
      <>
        <div 
          className={`lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity ${
            isMobileOrderSummaryOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setIsMobileOrderSummaryOpen(false)}
          aria-hidden="true"
        ></div>

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-summary-title"
          className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-light-card dark:bg-dark-card rounded-t-2xl shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${
            isMobileOrderSummaryOpen ? 'translate-y-0' : 'translate-y-full'
          }`}
          style={{ height: '85vh' }}
        >
          <OrderSummaryContent {...orderSummaryProps} onClose={() => setIsMobileOrderSummaryOpen(false)} />
        </div>
      </>


      {/* Modals */}
      {itemForDetail && (
        <MenuItemDetailModal 
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          menuItem={itemForDetail}
          onAddToCart={addWithOptionsToCart}
        />
      )}

      <Modal isOpen={isTableModalOpen} onClose={() => setIsTableModalOpen(false)} title="Select a Table" size="xl">
        <div className="max-h-[70vh] overflow-y-auto space-y-6">
            {areas.map(area => {
                const areaTables = tables.filter(t => t.areaId === area.id);
                if (areaTables.length === 0) return null;
                const processedTableIds = new Set<string>();
                
                type RenderableTableItem = {
                    id: string;
                    name: string;
                    representativeId: string;
                    capacity: number;
                    status: RestaurantTable['status'];
                    isMerged: boolean;
                    shape: 'square' | 'round';
                    x: number;
                    y: number;
                };

                const renderableItems: RenderableTableItem[] = [];

                areaTables.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).forEach(table => {
                    if (processedTableIds.has(table.id)) return;
                    if (table.mergedId) {
                        const group = tables.filter(t => t.mergedId === table.mergedId);
                        const firstTable = group[0];
                        renderableItems.push({
                            id: table.mergedId, name: group.map(t => t.name).join(' + '), representativeId: firstTable.id,
                            capacity: group.reduce((sum, t) => sum + t.capacity, 0),
                            status: group.some(t => t.status !== 'available') ? 'occupied' : 'available', isMerged: true,
                            shape: 'square', x: firstTable.x, y: firstTable.y
                        });
                        group.forEach(t => processedTableIds.add(t.id));
                    } else if (!table.mergedId) {
                         renderableItems.push({ id: table.id, name: table.name, representativeId: table.id, capacity: table.capacity, status: table.status, isMerged: false, shape: table.shape, x: table.x, y: table.y });
                         processedTableIds.add(table.id);
                    }
                });

                if (renderableItems.length === 0) return null;

                return (
                    <div key={area.id}>
                        <h4 className="font-semibold mb-2 text-gray-800 dark:text-gray-100">{area.name}</h4>
                        <div 
                            className="relative w-full min-h-[300px] bg-light-bg dark:bg-dark-bg rounded-lg border border-light-border dark:border-dark-border overflow-hidden p-2"
                            style={{
                                backgroundSize: '20px 20px',
                                backgroundImage: `radial-gradient(circle, ${theme === 'dark' ? '#374151' : '#e5e7eb'} 1px, rgba(0,0,0,0) 1px)`
                            }}
                        >
                            {renderableItems.map(item => (
                                 <button 
                                    key={item.id} 
                                    onClick={() => { if (item.status === 'available') { setTableId(item.representativeId); setIsTableModalOpen(false); }}} 
                                    disabled={item.status !== 'available'} 
                                    style={{
                                        transform: `translate(${item.x}px, ${item.y}px)`,
                                        width: item.isMerged || (item.shape === 'square' && item.capacity > 4) ? '120px' : '80px',
                                        height: '80px',
                                    }}
                                    className={`absolute p-2 border text-center transition-all duration-200 flex flex-col items-center justify-center shadow-md
                                        ${item.shape === 'round' && !item.isMerged ? 'rounded-full' : 'rounded-lg'}
                                        ${getTableStatusStyles(item.status)}
                                        ${item.status === 'available' ? 'cursor-pointer hover:shadow-xl hover:border-primary-500' : 'cursor-not-allowed'}
                                    `}
                                >
                                    <p className="font-bold text-sm text-gray-800 dark:text-gray-100">{item.name}</p>
                                    <p className="text-xs text-gray-600 dark:text-gray-400">Seats: {item.capacity}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                )
            })}
            {tables.filter(t => t.status === 'available').length === 0 && <p className="text-center text-gray-500">No available tables.</p>}
        </div>
      </Modal>

      <Modal isOpen={isDiscountModalOpen} onClose={() => setIsDiscountModalOpen(false)} title="Apply Discount">
        <form onSubmit={(e) => { e.preventDefault(); handleApplyDiscount(); }} className="space-y-4">
            <div className="flex rounded-lg bg-gray-100 dark:bg-gray-900 p-1">
                <button type="button" onClick={() => setTempDiscountType('fixed')} className={`w-full py-2 text-sm rounded-md transition-colors ${tempDiscountType === 'fixed' ? 'bg-primary-500 text-white shadow' : 'text-gray-600 dark:text-gray-300'}`}>Fixed (PKR)</button>
                <button type="button" onClick={() => setTempDiscountType('percentage')} className={`w-full py-2 text-sm rounded-md transition-colors ${tempDiscountType === 'percentage' ? 'bg-primary-500 text-white shadow' : 'text-gray-600 dark:text-gray-300'}`}>Percentage (%)</button>
            </div>
            <Input label="Discount Value" type="number" step="0.01" min="0" placeholder={tempDiscountType === 'fixed' ? 'e.g. 5.00' : 'e.g. 10'} value={tempDiscountValue} onChange={(e) => setTempDiscountValue(e.target.value)} required />
            <div className="flex justify-between items-center pt-2">
                <Button type="button" variant="danger" onClick={handleRemoveDiscount}>Remove Discount</Button>
                <div className="space-x-2">
                    <Button type="button" variant="secondary" onClick={() => setIsDiscountModalOpen(false)}>Cancel</Button>
                    <Button type="submit">Apply</Button>
                </div>
            </div>
        </form>
      </Modal>
      
      <Modal isOpen={isCustomerModalOpen} onClose={() => setIsCustomerModalOpen(false)} title="Select Customer">
          <div className="space-y-4">
              <Input placeholder="Search by name or phone..." value={customerSearch} onChange={(e) => setCustomerSearch(e.target.value)} />
              <div className="max-h-60 overflow-y-auto space-y-2">
                {filteredCustomers.map(customer => ( <button key={customer.id} onClick={() => { setSelectedCustomerId(customer.id); setIsCustomerModalOpen(false); setCustomerSearch(''); }} className="w-full text-left p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                        <p className="font-semibold">{customer.name}</p>
                        <p className="text-sm text-gray-500">{customer.phone} - {customer.points} points</p>
                    </button>
                ))}
              </div>
              <div className="flex space-x-2">
                 {selectedCustomerId && <Button variant="danger" className="w-full" onClick={() => { setSelectedCustomerId(null); setIsCustomerModalOpen(false); }}>Clear Customer</Button> }
                 <Button variant="secondary" className="w-full" onClick={() => setIsNewCustomerModalOpen(true)}>Create New Customer</Button>
              </div>
          </div>
      </Modal>

      <Modal isOpen={isNewCustomerModalOpen} onClose={() => setIsNewCustomerModalOpen(false)} title="Add New Customer">
          <form onSubmit={handleAddNewCustomer} className="space-y-4">
              <Input label="Name" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} required/>
              <Input label="Phone" type="tel" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} required/>
              <div className="flex justify-end pt-4 space-x-2">
                 <Button type="button" variant="secondary" onClick={() => setIsNewCustomerModalOpen(false)}>Cancel</Button>
                 <Button type="submit">Save Customer</Button>
              </div>
          </form>
      </Modal>

      {editingOrderItem && <Modal isOpen={isNotesModalOpen} onClose={() => setNotesModalOpen(false)} title={`Notes for ${editingOrderItem.menuItem.name}`}>
          <div className="space-y-4">
            <textarea className="block w-full px-3 py-2 border border-light-border dark:border-dark-border rounded-md shadow-sm sm:text-sm bg-light-card dark:bg-dark-card" rows={4} value={itemNote} onChange={(e) => setItemNote(e.target.value)} placeholder="e.g. Extra spicy, no onions..." />
            <div className="flex justify-end space-x-2">
                <Button variant="secondary" onClick={() => setNotesModalOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveNote}>Save Note</Button>
            </div>
          </div>
      </Modal>}
      
      <Modal isOpen={isOrderNoteModalOpen} onClose={() => setIsOrderNoteModalOpen(false)} title="Overall Order Notes">
        <div className="space-y-4">
            <textarea className="block w-full px-3 py-2 border border-light-border dark:border-dark-border rounded-md shadow-sm sm:text-sm bg-light-card dark:bg-dark-card" rows={4} value={orderNote} onChange={(e) => setOrderNote(e.target.value)} placeholder="e.g. Pack for birthday party..." />
            <div className="flex justify-end space-x-2">
                <Button variant="secondary" onClick={() => setIsOrderNoteModalOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveOrderNote}>Save Note</Button>
            </div>
        </div>
      </Modal>

      {selectedCustomer && <Modal isOpen={isRedeemModalOpen} onClose={() => setIsRedeemModalOpen(false)} title="Redeem Points">
          <form className="space-y-4" onSubmit={(e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const pointsInput = e.currentTarget.elements.namedItem('points') as HTMLInputElement | null; if(pointsInput?.value) { handleRedeemPoints(parseInt(pointsInput.value, 10)); } }}>
              <p>Customer <span className="font-semibold">{selectedCustomer.name}</span> has <span className="font-semibold">{selectedCustomer.points}</span> points available.</p>
              <p className="text-sm text-gray-500">10 points = 1 PKR discount. You can apply a maximum of PKR {Math.floor(subtotalAfterDiscounts).toFixed(2)} discount to this order.</p>
              <Input label="Points to Redeem" id="points" name="points" type="number" min="0" max={Math.min(selectedCustomer.points, Math.floor(subtotalAfterDiscounts * 10))} defaultValue={pointsToRedeem > 0 ? pointsToRedeem : ''} required />
              <div className="flex justify-end space-x-2 pt-2">
                 <Button type="button" variant="secondary" onClick={() => setIsRedeemModalOpen(false)}>Cancel</Button>
                 <Button type="submit">Apply</Button>
              </div>
          </form>
      </Modal>}

    </>
  );
};

// Component for MenuItem Detail & Options Modal
interface MenuItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItem: MenuItem;
  onAddToCart: (menuItem: MenuItem, selectedOptions: SelectedOption[], quantity: number) => void;
}

const MenuItemDetailModal: React.FC<MenuItemDetailModalProps> = ({ isOpen, onClose, menuItem, onAddToCart }) => {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, SelectedOption[]>>({});
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (isOpen) {
        setQuantity(1);
        // FIX: Pre-select required options with the first choice, ensuring options is an array.
        if (menuItem.options && Array.isArray(menuItem.options)) {
        const initialSelections: Record<string, SelectedOption[]> = {};
        menuItem.options.forEach((group: MenuItemOptionGroup) => {
            if (group.type === 'required' && group.choices.length > 0) {
            const firstChoice = group.choices[0];
            initialSelections[group.id] = [{
                groupName: group.name,
                choiceName: firstChoice.name,
                priceAdjustment: firstChoice.priceAdjustment
            }];
            }
        });
        setSelectedOptions(initialSelections);
        } else {
            setSelectedOptions({});
        }
    }
  }, [isOpen, menuItem]);

  const handleOptionChange = (group: MenuItemOptionGroup, choice: MenuItemOptionChoice) => {
    setSelectedOptions(prev => {
      const newSelections = { ...prev };
      const currentGroupSelections = newSelections[group.id] || [];
      
      if (group.type === 'multiple') {
        const isSelected = currentGroupSelections.some(c => c.choiceName === choice.name);
        if (isSelected) {
          newSelections[group.id] = currentGroupSelections.filter(c => c.choiceName !== choice.name);
        } else {
          newSelections[group.id] = [...currentGroupSelections, { groupName: group.name, choiceName: choice.name, priceAdjustment: choice.priceAdjustment }];
        }
      } else { // required or optional
        newSelections[group.id] = [{ groupName: group.name, choiceName: choice.name, priceAdjustment: choice.priceAdjustment }];
      }
      return newSelections;
    });
  };

  const currentPrice = useMemo(() => {
    const basePrice = menuItem.price;
    const optionsPrice = Object.values(selectedOptions).flat().reduce((sum: number, opt: SelectedOption) => sum + opt.priceAdjustment, 0);
    return (basePrice + optionsPrice) * quantity;
  }, [menuItem, selectedOptions, quantity]);
  
  const handleSubmit = () => {
    // FIX: Validate that required options are selected before adding to cart.
    if (menuItem.options && Array.isArray(menuItem.options)) {
      for (const group of menuItem.options) {
        const selectionsForGroup = selectedOptions[group.id];
        if (group.type === 'required' && (!selectionsForGroup || selectionsForGroup.length === 0)) {
          alert(`Please select an option for ${group.name}.`);
          return;
        }
      }
    }
    onAddToCart(menuItem, Object.values(selectedOptions).flat(), quantity);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={menuItem.name} size="lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                 <img src={menuItem.imageUrl} alt={menuItem.name} className="w-full h-64 object-cover rounded-lg shadow-md" />
                 <h3 className="font-bold mt-4 text-gray-800 dark:text-gray-200">Description</h3>
                 <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{menuItem.description || "No description available."}</p>
                 {menuItem.allergens && menuItem.allergens.length > 0 && (
                     <div className="mt-3">
                         <h4 className="font-semibold text-xs uppercase text-gray-500">Allergens</h4>
                         <p className="text-sm text-gray-600 dark:text-gray-400">{menuItem.allergens.join(', ')}</p>
                     </div>
                 )}
            </div>
            <div className="flex flex-col">
                <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 flex-grow">
                    {/* FIX: Safely render options by checking if menuItem.options is an array. */}
                    {menuItem.options && Array.isArray(menuItem.options) && menuItem.options.length > 0 ? menuItem.options.map((group) => (
                    <div key={group.id} className="border-t border-light-border dark:border-dark-border pt-3">
                        <h4 className="font-semibold text-gray-800 dark:text-gray-100">{group.name} {group.type === 'multiple' && <span className="text-sm font-normal text-gray-500">(select multiple)</span>}</h4>
                        <div className="mt-2 space-y-2">
                        {group.type === 'optional' && (
                            <label className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                            <input type="radio" name={group.id} checked={!selectedOptions[group.id] || selectedOptions[group.id].length === 0} onChange={() => setSelectedOptions(prev => ({...prev, [group.id]: []}))} className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">None</span>
                            </label>
                        )}
                        {group.choices.map(choice => (
                            <label key={choice.id} className="flex items-center justify-between space-x-3 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                            <div className="flex items-center">
                                <input 
                                type={group.type === 'multiple' ? 'checkbox' : 'radio'}
                                name={group.id}
                                checked={selectedOptions[group.id]?.some(c => c.choiceName === choice.name)}
                                onChange={() => handleOptionChange(group, choice)}
                                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                                />
                                <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">{choice.name}</span>
                            </div>
                            {choice.priceAdjustment !== 0 && (
                                <span className="text-sm font-medium text-gray-500">
                                {choice.priceAdjustment > 0 ? `+PKR ${choice.priceAdjustment.toFixed(2)}` : `-PKR ${Math.abs(choice.priceAdjustment).toFixed(2)}`}
                                </span>
                            )}
                            </label>
                        ))}
                        </div>
                    </div>
                    )) : <p className="text-sm text-gray-500">This item has no customizable options.</p>}
                </div>
                <div className="mt-6 pt-4 border-t border-light-border dark:border-dark-border flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                         <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 font-bold">-</button>
                         <span className="text-lg font-bold w-8 text-center">{quantity}</span>
                         <button onClick={() => setQuantity(q => q + 1)} className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 font-bold">+</button>
                    </div>
                    <Button onClick={handleSubmit} size="lg">
                        Add For PKR {currentPrice.toFixed(2)}
                    </Button>
                </div>
            </div>
        </div>
    </Modal>
  );
};

export default POSPage;
