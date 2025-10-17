"use client";

import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { getTransactions } from "../lib/api-transactions";
import { getItems } from "../lib/api_items";

export default function DashboardPage() {
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [lowStock, setLowStock] = useState(0);
  const [todaySales, setTodaySales] = useState(0);

  // Fetch Items
  const fetchItems = async () => {
    // const res = await fetch("/api/items");
    const data = await getItems();
    setItems(data);
    setTotalItems(data.length);
    setLowStock(data.filter((i) => i.quantity <= i.reorder_level).length);
  };

  // Fetch Transactions
  const fetchTransactions = async () => {
    // const res = await fetch("/api/transactions");
    const data = await getTransactions();
    setTransactions(data);

    // Today’s Sales
    const today = new Date().toLocaleDateString();
    const todaySalesQty = data
      .filter(
        (t) =>
          t.transaction_type === "OUT" &&
          new Date(t.transaction_date).toLocaleDateString() === today
      )
      .reduce((sum, t) => sum + t.quantity, 0);
    setTodaySales(todaySalesQty);
  };

  useEffect(() => {
    fetchItems();
    fetchTransactions();
  }, []);

  // Prepare sales data (last 7 days)
  const salesByDate = transactions
    .filter((t) => t.transaction_type === "OUT")
    .reduce((acc, t) => {
      const date = new Date(t.transaction_date).toLocaleDateString();
      acc[date] = (acc[date] || 0) + t.quantity;
      return acc;
    }, {});
  const salesData = Object.keys(salesByDate).map((date) => ({
    date,
    sales: salesByDate[date],
  }));

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">📊 Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold">Total Items</h2>
          <p className="text-3xl font-bold text-blue-600">{totalItems}</p>
        </div>
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold">Low Stock Alerts</h2>
          <p className="text-3xl font-bold text-red-600">{lowStock}</p>
        </div>
        <div className="bg-white shadow rounded p-4">
          <h2 className="text-lg font-semibold">Today’s Sales</h2>
          <p className="text-3xl font-bold text-green-600">{todaySales}</p>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-bold mb-2">Sales (Last 7 Days)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={salesData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
