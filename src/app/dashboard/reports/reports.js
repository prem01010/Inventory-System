"use client";

import { getTransactions } from "@/app/lib/api-transactions";
import { getItems } from "@/app/lib/api_items";
import { getReports, updateReport } from "@/app/lib/api_reports";
import { getUsers } from "@/app/lib/apiuser";
import { useEffect, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from "recharts";

export default function ReportsPage() {
    const [reports, setReports] = useState([]);
    const [users, setUsers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [items, setItems] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ report_type: "", generated_by: "" });

    // Fetch reports, users, transactions, items
    const fetchReports = async () => {
        // const res = await fetch("/api/reports");
        const data = await getReports();
        setReports(data);
    };

    const fetchUsers = async () => {
        // const res = await fetch("/api/users");
        const data = await getUsers();
        console.log("   data", data);

        setUsers(data);
    };

    const fetchTransactions = async () => {
        // const res = await fetch("/api/transactions");
        const data = await getTransactions();
        setTransactions(data);
    };

    const fetchItems = async () => {
        // const res = await fetch("/api/items");
        const data = await getItems();
        setItems(data);
    };


    useEffect(() => {
        fetchReports();
        fetchUsers();
        fetchTransactions();
        fetchItems();
    }, []);

    const handleSubmit = async () => {
        await updateReport(form);
        setShowModal(false);
        fetchReports();
    };

    // Prepare Daily Sales Data
    const dailySales = transactions
        .filter((t) => t.transaction_type === "OUT")
        .reduce((acc, t) => {
            const date = new Date(t.transaction_date).toLocaleDateString();
            acc[date] = (acc[date] || 0) + t.quantity;
            return acc;
        }, {});
    const dailySalesData = Object.keys(dailySales).map((date) => ({
        date,
        sales: dailySales[date],
    }));

    // Stock Levels Data
    const stockData = items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
    }));

    return (
        <div className="p-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Daily Sales Chart */}
                <div className="bg-white p-4 shadow rounded">
                    <h2 className="text-lg font-bold mb-2">Daily Sales</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={dailySalesData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Stock Levels */}
                <div className="bg-white p-4 shadow rounded">
                    <h2 className="text-lg font-bold mb-2">Stock Levels</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stockData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="quantity" fill="#82ca9d" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
                    <div className="bg-white p-6 rounded shadow w-96">
                        <h2 className="text-lg font-bold mb-4">Generate Report</h2>
                        <input
                            type="text"
                            placeholder="Report Type (e.g. Daily Sales)"
                            className="border p-2 w-full mb-2"
                            value={form.report_type}
                            onChange={(e) => setForm({ ...form, report_type: e.target.value })}
                        />
                        <select
                            className="border p-2 w-full mb-2"
                            value={form.generated_by}
                            onChange={(e) => setForm({ ...form, generated_by: e.target.value })}
                        >
                            <option value="">Select User</option>
                            {users.map((u) => (
                                <option key={u.user_id} value={u.user_id}>
                                    {u.name}
                                </option>
                            ))}
                        </select>
                        <div className="flex justify-end gap-2">
                            <button className="px-4 py-2" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="bg-green-500 text-white px-4 py-2 rounded"
                                onClick={handleSubmit}
                            >
                                Generate
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
