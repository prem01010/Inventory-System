// "use client";

// import { useEffect, useState } from "react";
// import { getItems, createItem, updateItem, deleteItem } from "@/app/lib/api_items";
// import { createTransaction, getTransactions } from "@/app/lib/api-transactions";
// export default function ItemsPage() {
//     const [items, setItems] = useState([]);
//     const [transactions, setTransactions] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [form, setForm] = useState({
//         name: "",
//         description: "",
//         category: "",
//         quantity: 0,
//         price: 0,
//         supplier_id: "",
//         reorder_level: 10,
//         company_id: 1,
//     });
//     const [editingItem, setEditingItem] = useState(null);
//     let userid = JSON.parse(localStorage.getItem("userdetails"))["id"];

//     // Fetch items
//     const fetchItems = async () => {
//         setLoading(true);
//         try {
//             const data = await getItems();
//             setItems(data);
//         } catch (err) {
//             console.error("Error fetching items:", err);
//         }
//         setLoading(false);
//     };

//     const fetchTransactions = async () => {
//         try {
//             const data = await getTransactions();
//             setTransactions(data);
//         } catch (err) {
//             console.error("Error fetching transactions:", err);
//         }
//     };

//     useEffect(() => {
//         (async () => {
//             setLoading(true);
//             await Promise.all([fetchItems(), fetchTransactions()]);
//             setLoading(false);
//         })();
//     }, []);

//     // Handle input change
//     const handleChange = (e) => {
//         setForm({ ...form, [e.target.name]: e.target.value });
//     };

//     // Create or Update Item
//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         try {
//             if (editingItem) {
//                 await updateItem(editingItem.item_id, form);
//             } else {
//                 await createItem(form);
//                 const newItem = await createItem(form);
//                 await createTransaction({
//                     item_id: newItem.item_id || newItem.insertId, // depending on your backend return
//                     user_id: userid, // or current logged user
//                     transaction_type: "IN",
//                     quantity: form.quantity,
//                 });
//             }

//             setForm({
//                 name: "",
//                 description: "",
//                 category: "",
//                 quantity: 0,
//                 price: 0,
//                 supplier_id: "",
//                 reorder_level: 10,
//             });
//             setEditingItem(null);
//             fetchItems();
//         } catch (err) {
//             console.error("Error saving item:", err);
//         }
//     };

//     // Edit item
//     const handleEdit = (item) => {
//         setForm(item);
//         setEditingItem(item);
//     };


//     const handleRestock = async (item) => {
//         const restockAmount = prompt(`Enter quantity to restock for "${item.name}":`, "10");
//         const qty = parseInt(restockAmount);

//         if (isNaN(qty) || qty <= 0) {
//             alert("Please enter a valid quantity greater than 0.");
//             return;
//         }

//         try {
//             // Increase the existing quantity
//             const updatedItem = {
//                 ...item,
//                 quantity: parseInt(item.quantity) + qty,
//             };

//             await updateItem(item.item_id, updatedItem);
//             await createTransaction({
//                 item_id: item.item_id,
//                 user_id: userid, // or logged-in user
//                 transaction_type: "IN",
//                 quantity: qty,
//             });
//             fetchItems(); // Refresh table
//             alert(`Successfully restocked ${qty} units of "${item.name}".`);
//         } catch (err) {
//             console.error("Error restocking item:", err);
//             alert("Failed to restock item.");
//         }
//     };

//     // Delete item
//     const handleDelete = async (id) => {
//         if (!confirm("Are you sure you want to delete this item?")) return;
//         try {
//             await deleteItem(id);
//             fetchItems(); // refresh list
//         } catch (err) {
//             console.error("Error deleting item:", err);
//         }
//     };



//     // const calculateDemand = (itemId, totalQty) => {
//     //     const today = new Date();
//     //     const weekAgo = new Date(today);
//     //     weekAgo.setDate(today.getDate() - 7);

//     //     const recentSales = transactions.filter(
//     //         (t) =>
//     //             t.item_id === itemId &&
//     //             t.transaction_type === "OUT" &&
//     //             new Date(t.transaction_date) >= weekAgo
//     //     );

//     //     const totalSold = recentSales.reduce((sum, t) => sum + t.quantity, 0);
//     //     if (totalQty === 0) return 0;
//     //     return ((totalSold / totalQty) * 100).toFixed(1);
//     // };

//     const calculateDailySales = (itemId) => {
//         const today = new Date();
//         today.setHours(0, 0, 0, 0); // Start of today (local)

//         const past7Days = new Date(today);
//         past7Days.setDate(today.getDate() - 7);

//         // Filter OUT transactions for this item in the last 7 days
//         const recentSales = transactions.filter(t => {
//             if (t.item_id !== itemId || t.transaction_type !== "OUT") return false;

