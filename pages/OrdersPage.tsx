import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../hooks/useData';
import { Order, OrderStatus, OrderType, StaffMember, PaymentStatus, Customer } from '../types';
import Card from '../components/ui/Card';
import Table, { Column } from '../components/ui/Table';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Icons } from '../constants';
import Modal from '../components/ui/Modal';

type SortableKey = 'id' | 'createdAt' | 'customer' | 'staff' | 'type' | 'total' | 'status';

const OrderDetailModal: React.FC<{
  order: Order | null;
  onClose: () => void;
  staff: StaffMember[];
  customers: Customer[];
}> = ({ order, onClose, staff, customers }) => {
  if (!order) return null;

  const getStaffName = (staffId?: string) => staff.find(s => s.id === staffId)?.name || 'QR Order';
  const getCustomerName = (customerId?: string) => customers.find(c => c.id === customerId)?.name || 'N/A';

  return (
    <Modal isOpen={!!order} onClose={onClose} title={`Order Details: ${order.id}`} size="lg">
      <div className="max-h-[80vh] overflow-y-auto pr-2 -mr-4">
        {/* Printable Area */}
        <div id="print-area">
          <div className="print:text-black">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold">CloudResto</h2>
              <p className="text-sm text-gray-500 print:text-gray-700">123 Culinary Lane, Foodville</p>
              <p className="text-sm font-mono mt-4">Receipt for Order: {order.id}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4 border-b pb-4 border-dashed border-gray-300">
              <div><span className="font-semibold text-gray-600 print:text-gray-800">Date:</span> {new Date(order.createdAt).toLocaleString()}</div>
              <div><span className="font-semibold text-gray-600 print:text-gray-800">Type:</span> {order.type}</div>
              <div><span className="font-semibold text-gray-600 print:text-gray-800">Customer:</span> {getCustomerName(order.customerId)}</div>
              <div><span className="font-semibold text-gray-600 print:text-gray-800">Staff:</span> {getStaffName(order.staffId)}</div>
              <div><span className="font-semibold text-gray-600 print:text-gray-800">Status:</span> {order.status}</div>
              <div><span className="font-semibold text-gray-600 print:text-gray-800">Payment:</span> {order.paymentStatus} {order.paymentMethod ? `via ${order.paymentMethod}` : ''}</div>
            </div>

            <h3 className="font-bold mb-2 text-lg">Items</h3>
            <table className="w-full text-sm mb-4">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="text-left py-2 font-semibold">QTY</th>
                  <th className="text-left py-2 font-semibold">Item</th>
                  <th className="text-right py-2 font-semibold">Price</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map(item => (
                  <tr key={item.id} className="border-b border-dashed border-gray-200">
                    <td className="py-2 align-top">{item.quantity}x</td>
                    <td className="py-2">
                      {item.menuItem.name}
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <div className="text-xs text-gray-500 pl-2">
                          {item.selectedOptions.map((opt, i) => <div key={i}>&bull; {opt.choiceName}</div>)}
                        </div>
                      )}
                       {item.notes && <div className="text-xs text-blue-500 italic mt-1">Note: {item.notes}</div>}
                    </td>
                    <td className="text-right py-2 align-top font-mono">PKR {(item.menuItem.price * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1 text-sm mt-6">
              <div className="flex justify-between"><span className="text-gray-600 print:text-gray-800">Subtotal:</span> <span className="font-mono">PKR {order.subtotal.toFixed(2)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-red-600"><span >Discount:</span> <span className="font-mono">-PKR {order.discount.toFixed(2)}</span></div>}
              {order.redeemedDiscount > 0 && <div className="flex justify-between text-red-600"><span>Points Redeemed:</span> <span className="font-mono">-PKR {order.redeemedDiscount.toFixed(2)}</span></div>}
              <div className="flex justify-between"><span className="text-gray-600 print:text-gray-800">Tax:</span> <span className="font-mono">PKR {(order.total - (order.subtotal - order.discount - (order.redeemedDiscount || 0))).toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-lg border-t border-gray-300 pt-2 mt-2"><span >Total:</span> <span className="font-mono">PKR {order.total.toFixed(2)}</span></div>
            </div>
            
            {order.notes && (
                 <div className="mt-4 border-t pt-2 border-dashed">
                    <p className="font-semibold text-sm">Overall Note:</p>
                    <p className="text-sm italic">{order.notes}</p>
                 </div>
            )}

            <p className="text-center text-xs text-gray-500 mt-8">Thank you for your visit!</p>
          </div>
        </div>
        
        <div className="mt-6 pt-4 border-t border-light-border dark:border-dark-border flex justify-end no-print">
            <Button onClick={() => window.print()}>Print Receipt</Button>
        </div>
      </div>
    </Modal>
  );
};


const OrdersPage: React.FC = () => {
    const { orders, staff, customers } = useData();
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [filters, setFilters] = useState({
        status: '',
        type: '',
        staffId: '',
        searchQuery: '',
    });
    const [sortConfig, setSortConfig] = useState<{ key: SortableKey; direction: 'ascending' | 'descending' }>({ key: 'createdAt', direction: 'descending' });
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const clearFilters = () => {
        setFilters({ status: '', type: '', staffId: '', searchQuery: '' });
    };

    const requestSort = (key: SortableKey) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getStaffName = (staffId?: string) => staff.find(s => s.id === staffId)?.name || 'QR Order';
    const getCustomerName = (customerId?: string) => customers.find(c => c.id === customerId)?.name || 'N/A';

    const filteredAndSortedOrders = useMemo(() => {
        let sortableOrders = orders.filter(order => {
            const lowerCaseQuery = filters.searchQuery.toLowerCase();
            const customerName = customers.find(c => c.id === order.customerId)?.name;
            const customerMatch = customerName ? customerName.toLowerCase().includes(lowerCaseQuery) : false;

            const searchMatch = filters.searchQuery
                ? order.id.toLowerCase().includes(lowerCaseQuery) || customerMatch
                : true;
            const statusMatch = filters.status ? order.status === filters.status : true;
            const typeMatch = filters.type ? order.type === filters.type : true;
            const staffMatch = filters.staffId ? order.staffId === filters.staffId : true;
            return searchMatch && statusMatch && typeMatch && staffMatch;
        });

        sortableOrders.sort((a, b) => {
            let aValue: any;
            let bValue: any;

            const key = sortConfig.key;

            if (key === 'customer') {
                aValue = getCustomerName(a.customerId);
                bValue = getCustomerName(b.customerId);
            } else if (key === 'staff') {
                aValue = getStaffName(a.staffId);
                bValue = getStaffName(b.staffId);
            } else {
                aValue = a[key as keyof Order];
                bValue = b[key as keyof Order];
            }

            if (aValue < bValue) {
                return sortConfig.direction === 'ascending' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
        });

        return sortableOrders;
    }, [orders, customers, staff, filters, sortConfig]);

    // Reset to page 1 when filters or sorting change to avoid being on an empty page
    useEffect(() => {
        setCurrentPage(1);
    }, [filters, sortConfig]);

    const totalPages = Math.ceil(filteredAndSortedOrders.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    const paginatedOrders = useMemo(() => {
        return filteredAndSortedOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredAndSortedOrders, currentPage, ITEMS_PER_PAGE]);


    const SortableHeader = ({ title, columnKey }: { title: string, columnKey: SortableKey }) => {
        const isSorted = sortConfig.key === columnKey;
        return (
            <button
                type="button"
                onClick={() => requestSort(columnKey)}
                className="flex items-center space-x-1 group"
            >
                <span className="group-hover:text-gray-800 dark:group-hover:text-gray-100">{title}</span>
                {isSorted ? (
                    sortConfig.direction === 'ascending' ? <Icons.arrowUp className="w-4 h-4" /> : <Icons.arrowDown className="w-4 h-4" />
                ) : (
                    <Icons.chevronsUpDown className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
            </button>
        );
    };
    
    const columns: Column<Order>[] = [
        { header: <SortableHeader title="Order ID" columnKey="id" />, accessor: (order) => <span className="font-mono">{order.id}</span> },
        { header: <SortableHeader title="Date" columnKey="createdAt" />, accessor: (order) => new Date(order.createdAt).toLocaleString() },
        { header: <SortableHeader title="Customer" columnKey="customer" />, accessor: (order) => getCustomerName(order.customerId) },
        { header: <SortableHeader title="Staff" columnKey="staff" />, accessor: (order) => getStaffName(order.staffId) },
        { header: <SortableHeader title="Type" columnKey="type" />, accessor: 'type' },
        { header: <SortableHeader title="Total" columnKey="total" />, accessor: (order) => `PKR ${order.total.toFixed(2)}` },
        {
            header: <SortableHeader title="Status" columnKey="status" />,
            accessor: (order) => (
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${
                    order.status === OrderStatus.Delivered && order.paymentStatus === PaymentStatus.Paid ? 'bg-green-100 text-green-800' :
                    order.status === OrderStatus.Cancelled ? 'bg-red-100 text-red-800' :
                    order.status === OrderStatus.Preparing ? 'bg-yellow-100 text-yellow-800' :
                    order.status === OrderStatus.Ready ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                }`}>
                    {order.paymentStatus === PaymentStatus.Unpaid && order.status === OrderStatus.Delivered ? 'Unpaid' : order.status}
                </span>
            ),
        },
    ];

    return (
        <>
        <Card>
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <h1 className="text-xl font-bold">Order Management</h1>
                <div className="w-full md:w-auto">
                    <Input
                        name="searchQuery"
                        placeholder="Search by Order ID or Customer..."
                        value={filters.searchQuery}
                        onChange={handleFilterChange}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 p-4 bg-light-bg dark:bg-dark-bg rounded-lg border border-light-border dark:border-dark-border">
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                    <select id="status" name="status" value={filters.status} onChange={handleFilterChange} className="block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                        <option value="">All Statuses</option>
                        {Object.values(OrderStatus).map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                    <select id="type" name="type" value={filters.type} onChange={handleFilterChange} className="block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                        <option value="">All Types</option>
                        {Object.values(OrderType).map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="staffId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Staff Member</label>
                    <select id="staffId" name="staffId" value={filters.staffId} onChange={handleFilterChange} className="block w-full pl-3 pr-10 py-2 text-base border-light-border dark:border-dark-border focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md bg-light-card dark:bg-dark-card">
                        <option value="">All Staff</option>
                        {staff.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}
                         <option value={undefined as any}>QR Order</option>
                    </select>
                </div>
                <div className="self-end">
                    <Button variant="secondary" onClick={clearFilters} className="w-full">Clear Filters</Button>
                </div>
            </div>

            <Table<Order>
                columns={columns}
                data={paginatedOrders}
                actions={(item) => (
                    <Button size="sm" variant="outline" onClick={() => setSelectedOrder(item)}>View Details</Button>
                )}
            />
            
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between mt-4 px-2">
                    <span className="text-sm text-gray-700 dark:text-gray-400 mb-2 sm:mb-0">
                        Showing <span className="font-semibold">{startIndex + 1}</span> to <span className="font-semibold">{Math.min(startIndex + ITEMS_PER_PAGE, filteredAndSortedOrders.length)}</span> of <span className="font-semibold">{filteredAndSortedOrders.length}</span> results
                    </span>
                    <div className="flex items-center space-x-2">
                        <Button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            variant="outline"
                            size="sm"
                        >
                            Previous
                        </Button>
                        <span className="text-sm text-gray-700 dark:text-gray-400 px-2">
                            Page {currentPage} of {totalPages}
                        </span>
                        <Button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            variant="outline"
                            size="sm"
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </Card>
        <OrderDetailModal 
            order={selectedOrder} 
            onClose={() => setSelectedOrder(null)} 
            staff={staff}
            customers={customers}
        />
        </>
    );
};
export default OrdersPage;