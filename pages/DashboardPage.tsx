import React, { useState } from 'react';
import Card from '../components/ui/Card';
import Chart from '../components/ui/Chart';
import { useData } from '../hooks/useData';
import { Order, OrderStatus } from '../types';
import { GoogleGenAI } from '@google/genai';
import { Icons } from '../constants';
import Button from '../components/ui/Button';

const DashboardPage: React.FC = () => {
  const { totalSales, dailyRevenue, topSellingItems, orderTypeDistribution, orders, tables, menuItems } = useData();
  const activeOrders = orders.filter(o => o.status === OrderStatus.Preparing || o.status === OrderStatus.Pending);
  const availableTables = tables.filter(t => t.status === 'available').length;

  const [insights, setInsights] = useState<string>('');
  const [isLoadingInsights, setIsLoadingInsights] = useState<boolean>(false);

  const generateInsights = async () => {
    setIsLoadingInsights(true);
    setInsights('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const menuSummary = menuItems.map(item => ({ name: item.name, category: item.category, price: item.price }));
      const recentOrders = orders.slice(0, 50);
      const ordersSummary = recentOrders.map(order => ({
          items: order.items.map(item => ({ name: item.menuItem.name, quantity: item.quantity })),
          total: order.total,
          createdAt: order.createdAt.toISOString().split('T')[0] // Just the date
      }));
      
      const prompt = `
        You are an expert restaurant business analyst. Based on the following sales and menu data for a small restaurant, provide three actionable insights to improve sales and operations.
        - Analyze top-selling items and suggest promotions for underperforming ones.
        - Identify peak hours or days from order timestamps and suggest how to optimize staff scheduling.
        - Suggest bundling underperforming menu items with popular ones to increase sales.
        
        Keep your response concise, friendly, and formatted as a bulleted list.

        **Menu:**
        ${JSON.stringify(menuSummary)}

        **Last 50 Orders:**
        ${JSON.stringify(ordersSummary)}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      
      setInsights(response.text);

    } catch (error) {
      console.error("Error generating AI insights:", error);
      setInsights("Sorry, I couldn't generate insights at the moment. Please try again later.");
    } finally {
      setIsLoadingInsights(false);
    }
  };


  const StatCard: React.FC<{ title: string; value: string; subtext?: string, delay?: number }> = ({ title, value, subtext, delay = 0 }) => (
    <Card style={{ animationDelay: `${delay}ms`}}>
      <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h4>
      <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
      {subtext && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtext}</p>}
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`PKR ${totalSales.toFixed(2)}`} subtext="All time sales" delay={100} />
        <StatCard title="Today's Revenue" value={`PKR ${dailyRevenue.length > 0 ? dailyRevenue[dailyRevenue.length - 1].revenue.toFixed(2) : '0.00'}`} subtext={`From ${orders.filter(o => new Date(o.createdAt).toDateString() === new Date().toDateString()).length} orders`} delay={200} />
        <StatCard title="Active Orders" value={activeOrders.length.toString()} subtext="Pending & Preparing" delay={300} />
        <StatCard title="Available Tables" value={`${availableTables} / ${tables.length}`} subtext="Ready for guests" delay={400} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Weekly Revenue" className="lg:col-span-2" style={{ animationDelay: '500ms'}}>
          <Chart type="line" data={dailyRevenue} dataKey="revenue" categoryKey="date" />
        </Card>
        <Card title="Order Types" style={{ animationDelay: '600ms'}}>
          <Chart type="pie" data={orderTypeDistribution} dataKey="value" categoryKey="name" />
        </Card>
      </div>

      <Card style={{ animationDelay: '700ms'}}>
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
             <Icons.sparkle className="w-8 h-8 text-primary-500" />
          </div>
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">AI-Powered Insights</h3>
            {isLoadingInsights ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 animate-pulse">Generating insights, please wait...</p>
            ) : insights ? (
              <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap animate-fade-in">{insights}</div>
            ) : (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Get AI-driven analysis on your restaurant's performance to identify trends, popular items, and opportunities for growth.
                </p>
                <Button onClick={generateInsights} className="mt-4" size="sm" leftIcon={<Icons.sparkle className="w-4 h-4" />}>
                  Generate Insights
                </Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Top Selling Items" style={{ animationDelay: '800ms'}}>
          <div className="space-y-2">
            {topSellingItems.map(item => (
              <div key={item.name} className="flex justify-between items-center text-sm">
                <span className="text-gray-700 dark:text-gray-300">{item.name}</span>
                <span className="font-semibold text-gray-900 dark:text-white">{item.sales} sold</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Recent Orders" style={{ animationDelay: '900ms'}}>
           <ul className="space-y-3">
              {orders.slice(0, 5).map((order: Order) => (
                <li key={order.id} className="flex items-center space-x-3 text-sm">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                    <span className="text-primary-600 dark:text-primary-300 font-bold">{order.id.slice(-2)}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">Order #{order.id} placed</p>
                    <p className="text-gray-500">{order.items.length} items · PKR {order.total.toFixed(2)}</p>
                  </div>
                </li>
              ))}
           </ul>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;