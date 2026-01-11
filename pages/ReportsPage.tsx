

import React, { useState, useMemo } from 'react';
import Card from '../components/ui/Card';
import Chart from '../components/ui/Chart';
import { useData } from '../hooks/useData';
import { Order, TopSellingItem, PaymentStatus } from '../types';
import Table, { Column } from '../components/ui/Table';

type DateRange = 'today' | '7days' | '30days';

const ReportsPage: React.FC = () => {
    const { orders } = useData();
    const [dateRange, setDateRange] = useState<DateRange>('7days');

    const filteredOrders = useMemo(() => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        switch(dateRange) {
            case 'today':
                return orders.filter(o => new Date(o.createdAt) >= startOfToday);
            case '7days':
                const sevenDaysAgo = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);
                return orders.filter(o => new Date(o.createdAt) >= sevenDaysAgo);
            case '30days':
                const thirtyDaysAgo = new Date(startOfToday.getTime() - 30 * 24 * 60 * 60 * 1000);
                return orders.filter(o => new Date(o.createdAt) >= thirtyDaysAgo);
            default:
                return orders;
        }
    }, [orders, dateRange]);

    const salesByCategoryData = useMemo(() => {
        const salesByCat = filteredOrders.flatMap(o => o.items).reduce((acc: Record<string, number>, item) => {
            const cat = item.menuItem.category;
            acc[cat] = (acc[cat] || 0) + item.menuItem.price * item.quantity;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(salesByCat).map(([name, value]) => ({ name, value }));
    }, [filteredOrders]);

    const topSellingItemsData = useMemo(() => {
        const itemSales = filteredOrders.flatMap(o => o.items).reduce((acc: Record<string, number>, item) => {
            const name = item.menuItem.name;
            acc[name] = (acc[name] || 0) + item.quantity;
            return acc;
        }, {} as Record<string, number>);
        return Object.entries(itemSales)
            .map(([name, sales]): TopSellingItem => ({ name, sales: sales as number }))
            .sort((a,b) => b.sales - a.sales)
            .slice(0, 5);
    }, [filteredOrders]);

    const orderColumns: Column<Order>[] = [
      { header: 'Order ID', accessor: 'id'},
      { header: 'Date', accessor: (order: Order) => new Date(order.createdAt).toLocaleString() },
      { header: 'Type', accessor: 'type' },
      { header: 'Total', accessor: (order: Order) => `PKR ${order.total.toFixed(2)}`},
      { header: 'Status', accessor: 'status'},
      { 
        header: 'Payment',
        accessor: (order: Order) => (
          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.paymentStatus === PaymentStatus.Paid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            {order.paymentStatus}
          </span>
        )
      },
    ];

    const DateRangeButton: React.FC<{range: DateRange, label: string}> = ({range, label}) => (
        <button 
            onClick={() => setDateRange(range)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${dateRange === range ? 'bg-primary-600 text-white' : 'bg-light-card dark:bg-dark-card hover:bg-gray-200 dark:hover:bg-gray-700'}`}
        >
            {label}
        </button>
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold">Reports & Analytics</h1>
                <div className="flex flex-wrap gap-2 self-start sm:self-auto">
                    <DateRangeButton range="today" label="Today" />
                    <DateRangeButton range="7days" label="Last 7 Days" />
                    <DateRangeButton range="30days" label="Last 30 Days" />
                </div>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <Card title="Revenue By Category">
                    <Chart type="bar" data={salesByCategoryData} dataKey="value" categoryKey="name" />
                </Card>
                <Card title="Top Selling Items">
                    <Chart type="bar" data={topSellingItemsData} dataKey="sales" categoryKey="name" />
                </Card>
            </div>
            <Card title="Detailed Sales Report">
                <Table<Order>
                    columns={orderColumns}
                    data={[...filteredOrders].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())}
                />
            </Card>
        </div>
    );
};

export default ReportsPage;