"use client";

import { getTransactions } from "@/app/lib/api-transactions";
import { getItems } from "@/app/lib/api_items";
import { getReports, updateReport } from "@/app/lib/api_reports";
import { getUsers } from "@/app/lib/apiuser";
import { useEffect, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
} from "recharts";
import ReportsPage from "./reports";
import InvoicePage from "./invoice";

export default function Reports() {
    const [tabs, setTabs] = useState("reports");

    return (
        <>
            <div className="p-6 flex space-x-4">
                <button
                    onClick={() => setTabs("reports")}
                    className={`px-4 py-2 rounded font-semibold transition-colors duration-200 ${tabs === "reports"
                        ? "bg-green-600 text-white shadow-md"   // active: dark green
                        : "bg-gray-200 text-gray-800 hover:bg-gray-300" // inactive: light gray
                        }`}
                >
                    Report
                </button>
                <button
                    onClick={() => setTabs("invoice")}
                    className={`px-4 py-2 rounded font-semibold transition-colors duration-200 ${tabs === "invoice"
                        ? "bg-green-600 text-white shadow-md"   // active: dark green
                        : "bg-gray-200 text-gray-800 hover:bg-gray-300" // inactive: light gray
                        }`}
                >
                    Generate Invoice
                </button>
            </div>

            <div>
                {tabs === "reports" && <ReportsPage />}
                {tabs === "invoice" && <InvoicePage />}
            </div>
        </>


    );
}
