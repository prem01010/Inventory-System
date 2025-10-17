"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    BarChart3,
    Package,
    Users,
    Building2,
    Repeat,
    FileText,
    LayoutDashboard,
} from "lucide-react";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode"; // v4+ named export

export default function DashboardLayout({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState(undefined); // undefined = checking, null = not auth, object = ok

    console.log(user);

    const roleId = user?.roleId || user?.role_id || user?.role || 0;
    useEffect(() => {
        // run only on client
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
            setUser(null);
            router.push("/");
            return;
        }

        try {
            const decoded = jwtDecode(token);

            // decoded.exp is seconds since epoch (if present)
            if (decoded.exp && decoded.exp * 1000 < Date.now()) {
                // token expired
                localStorage.removeItem("token");
                setUser(null);
                router.push("/");
                return;
            }

            // success — store decoded payload (you can refine to fetch full user from server)
            setUser(decoded);
        } catch (err) {
            console.error("Invalid token:", err);
            localStorage.removeItem("token");
            setUser(null);
            router.push("/");
        }
    }, [router]);

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem("token");
            if (token) {
                let decoded;
                try {
                    decoded = jwtDecode(token);
                } catch (e) {
                    decoded = null;
                }
                const userId = decoded?.userId || decoded?.user_id || decoded?.id;

                // best-effort: tell backend to invalidate dynamic secret
                if (userId) {
                    await fetch("/api/logout", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ userId }),
                    });
                }
            }
        } catch (err) {
            console.error("Logout API error:", err);
        } finally {
            // always clear token client-side
            localStorage.removeItem("token");
            localStorage.clear();
            setUser(null);
            router.push("/");
        }
    };

    const menu = [
        { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { name: "Inventory", href: "/dashboard/inventory", icon: Package },
        { name: "Suppliers", href: "/dashboard/suppliers", icon: Building2 },
        { name: "Users", href: "/dashboard/users", icon: Users, hidden: roleId !== 1 }, // only admin
        { name: "Transactions", href: "/dashboard/transactions", icon: Repeat },
        { name: "Reports & Invoices", href: "/dashboard/reports", icon: FileText },
    ];

    // while checking token show loading to avoid immediate redirect/flash
    if (user === undefined) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div>Checking session…</div>
            </div>
        );
    }

    // if user is null we've already redirected, but render nothing just in case
    if (user === null) {
        return null;
    }

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-lg p-4 flex flex-col">
                <h2 className="text-xl font-bold mb-6 text-blue-600">Inventory System</h2>

                <nav className="flex flex-col gap-2">
                    {menu.map(({ name, href, icon: Icon, hidden }) => (
                        <Link
                            key={name}
                            href={href}
                            hidden={hidden} // only admin
                            className={`flex items-center gap-3 p-2 rounded-lg font-medium ${pathname === href ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-200"
                                }`}
                        >
                            <Icon size={20} />
                            {name}
                        </Link>
                    ))}
                </nav>

                <button
                    onClick={handleLogout}
                    className="mt-auto bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded"
                >
                    Logout
                </button>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
    );
}
