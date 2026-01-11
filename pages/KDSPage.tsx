import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../hooks/useData';
import { Order, OrderStatus, OrderType, RestaurantTable, Page, PaymentStatus } from '../types';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const timeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ${seconds % 60}s`;
}

interface OrderCardAction {
    text: string;
    icon: React.ReactNode;
}

const OrderCard: React.FC<{ 
    order: Order; 
    tables: RestaurantTable[]; 
    onAction: () => void; 
    action: OrderCardAction; 
    onTogglePriority: () => void;
    onUpdateNotes: (orderId: string, notes: string) => void;
    onEdit?: () => void;
}> = ({ order, tables, onAction, action, onTogglePriority, onUpdateNotes, onEdit }) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isNotesModalOpen, setNotesModalOpen] = useState(false);
    const [noteText, setNoteText] = useState(order.notes || '');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    
    useEffect(() => {
        if (isNotesModalOpen) {
            setNoteText(order.notes || '');
        }
    }, [isNotesModalOpen, order.notes]);


    const durationMinutes = (currentTime.getTime() - new Date(order.createdAt).getTime()) / 1000 / 60;

    const getTimerColor = () => {
        if (durationMinutes > 10) return 'bg-red-500 text-white';
        if (durationMinutes > 5) return 'bg-yellow-500 text-white';
        return 'bg-green-500 text-white';
    };

    const getTableName = (tableId: string): string => {
        const table = tables.find(t => t.id === tableId);
        if (!table) return 'N/A';
        if (table.mergedId) {
            return tables.filter(t => t.mergedId === table.mergedId).map(t => t.name).join(' + ');
        }
        return table.name;
    };

    const getTypeBadgeColor = (type: OrderType) => {
        switch(type) {
            case OrderType.DineIn: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            case OrderType.Takeaway: return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
            case OrderType.Delivery: return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };
    
    const ClockIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );

    const StarIcon: React.FC<{ isPriority: boolean }> = ({ isPriority }) => (
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 cursor-pointer ${isPriority ? 'text-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`} fill={isPriority ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
    );

    const NotesIcon: React.FC<{ hasNotes: boolean }> = ({ hasNotes }) => (
        <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 cursor-pointer ${hasNotes ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'}`} fill={hasNotes ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
    );

    const handleSaveNotes = () => {
        onUpdateNotes(order.id, noteText);
        setNotesModalOpen(false);
    };

    return (
        <>
            <div className={`bg-light-card dark:bg-dark-card rounded-lg shadow-md flex flex-col h-full border animate-fade-in transition-all duration-200 hover:-translate-y-1 ${order.isPriority ? 'border-red-500 border-2' : 'border-light-border dark:border-dark-border'}`}>
                <div className="p-4 border-b border-light-border dark:border-dark-border">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center space-x-2">
                                <button onClick={onTogglePriority} title="Toggle Priority">
                                    <StarIcon isPriority={order.isPriority} />
                                </button>
                                <button onClick={() => setNotesModalOpen(true)} title="View/Add Notes">
                                    <NotesIcon hasNotes={!!order.notes} />
                                </button>
                               <h4 className="font-bold text-xl text-gray-900 dark:text-white">Order #{order.id.slice(-4)}</h4>
                            </div>
                            <div className="mt-1 flex items-center flex-wrap gap-2">
                                {order.isPriority && (
                                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
                                        PRIORITY
                                    </span>
                                )}
                                {order.isCustomerPlaced && (
                                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300">
                                        QR ORDER
                                    </span>
                                )}
                                <div className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${getTypeBadgeColor(order.type)}`}>
                                    {order.type}{order.tableId && ` - Table ${getTableName(order.tableId)}`}
                                </div>
                            </div>
                        </div>
                        <div className={`text-sm font-bold px-3 py-1 rounded-full flex items-center shrink-0 ${getTimerColor()}`}>
                            <ClockIcon />
                            {timeAgo(new Date(order.createdAt))}
                        </div>
                    </div>
                </div>
                
                <ul className="divide-y divide-light-border dark:divide-dark-border p-4 flex-grow text-sm">
                    {order.items.map((item, index) => (
                        <li key={item.id || index} className="py-2">
                            <div className="flex items-center">
                                <span className="font-bold text-gray-800 dark:text-gray-100 mr-4 bg-gray-100 dark:bg-gray-700 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
                                    {item.quantity}
                                </span>
                                <p className="text-gray-700 dark:text-gray-300 flex-grow">{item.menuItem.name}</p>
                            </div>
                            {item.selectedOptions && item.selectedOptions.length > 0 && (
                                <div className="ml-12 mt-1 pl-2 border-l-2 border-primary-500">
                                    {item.selectedOptions.map((opt, optIndex) => (
                                        <p key={optIndex} className="text-xs text-primary-700 dark:text-primary-300">
                                            - {opt.choiceName}
                                        </p>
                                    ))}
                                </div>
                            )}
                             {item.notes && (
                                <div className="ml-12 mt-1 pl-2 border-l-2 border-blue-500">
                                    <p className="text-xs text-blue-600 dark:text-blue-400 italic">Note: {item.notes}</p>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>

                {order.notes && (
                    <div className="p-3 border-t border-light-border dark:border-dark-border bg-yellow-50 dark:bg-yellow-900/30">
                        <h5 className="font-bold text-sm text-yellow-800 dark:text-yellow-300 mb-1">Overall Order Notes:</h5>
                        <p className="text-sm text-yellow-700 dark:text-yellow-200 whitespace-pre-wrap">{order.notes}</p>
                    </div>
                )}

                <div className="p-3 border-t border-light-border dark:border-dark-border mt-auto bg-gray-50 dark:bg-gray-900/50 rounded-b-lg">
                    <div className="flex items-center space-x-2">
                        {onEdit && (
                             <Button
                                onClick={onEdit}
                                variant="secondary"
                                className="w-full"
                            >
                                Edit Order
                            </Button>
                        )}
                        <Button 
                            onClick={onAction}
                            className="w-full flex items-center justify-center"
                        >
                            {action.icon}
                            <span className="ml-2">{action.text}</span>
                        </Button>
                    </div>
                </div>
            </div>
            <Modal isOpen={isNotesModalOpen} onClose={() => setNotesModalOpen(false)} title={`Overall notes for Order #${order.id.slice(-4)}`}>
                <div className="space-y-4">
                    <textarea
                        className="block w-full px-3 py-2 border border-light-border dark:border-dark-border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm bg-light-card dark:bg-dark-card text-gray-900 dark:text-gray-100"
                        rows={5}
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Add any special instructions here..."
                    />
                    <div className="flex justify-end space-x-2">
                        <Button variant="secondary" onClick={() => setNotesModalOpen(false)}>Cancel</Button>
                        <Button onClick={handleSaveNotes}>Save Notes</Button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

const KDSColumn: React.FC<{ title: string; count: number; children: React.ReactNode; color: 'blue' | 'orange' | 'green' }> = ({ title, count, children, color }) => {
    const colors = {
        blue: 'border-t-blue-500 bg-blue-50 dark:bg-blue-900/20',
        orange: 'border-t-orange-500 bg-orange-50 dark:bg-orange-900/20',
        green: 'border-t-green-500 bg-green-50 dark:bg-green-900/20',
    };
    const headerColors = {
        blue: 'text-blue-600 dark:text-blue-400',
        orange: 'text-orange-600 dark:text-orange-400',
        green: 'text-green-600 dark:text-green-400',
    };
    const CheckIcon = () => (
         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    );

    return (
        <div className={`p-3 rounded-lg flex flex-col overflow-hidden border-t-4 ${colors[color]}`}>
            <h3 className={`text-xl font-bold mb-4 flex items-center justify-between ${headerColors[color]}`}>
                <span>{title}</span>
                <span className="text-sm font-semibold bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-full px-2.5 py-0.5">
                    {count}
                </span>
            </h3>
            <div className="space-y-4 overflow-y-auto flex-grow p-1 -m-1">
                {count > 0 ? children : (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500 p-4">
                        <CheckIcon />
                        <p className="font-semibold">All caught up!</p>
                    </div>
                )}
            </div>
        </div>
    );
};


interface KDSPageProps {
  setCurrentPage: (page: Page) => void;
}

const KDSPage: React.FC<KDSPageProps> = ({ setCurrentPage }) => {
    const { orders, tables, updateOrderStatus, toggleOrderPriority, updateOrderNotes, startEditingOrder, completeOrderPayment } = useData();
    const [orderToPay, setOrderToPay] = useState<Order | null>(null);
    const [cashReceived, setCashReceived] = useState<string>('');
    
    const activeOrders = useMemo(() => orders.filter(
        o => o.status === OrderStatus.Pending || o.status === OrderStatus.Preparing || o.status === OrderStatus.Ready
    ).sort((a,b) => {
        if (a.isPriority !== b.isPriority) {
            return a.isPriority ? -1 : 1;
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    }), [orders]);

    const newOrders = activeOrders.filter(o => o.status === OrderStatus.Pending);
    const preparingOrders = activeOrders.filter(o => o.status === OrderStatus.Preparing);
    const readyOrders = activeOrders.filter(o => o.status === OrderStatus.Ready);

    const handleDeliverAction = (order: Order) => {
        if (order.paymentStatus === PaymentStatus.Unpaid) {
            setCashReceived(order.total.toFixed(2));
            setOrderToPay(order);
        } else {
            updateOrderStatus(order.id, OrderStatus.Delivered);
        }
    };

    const changeDue = orderToPay && parseFloat(cashReceived) >= orderToPay.total ? parseFloat(cashReceived) - orderToPay.total : 0;

    const handleConfirmPayment = (method: 'Cash' | 'Card') => {
        if (!orderToPay) return;
        completeOrderPayment(orderToPay.id, method, method === 'Cash' ? parseFloat(cashReceived) : undefined);
        setOrderToPay(null);
        setCashReceived('');
    };

    
    const PlayIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
        </svg>
    );

    const CheckCircleIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
    );
    
    const BellIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
        </svg>
    );

    return (
        <>
            <div className="h-[calc(100vh-6.5rem)] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <KDSColumn title="New Orders" count={newOrders.length} color="blue">
                    {newOrders.map(order => (
                        <OrderCard 
                            key={order.id} 
                            order={order} 
                            tables={tables} 
                            onAction={() => updateOrderStatus(order.id, OrderStatus.Preparing)} 
                            action={{ text: "Start Preparing", icon: <PlayIcon /> }}
                            onTogglePriority={() => toggleOrderPriority(order.id)}
                            onUpdateNotes={updateOrderNotes}
                            onEdit={() => {
                                startEditingOrder(order.id);
                                setCurrentPage(Page.POS);
                            }}
                        />
                    ))}
                </KDSColumn>
                <KDSColumn title="In Progress" count={preparingOrders.length} color="orange">
                    {preparingOrders.map(order => (
                        <OrderCard 
                            key={order.id} 
                            order={order} 
                            tables={tables} 
                            onAction={() => updateOrderStatus(order.id, OrderStatus.Ready)} 
                            action={{ text: "Mark as Ready", icon: <CheckCircleIcon /> }}
                            onTogglePriority={() => toggleOrderPriority(order.id)}
                            onUpdateNotes={updateOrderNotes}
                        />
                    ))}
                </KDSColumn>
                <KDSColumn title="Ready for Pickup" count={readyOrders.length} color="green">
                    {readyOrders.map(order => (
                        <OrderCard 
                            key={order.id} 
                            order={order} 
                            tables={tables}
                            onAction={() => handleDeliverAction(order)}
                            action={{ text: "Deliver / Notify", icon: <BellIcon /> }}
                            onTogglePriority={() => toggleOrderPriority(order.id)}
                            onUpdateNotes={updateOrderNotes}
                        />
                    ))}
                </KDSColumn>
            </div>
            {orderToPay && (
                <Modal isOpen={!!orderToPay} onClose={() => setOrderToPay(null)} title={`Payment for Order #${orderToPay.id.slice(-4)}`}>
                    <div className="space-y-4">
                        <div className="text-center">
                            <p className="text-gray-500">Total Amount Due</p>
                            <p className="text-5xl font-bold">PKR {orderToPay.total.toFixed(2)}</p>
                        </div>
                        <Input label="Cash Received" type="number" value={cashReceived} onChange={e => setCashReceived(e.target.value)} placeholder="0.00" />
                        <div className="text-center p-4 bg-light-bg dark:bg-dark-bg rounded-lg">
                            <p className="text-gray-500">Change Due</p>
                            <p className="text-3xl font-bold text-primary-600">PKR {changeDue.toFixed(2)}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-4">
                            <Button size="lg" variant="secondary" onClick={() => handleConfirmPayment('Card')}>Pay with Card</Button>
                            <Button size="lg" onClick={() => handleConfirmPayment('Cash')} disabled={parseFloat(cashReceived) < orderToPay.total}>Confirm Cash Payment</Button>
                        </div>
                    </div>
                </Modal>
            )}
        </>
    );
};

export default KDSPage;