//             // Parse transaction date in local time to avoid timezone issues
//             const tDate = new Date(t.transaction_date);
//             const localDate = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());

//             return localDate >= past7Days;
//         });

//         const totalSold = recentSales.reduce((sum, t) => sum + t.quantity, 0);
//         const dailyAverage = totalSold / 7; // average daily sales
//         return dailyAverage;
//     };

//     // Calculate demand percentage based on daily sales and reorder level
//     const calculateDemand = (item) => {
//         const dailySales = calculateDailySales(item.item_id);

//         if (!item.reorder_level || item.reorder_level === 0) return 0;

//         let demandPercent = (dailySales / item.reorder_level) * 100;

//         // Cap at 100%
//         if (demandPercent > 100) demandPercent = 100;

//         return demandPercent.toFixed(1); // 1 decimal place
//     };

//     return (
//         <div>
//             <h1 className="text-2xl font-bold mb-4">📦 Items</h1>

//             {/* Add / Edit Form */}
//             <form
//                 onSubmit={handleSubmit}
//                 className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4"
//             >
//                 <input
//                     type="text"
//                     name="name"
//                     placeholder="Name"
//                     value={form.name}
//                     onChange={handleChange}
//                     className="border p-2 rounded"
//                     required
//                 />
//                 <input
//                     type="text"
//                     name="category"
//                     placeholder="Category"
//                     value={form.category}
//                     onChange={handleChange}
//                     className="border p-2 rounded"
//                 />
//                 <input
//                     type="number"
//                     name="quantity"
//                     placeholder="Quantity"
//                     value={form.quantity}
//                     onChange={handleChange}
//                     className="border p-2 rounded"
//                 />
//                 <input
//                     type="number"
//                     step="0.01"
//                     name="price"
//                     placeholder="Price"
//                     value={form.price}
//                     onChange={handleChange}
//                     className="border p-2 rounded"
//                 />
//                 <input
//                     type="number"
//                     name="reorder_level"
//                     placeholder="Reorder Level"
//                     value={form.reorder_level}
//                     onChange={handleChange}
//                     className="border p-2 rounded"
//                 />
//                 <input
//                     type="text"
//                     name="description"
//                     placeholder="Description"
//                     value={form.description}
//                     onChange={handleChange}
//                     className="border p-2 rounded col-span-2"
//                 />
//                 <button
//                     type="submit"
//                     className="bg-blue-600 text-white px-4 py-2 rounded col-span-2"
//                 >
//                     {editingItem ? "Update Item" : "Add Item"}
//                 </button>
//             </form>

//             {/* Items Table */}
//             {loading ? (
//                 <p>Loading items...</p>
//             ) : (
//                 <div className="overflow-y-auto h-120">
//                     <table className="w-full bg-white rounded shadow">
//                         <thead>
//                             <tr className="bg-gray-200 text-left">
//                                 <th className="p-2">ID</th>
//                                 <th className="p-2">Name</th>
//                                 <th className="p-2">Category</th>
//                                 <th className="p-2">Quantity</th>
//                                 <th className="p-2">Price</th>
//                                 <th className="p-2">Reorder Level</th>
//                                 <th className="p-2">Demand %</th>
//                                 <th className="p-2">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {items.map((item) => {
//                                 const demandPercent = calculateDemand(item);
//                                 let color =
//                                     demandPercent > 80
//                                         ? "text-red-600 font-bold"
//                                         : demandPercent > 50
//                                             ? "text-yellow-600 font-semibold"
//                                             : "text-green-600";

//                                 return (
//                                     <tr
//                                         key={item.item_id}
//                                         className={`border-t ${item.quantity <= item.reorder_level
//                                             ? "bg-red-100"
//                                             : ""
//                                             }`}
//                                     >
//                                         <td className="p-2">{item.item_id}</td>
//                                         <td className="p-2">{item.name}</td>
//                                         <td className="p-2">{item.category}</td>
//                                         <td className="p-2">{item.quantity}</td>
//                                         <td className="p-2">₹{item.price}</td>
//                                         <td className="p-2">{item.reorder_level}</td>
//                                         <td className={`p-2 ${color}`}>
//                                             {calculateDemand(item)}%
//                                         </td>
//                                         <td className="p-2 flex gap-2">
//                                             <button
//                                                 onClick={() => handleEdit(item)}
//                                                 className="px-3 py-1 bg-yellow-500 text-white rounded"
//                                             >
//                                                 Edit
//                                             </button>
//                                             <button
//                                                 onClick={() => handleRestock(item)}
//                                                 className="px-3 py-1 bg-green-600 text-white rounded"
//                                             >
//                                                 Restock
//                                             </button>
//                                             <button
//                                                 onClick={() => handleDelete(item.item_id)}
//                                                 className="px-3 py-1 bg-red-600 text-white rounded"
//                                             >
//                                                 Delete
//                                             </button>
//                                         </td>
//                                     </tr>
//                                 );
//                             })}
//                         </tbody>
//                         {/* <tbody>
//                             {items.map((item) => {
//                                 const demandPercent = calculateDemand(
//                                     item.item_id,
//                                     item.quantity
//                                 );
//                                 return (
//                                     <tr
//                                         key={item.item_id}
//                                         className={`border-t ${item.quantity <= item.reorder_level
//                                             ? "bg-red-100"
//                                             : ""
//                                             }`}
//                                     >
//                                         <td className="p-2">{item.item_id}</td>
//                                         <td className="p-2">{item.name}</td>
//                                         <td className="p-2">{item.category}</td>
//                                         <td className="p-2">{item.quantity}</td>
//                                         <td className="p-2">₹{item.price}</td>
//                                         <td className="p-2">{item.reorder_level}</td>
//                                         <td className="p-2">
//                                             {demandPercent}%
//                                         </td>

