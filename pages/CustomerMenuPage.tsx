import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../hooks/useData';
import { MenuItem, OrderItem, OrderType, SelectedOption, MenuItemOptionGroup, MenuItemOptionChoice } from '../types';
import { Icons } from '../constants';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';

const generateId = () => Math.random().toString(36).substr(2, 9);

interface CustomerMenuPageProps {
  tableId: string;
}

const CustomerMenuPage: React.FC<CustomerMenuPageProps> = ({ tableId }) => {
    const { menuItems, addOrder, tables, taxRate } = useData();
    const [cart, setCart] = useState<OrderItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [itemWithOptions, setItemWithOptions] = useState<MenuItem | null>(null);
    const [activeCategory, setActiveCategory] = useState('All');
    const [orderPlaced, setOrderPlaced] = useState(false);

    const tableName = useMemo(() => tables.find(t => t.id === tableId)?.name || 'Your Table', [tables, tableId]);
    const categories = useMemo(() => ['All', ...[...new Set(menuItems.map(item => item.category))].sort()], [menuItems]);
    
    const filteredMenuItems = useMemo(() => {
        if (activeCategory === 'All') {
            return menuItems;
        }
        return menuItems.filter(item => item.category === activeCategory);
    }, [menuItems, activeCategory]);

    const addToCart = (menuItem: MenuItem, selectedOptions?: SelectedOption[]) => {
        if (!menuItem.isAvailable) return;

        if (menuItem.options && menuItem.options.length > 0 && !selectedOptions) {
            setItemWithOptions(menuItem);
            return;
        }

        const existingItemIndex = cart.findIndex(item => 
            item.menuItem.id === menuItem.id && 
            JSON.stringify(item.selectedOptions) === JSON.stringify(selectedOptions)
        );

        if (existingItemIndex > -1) {
            const newCart = [...cart];
            newCart[existingItemIndex].quantity += 1;
            setCart(newCart);
        } else {
            setCart([...cart, { id: generateId(), menuItem, quantity: 1, selectedOptions }]);
        }
        
        if (selectedOptions) {
            setItemWithOptions(null);
        }
    };

    const updateQuantity = (orderItemId: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            setCart(cart.filter(item => item.id !== orderItemId));
        } else {
            setCart(cart.map(item => item.id === orderItemId ? { ...item, quantity: newQuantity } : item));
        }
    };
    
    const subtotal = useMemo(() => cart.reduce((sum, item) => {
        const optionsPrice = item.selectedOptions?.reduce((optSum, opt) => optSum + opt.priceAdjustment, 0) || 0;
        return sum + (item.menuItem.price + optionsPrice) * item.quantity;
    }, 0), [cart]);
    
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;

    const handlePlaceOrder = () => {
        if (cart.length === 0) return;
        addOrder({
            items: cart,
            type: OrderType.DineIn,
            tableId,
            subtotal,
            discount: 0,
            redeemedDiscount: 0,
            total,
            isPriority: false,
            isCustomerPlaced: true,
        });
        setCart([]);
        setIsCartOpen(false);
        setOrderPlaced(true);
    };

    if (!tableId || !tables.some(t => t.id === tableId)) {
        return <div className="p-4 text-center text-red-500">Invalid or missing table information. Please scan a valid QR code.</div>
    }

    return (
        <div className="bg-light-bg min-h-screen font-sans">
            <header className="bg-light-card shadow-md p-4 sticky top-0 z-20">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-3">
                        <Icons.logo className="h-10 w-10 text-primary-500" />
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">The Gourmet Place</h1>
                            <p className="text-sm text-gray-500">Ordering for <span className="font-semibold text-primary-600">{tableName}</span></p>
                        </div>
                    </div>
                </div>
            </header>
            
            <nav className="sticky top-[84px] bg-light-bg/80 backdrop-blur-sm z-10 p-2">
                <div className="max-w-4xl mx-auto flex space-x-2 overflow-x-auto pb-2">
                    {categories.map(cat => (
                        <button key={cat} onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap transition-all duration-300 ${activeCategory === cat ? 'bg-primary-600 text-white shadow-lg' : 'bg-light-card hover:bg-gray-200'}`}
                        >{cat}</button>
                    ))}
                </div>
            </nav>

            <main className="max-w-4xl mx-auto p-4 pb-28">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {filteredMenuItems.map(item => <CustomerMenuItemCard key={item.id} item={item} onAddToCart={addToCart} />)}
                </div>
            </main>

            {cart.length > 0 && (
                <footer className="fixed bottom-0 left-0 right-0 bg-light-card/80 backdrop-blur-sm border-t border-light-border p-4 z-20">
                    <div className="max-w-4xl mx-auto">
                        <Button size="lg" className="w-full" onClick={() => setIsCartOpen(true)}>
                            View Your Order ({cart.reduce((acc, item) => acc + item.quantity, 0)}) - PKR {total.toFixed(2)}
                        </Button>
                    </div>
                </footer>
            )}

            {/* Cart Modal */}
            <CartModal 
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                updateQuantity={updateQuantity}
                subtotal={subtotal}
                tax={tax}
                total={total}
                onPlaceOrder={handlePlaceOrder}
            />
            {/* Item Options Modal */}
            {itemWithOptions && (
                <MenuItemWithOptionsModal 
                  isOpen={!!itemWithOptions}
                  onClose={() => setItemWithOptions(null)}
                  menuItem={itemWithOptions}
                  onAddToCart={(menuItem, options) => addToCart(menuItem, options)}
                />
            )}
             {/* Order Placed Modal */}
            <Modal isOpen={orderPlaced} onClose={() => setOrderPlaced(false)} title="Order Placed Successfully!">
                <div className="text-center">
                    <Icons.checkmark className="w-16 h-16 text-primary-500 mx-auto bg-primary-100 rounded-full p-2" />
                    <p className="mt-4 text-gray-600">Your order has been sent to the kitchen. A staff member will be with you shortly.</p>
                    <Button className="mt-6 w-full" onClick={() => setOrderPlaced(false)}>Close</Button>
                </div>
            </Modal>
        </div>
    );
};

// --- Sub-components for Customer Menu ---

const CustomerMenuItemCard: React.FC<{ item: MenuItem, onAddToCart: (item: MenuItem) => void }> = ({ item, onAddToCart }) => (
    <div className={`bg-light-card rounded-2xl shadow-lg overflow-hidden flex flex-col transition-all duration-300 ${!item.isAvailable ? 'opacity-50' : 'hover:shadow-xl hover:-translate-y-1'}`}>
        <div className="relative">
            <img src={item.imageUrl} alt={item.name} className="w-full h-40 object-cover" />
            {!item.isAvailable && <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold uppercase tracking-wider">Out of Stock</div>}
        </div>
        <div className="p-4 flex flex-col flex-grow">
            <h3 className="text-lg font-bold text-gray-800">{item.name}</h3>
            <p className="text-sm text-gray-500 mt-1">PKR {item.price.toFixed(2)}</p>
            <div className="mt-auto pt-4">
                <Button className="w-full" onClick={() => onAddToCart(item)} disabled={!item.isAvailable}>
                    {item.options && item.options.length > 0 ? 'Customize & Add' : 'Add to Order'}
                </Button>
            </div>
        </div>
    </div>
);

const CartModal = ({isOpen, onClose, cart, updateQuantity, subtotal, tax, total, onPlaceOrder}: any) => (
    <Modal isOpen={isOpen} onClose={onClose} title="Your Order">
        <div className="max-h-[60vh] flex flex-col">
            {cart.length === 0 ? <p>Your cart is empty.</p> : (
                <ul className="flex-grow overflow-y-auto -mr-2 pr-2 space-y-3 divide-y divide-light-border">
                    {cart.map((item: OrderItem) => (
                        <li key={item.id} className="flex items-start pt-3">
                            <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-16 h-16 rounded-md object-cover mr-4" />
                            <div className="flex-grow">
                                <p className="font-semibold">{item.menuItem.name}</p>
                                <p className="text-sm text-gray-500">PKR {item.menuItem.price.toFixed(2)}</p>
                                {item.selectedOptions?.map((opt, i) => (
                                    <p key={i} className="text-xs text-gray-500 pl-2">&bull; {opt.choiceName}</p>
                                ))}
                            </div>
                            <div className="flex items-center space-x-2">
                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-full bg-gray-200">-</button>
                                <span>{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-full bg-gray-200">+</button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-4 pt-4 border-t border-light-border text-sm space-y-2">
                <div className="flex justify-between"><span>Subtotal</span><span>PKR {subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Tax</span><span>PKR {tax.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-lg"><span>Total</span><span>PKR {total.toFixed(2)}</span></div>
            </div>
            <div className="mt-6">
                <Button size="lg" className="w-full" onClick={onPlaceOrder} disabled={cart.length === 0}>Place Order</Button>
            </div>
        </div>
    </Modal>
);

const MenuItemWithOptionsModal: React.FC<{isOpen: boolean, onClose: () => void, menuItem: MenuItem, onAddToCart: (menuItem: MenuItem, options: SelectedOption[]) => void}> = ({ isOpen, onClose, menuItem, onAddToCart }) => {
  const [selectedOptions, setSelectedOptions] = useState<Record<string, SelectedOption[]>>({});

  useEffect(() => {
    // FIX: Check if menuItem.options is an array before iterating
    if (Array.isArray(menuItem.options)) {
      const initialSelections: Record<string, SelectedOption[]> = {};
      menuItem.options.forEach(group => {
        if (group.type === 'required' && group.choices.length > 0) {
          const firstChoice = group.choices[0];
          initialSelections[group.id] = [{ groupName: group.name, choiceName: firstChoice.name, priceAdjustment: firstChoice.priceAdjustment }];
        }
      });
      setSelectedOptions(initialSelections);
    } else {
        setSelectedOptions({});
    }
  }, [isOpen, menuItem]);

  const handleOptionChange = (group: MenuItemOptionGroup, choice: MenuItemOptionChoice) => {
    setSelectedOptions(prev => {
      const newSelections = { ...prev };
      const currentGroupSelections = newSelections[group.id] || [];
      if (group.type === 'multiple') {
        const isSelected = currentGroupSelections.some(c => c.choiceName === choice.name);
        newSelections[group.id] = isSelected ? currentGroupSelections.filter(c => c.choiceName !== choice.name) : [...currentGroupSelections, { groupName: group.name, choiceName: choice.name, priceAdjustment: choice.priceAdjustment }];
      } else {
        newSelections[group.id] = [{ groupName: group.name, choiceName: choice.name, priceAdjustment: choice.priceAdjustment }];
      }
      return newSelections;
    });
  };

  const currentPrice = useMemo(() => {
    const basePrice = menuItem.price;
    // FIX: Explicitly type accumulator and value in reduce to fix type inference issue
    const optionsPrice = Object.values(selectedOptions).flat().reduce((sum: number, opt: SelectedOption) => sum + opt.priceAdjustment, 0);
    return basePrice + optionsPrice;
  }, [menuItem, selectedOptions]);

  const handleSubmit = () => {
    // FIX: Check if menuItem.options is an array before iterating
    if (Array.isArray(menuItem.options)) {
        for (const group of menuItem.options) {
            if (group.type === 'required' && (!selectedOptions[group.id] || selectedOptions[group.id].length === 0)) {
              alert(`Please select an option for ${group.name}.`);
              return;
            }
        }
    }
    onAddToCart(menuItem, Object.values(selectedOptions).flat());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Customize ${menuItem.name}`}>
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        {/* FIX: Check if menuItem.options is an array before mapping */}
        {Array.isArray(menuItem.options) && menuItem.options.map(group => (
          <div key={group.id} className="border-t pt-3">
            <h4 className="font-semibold">{group.name} {group.type === 'multiple' && <span className="text-sm font-normal text-gray-500">(select multiple)</span>}</h4>
            <div className="mt-2 space-y-2">
              {group.type === 'optional' && (
                <label className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  <input type="radio" name={group.id} checked={!selectedOptions[group.id] || selectedOptions[group.id].length === 0} onChange={() => setSelectedOptions(prev => ({...prev, [group.id]: []}))} className="h-4 w-4 text-primary-600" />
                  <span className="text-sm">None</span>
                </label>
              )}
              {group.choices.map(choice => (
                <label key={choice.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                    <div className="flex items-center">
                        <input type={group.type === 'multiple' ? 'checkbox' : 'radio'} name={group.id} checked={selectedOptions[group.id]?.some(c => c.choiceName === choice.name)} onChange={() => handleOptionChange(group, choice)} className="h-4 w-4 text-primary-600" />
                        <span className="ml-3 text-sm">{choice.name}</span>
                    </div>
                    {choice.priceAdjustment !== 0 && <span className="text-sm font-medium">{choice.priceAdjustment > 0 ? `+PKR ${choice.priceAdjustment.toFixed(2)}` : `-PKR ${Math.abs(choice.priceAdjustment).toFixed(2)}`}</span>}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-4 border-t flex items-center justify-between">
        <p className="text-lg font-bold">Total: PKR {currentPrice.toFixed(2)}</p>
        <Button onClick={handleSubmit}>Add to Order</Button>
      </div>
    </Modal>
  );
};


export default CustomerMenuPage;