//                                     </tr>
//                                 );
//                             })}
//                         </tbody> */}
//                         {/* <tbody>
//                             {itemsWithDemand.map((item) => (
//                                 <tr
//                                     key={item.item_id}
//                                     className={`border-t ${item.quantity <= item.reorder_level ? "bg-red-100" : ""}`}
//                                 >
//                                     <td className="p-2">{item.item_id}</td>
//                                     <td className="p-2">{item.name}</td>
//                                     <td className="p-2">{item.category}</td>
//                                     <td className="p-2">{item.quantity}</td>
//                                     <td className="p-2">₹{item.price}</td>
//                                     <td className="p-2">{item.reorder_level}</td>
//                                     <td className="p-2">{item.demand_percent}%</td>

//                                 </tr>
//                             ))}
//                         </tbody> */}
//                     </table>
//                 </div>

//             )}
//         </div>
//     );
// }


"use client";

import { useEffect, useState } from "react";
import { getItems, createItem, updateItem, deleteItem } from "@/app/lib/api_items";
import { createTransaction, getTransactions } from "@/app/lib/api-transactions";

export default function ItemsPage() {
    const [items, setItems] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        name: "",
        description: "",
        category: "",
        quantity: 0,
        price: 0,
        supplier_id: "",
        reorder_level: 10,
        company_id: 1,
    });
    const [editingItem, setEditingItem] = useState(null);
    const userid = JSON.parse(localStorage.getItem("userdetails"))?.id;

    // Fetch items
    const fetchItems = async () => {
        try {
            const data = await getItems();
            setItems(data);
        } catch (err) {
            console.error("Error fetching items:", err);
        }
    };

    const fetchTransactions = async () => {
        try {
            const data = await getTransactions();
            setTransactions(data);
        } catch (err) {
            console.error("Error fetching transactions:", err);
        }
    };

    useEffect(() => {
        (async () => {
            setLoading(true);
            await Promise.all([fetchItems(), fetchTransactions()]);
            setLoading(false);
        })();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await updateItem(editingItem.item_id, form);
            } else {
                const newItem = await createItem(form);
                await createTransaction({
                    item_id: newItem.item_id || newItem.insertId,
                    user_id: userid,
                    transaction_type: "IN",
                    quantity: form.quantity,
                });
            }
            setForm({
                name: "",
                description: "",
                category: "",
                quantity: 0,
                price: 0,
                supplier_id: "",
                reorder_level: 10,
            });
            setEditingItem(null);
            fetchItems();
            fetchTransactions();
        } catch (err) {
            console.error("Error saving item:", err);
        }
    };

    const handleEdit = (item) => {
        setForm(item);
        setEditingItem(item);
    };

    const handleRestock = async (item) => {
        const restockAmount = prompt(`Enter quantity to restock for "${item.name}":`, "10");
        const qty = parseInt(restockAmount);
        if (isNaN(qty) || qty <= 0) {
            alert("Please enter a valid quantity greater than 0.");
            return;
        }
        try {
            const updatedItem = { ...item, quantity: parseInt(item.quantity) + qty };
            await updateItem(item.item_id, updatedItem);
            await createTransaction({
                item_id: item.item_id,
                user_id: userid,
                transaction_type: "IN",
                quantity: qty,
            });
            fetchItems();
            fetchTransactions();
            alert(`Successfully restocked ${qty} units of "${item.name}".`);
        } catch (err) {
            console.error("Error restocking item:", err);
            alert("Failed to restock item.");
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this item?")) return;
        try {
            await deleteItem(id);
            fetchItems();
            fetchTransactions();
        } catch (err) {
            console.error("Error deleting item:", err);
        }
    };

    // ---------------- DEMAND CALCULATION ----------------
    const getTodaysSales = (itemId) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // start of today

        // Sum all OUT transactions for today
        const salesToday = transactions
            .filter(t => t.transaction_type === "OUT" && t.item_id === itemId)
            .reduce((sum, t) => {
                const tDate = new Date(t.transaction_date);
                const localDate = new Date(tDate.getFullYear(), tDate.getMonth(), tDate.getDate());
                if (localDate.getTime() === today.getTime()) {
                    return sum + t.quantity;
                }
                return sum;
            }, 0);

        return salesToday;
    };

    // Calculate demand percentage based on today's sales and reorder level
    // const calculateDemandPercent = (item) => {
    //     if (!item.reorder_level) return 0;
    //     const todaysSales = getTodaysSales(item.item_id);
    //     let demandPercent = (todaysSales / item.reorder_level) * 100;
    //     if (demandPercent > 100) demandPercent = 100; // cap at 100%
    //     return demandPercent.toFixed(1); // one decimal place
    // };
    const dailySalesMap = (itemId) => {
        return transactions
            .filter((t) => t.transaction_type === "OUT" && t.item_id === itemId)
            .reduce((acc, t) => {
                const date = new Date(t.transaction_date).toLocaleDateString();
                acc[date] = (acc[date] || 0) + t.quantity;
                return acc;
            }, {});
    };

    // Calculate daily average sales over past 7 days
    const dailyAverageSales = (itemId) => {
        const salesMap = dailySalesMap(itemId);
        const salesValues = Object.values(salesMap);
        if (salesValues.length === 0) return 0;
        const total = salesValues.reduce((sum, val) => sum + val, 0);
        return total / 7; // average per day
    };

    // Calculate demand percent based on reorder level
    const calculateDemandPercent = (item) => {
        if (!item.reorder_level) return 0;
        const avgDailySales = dailyAverageSales(item.item_id);
        let demandPercent = (avgDailySales / item.reorder_level) * 100;
        if (demandPercent > 100) demandPercent = 100; // optional cap
        return demandPercent.toFixed(1); // one decimal place
    };
    // ---------------- RENDER ----------------
    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">📦 Items</h1>

            <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
                <input type="text" name="name" placeholder="Name" value={form.name} onChange={handleChange} className="border p-2 rounded" required />
                <input type="text" name="category" placeholder="Category" value={form.category} onChange={handleChange} className="border p-2 rounded" />
                <input type="number" name="quantity" placeholder="Quantity" value={form.quantity} onChange={handleChange} className="border p-2 rounded" />
                <input type="number" step="0.01" name="price" placeholder="Price" value={form.price} onChange={handleChange} className="border p-2 rounded" />
                <input type="number" name="reorder_level" placeholder="Reorder Level" value={form.reorder_level} onChange={handleChange} className="border p-2 rounded" />
                <input type="text" name="description" placeholder="Description" value={form.description} onChange={handleChange} className="border p-2 rounded col-span-2" />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded col-span-2">
                    {editingItem ? "Update Item" : "Add Item"}
                </button>
            </form>

            {loading ? (
                <p>Loading items...</p>
            ) : (
                <div className="overflow-y-auto h-120">
                    <table className="w-full bg-white rounded shadow">
                        <thead>
                            <tr className="bg-gray-200 text-left">
                                <th className="p-2">ID</th>
                                <th className="p-2">Name</th>
                                <th className="p-2">Category</th>
                                <th className="p-2">Quantity</th>
                                <th className="p-2">Price</th>
                                <th className="p-2">Reorder Level</th>
                                <th className="p-2">Demand %</th>
                                <th className="p-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => {
                                const demandPercent = calculateDemandPercent(item);
                                let color =
                                    demandPercent > 80 ? "text-red-600 font-bold" :
                                        demandPercent > 50 ? "text-yellow-600 font-semibold" :
                                            "text-green-600";

                                return (
                                    <tr key={item.item_id} className={`border-t ${item.quantity <= item.reorder_level ? "bg-red-100" : ""}`}>
                                        <td className="p-2">{item.item_id}</td>
                                        <td className="p-2">{item.name}</td>
                                        <td className="p-2">{item.category}</td>
                                        <td className="p-2">{item.quantity}</td>
                                        <td className="p-2">₹{item.price}</td>
                                        <td className="p-2">{item.reorder_level}</td>
                                        <td className={`p-2 ${color}`}>{demandPercent}%</td>
                                        <td className="p-2 flex gap-2">
                                            <button onClick={() => handleEdit(item)} className="px-3 py-1 bg-yellow-500 text-white rounded">Edit</button>
                                            <button onClick={() => handleRestock(item)} className="px-3 py-1 bg-green-600 text-white rounded">Restock</button>
                                            <button onClick={() => handleDelete(item.item_id)} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
