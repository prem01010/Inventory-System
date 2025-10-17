// "use client";

// import { useEffect, useState } from "react";
// import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from "@/app/lib/api-transactions";
// import { getItems } from "@/app/lib/api_items";
// import { getUsers } from "@/app/lib/apiuser";

// export default function TransactionsPage() {
//     const [transactions, setTransactions] = useState([]);
//     const [items, setItems] = useState([]);
//     const [users, setUsers] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [form, setForm] = useState({
//         item_id: "",
//         user_id: "",
//         transaction_type: "IN",
//         quantity: 0,
//     });
//     const [editingTransaction, setEditingTransaction] = useState(null);

//     // Fetch data
//     const fetchTransactions = async () => {
//         setLoading(true);
//         try {
//             const data = await getTransactions();
//             setTransactions(data);
//         } catch (err) {
//             console.error("Error fetching transactions:", err);
//         }
//         setLoading(false);
//     };

//     const fetchItemsAndUsers = async () => {
//         try {
//             const itemsData = await getItems();
//             setItems(itemsData);
//             const usersData = await getUsers();
//             setUsers(usersData);
//         } catch (err) {
//             console.error("Error fetching items/users:", err);
//         }
//     };

//     useEffect(() => {
//         fetchTransactions();
//         fetchItemsAndUsers();
//     }, []);

//     const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         try {
//             if (editingTransaction) {
//                 await updateTransaction(editingTransaction.transaction_id, form);
//             } else {
//                 await createTransaction(form);
//             }
//             setForm({ item_id: "", user_id: "", transaction_type: "IN", quantity: 0 });
//             setEditingTransaction(null);
//             fetchTransactions();
//         } catch (err) {
//             console.error("Error saving transaction:", err);
//         }
//     };

//     const handleEdit = (transaction) => {
//         setForm(transaction);
//         setEditingTransaction(transaction);
//     };

//     const handleDelete = async (id) => {
//         if (!confirm("Are you sure you want to delete this transaction?")) return;
//         try {
//             await deleteTransaction(id);
//             fetchTransactions();
//         } catch (err) {
//             console.error("Error deleting transaction:", err);
//         }
//     };

//     return (
//         <div>
//             <h1 className="text-2xl font-bold mb-4">🔄 Transactions</h1>

//             {/* Add / Edit Form */}
//             <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
//                 <select name="item_id" value={form.item_id} onChange={handleChange} className="border p-2 rounded" required>
//                     <option value="">Select Item</option>
//                     {items.map((item) => (
//                         <option key={item.item_id} value={item.item_id}>{item.name}</option>
//                     ))}
//                 </select>

//                 <select name="user_id" value={form.user_id} onChange={handleChange} className="border p-2 rounded" required>
//                     <option value="">Select User</option>
//                     {users.map((user) => (
//                         <option key={user.user_id} value={user.user_id}>{user.name}</option>
//                     ))}
//                 </select>

//                 <select name="transaction_type" value={form.transaction_type} onChange={handleChange} className="border p-2 rounded">
//                     <option value="IN">IN</option>
//                     <option value="OUT">OUT</option>
//                 </select>

//                 <input type="number" name="quantity" placeholder="Quantity" value={form.quantity} onChange={handleChange} className="border p-2 rounded" required />

//                 <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded col-span-2">
//                     {editingTransaction ? "Update Transaction" : "Add Transaction"}
//                 </button>
//             </form>

//             {/* Transactions Table */}
//             {loading ? (
//                 <p>Loading transactions...</p>
//             ) : (
//                 <div className="overflow-y-auto h-150">
//                     <table className="w-full bg-white rounded shadow">
//                         <thead>
//                             <tr className="bg-gray-200 text-left">
//                                 <th className="p-2">ID</th>
//                                 <th className="p-2">Item</th>
//                                 <th className="p-2">User</th>
//                                 <th className="p-2">Type</th>
//                                 <th className="p-2">Quantity</th>
//                                 <th className="p-2">Date</th>
//                                 <th className="p-2">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {transactions.map((t) => (
//                                 <tr key={t.transaction_id} className="border-t">
//                                     <td className="p-2">{t.transaction_id}</td>
//                                     <td className="p-2">{t.item_name || t.item_id}</td>
//                                     <td className="p-2">{t.user_name || t.user_id}</td>
//                                     <td className="p-2">{t.transaction_type}</td>
//                                     <td className="p-2">{t.quantity}</td>
//                                     <td className="p-2">{t.transaction_date ? new Date(t.transaction_date).toLocaleString() : "-"}</td>
//                                     <td className="p-2 flex gap-2">
//                                         <button onClick={() => handleEdit(t)} className="px-3 py-1 bg-yellow-500 text-white rounded">Edit</button>
//                                         <button onClick={() => handleDelete(t.transaction_id)} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>
//             )}
//         </div>
//     );
// }

// ******************************************************************************************************************************************

// "use client";

// import { useEffect, useState } from "react";
// import {
//   getTransactions,
//   createTransaction,
//   updateTransaction,
//   deleteTransaction,
// } from "@/app/lib/api-transactions";
// import { getItems } from "@/app/lib/api_items";
// import { getUsers } from "@/app/lib/apiuser";

// export default function TransactionsPage() {
//   const [transactions, setTransactions] = useState([]);
//   const [items, setItems] = useState([]);
//   console.log("Items:", items);

//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [form, setForm] = useState({
//     item_id: "",
//     user_id: "",
//     transaction_type: "IN",
//     quantity: 0,
//   });
//   const [editingTransaction, setEditingTransaction] = useState(null);

//   // Fetch all data
//   const fetchTransactions = async () => {
//     setLoading(true);
//     try {
//       const data = await getTransactions();
//       setTransactions(data);
//     } catch (err) {
//       console.error("Error fetching transactions:", err);
//     }
//     setLoading(false);
//   };

//   const fetchItemsAndUsers = async () => {
//     try {
//       const itemsData = await getItems();
//       setItems(itemsData);
//       const usersData = await getUsers();
//       setUsers(usersData);
//     } catch (err) {
//       console.error("Error fetching items/users:", err);
//     }
//   };

//   useEffect(() => {
//     fetchTransactions();
//     fetchItemsAndUsers();
//   }, []);

//   function numberToWords(num) {
//     const a = [
//       "", "One", "Two", "Three", "Four", "Five", "Six",
//       "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
//       "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
//     ];
//     const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

//     const inWords = (n) => {
//       if (n < 20) return a[n];
//       if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
//       if (n < 1000) return a[Math.floor(n / 100)] + " Hundred " + (n % 100 ? "and " + inWords(n % 100) : "");
//       if (n < 100000) return inWords(Math.floor(n / 1000)) + " Thousand " + inWords(n % 1000);
//       if (n < 10000000) return inWords(Math.floor(n / 100000)) + " Lakh " + inWords(n % 100000);
//       return inWords(Math.floor(n / 10000000)) + " Crore " + inWords(n % 10000000);
//     };

//     return "Rupees " + inWords(Math.round(num)) + " Only";
//   }



//   // Generate Indian GST Invoice
//   const handleInvoice = async (transaction) => {
//     try {
//       const item = items.find(
//         (i) => i.name === transaction.item_name || i.item_id === transaction.item_id
//       );
//       if (!item) {
//         alert("Item details not found for invoice.");
//         return;
//       }

//       const price = parseFloat(item.price) || 0;
//       const quantity = parseInt(transaction.quantity);
//       const subtotal = price * quantity;
//       const gstRate = 0.18; // 18%
//       const gstAmount = subtotal * gstRate;
//       const cgst = gstAmount / 2;
//       const sgst = gstAmount / 2;
//       const total = subtotal + gstAmount;

//       // ✅ Load jsPDF dynamically
//       const { jsPDF } = await import("jspdf");
//       const doc = new jsPDF();

//       // ===== HEADER =====
//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(18);
//       doc.text("TAX INVOICE", 85, 15);

//       // Company Info
//       doc.setFontSize(12);
//       doc.setFont("helvetica", "normal");
//       doc.text("My Inventory Pvt. Ltd.", 14, 30);
//       doc.text("123 MG Road, Bengaluru, Karnataka - 560001", 14, 36);
//       doc.text("GSTIN: 29ABCDE1234F1Z5", 14, 42);
//       doc.text("Email: support@myinventory.com | Phone: +91-9876543210", 14, 48);

//       // Optional logo (make sure you have /public/logo.png)
//       try {
//         const logo = new Image();
//         logo.src = "/logo.png";
//         doc.addImage(logo, "PNG", 165, 10, 30, 25);
//       } catch (e) {
//         console.warn("Logo not found, skipping...");
//       }

//       // ===== INVOICE DETAILS =====
//       const date = new Date(transaction.transaction_date || new Date());
//       doc.setFont("helvetica", "bold");
//       doc.text("Invoice Details", 14, 60);
//       doc.setFont("helvetica", "normal");
//       doc.text(`Invoice No: INV-${transaction.transaction_id}`, 14, 66);
//       doc.text(`Date: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`, 14, 72);
//       doc.text(`Buyer: ${transaction.user_name || transaction.user_id}`, 14, 78);

//       // ===== ITEM TABLE =====
//       const startY = 90;
//       doc.setFont("helvetica", "bold");
//       doc.text("Item Description", 14, startY);
//       doc.text("Qty", 90, startY);
//       doc.text("Rate", 110, startY);
//       doc.text("Amount", 140, startY);
//       doc.text("GST", 170, startY);

//       doc.setFont("helvetica", "normal");
//       const y = startY + 8;
//       doc.text(item.name, 14, y);
//       doc.text(String(quantity), 90, y);
//       doc.text(`₹${price.toFixed(2)}`, 110, y);
//       doc.text(`₹${subtotal.toFixed(2)}`, 140, y);
//       doc.text("18%", 170, y);

//       // ===== TAX SUMMARY =====
//       const summaryY = y + 15;
//       doc.setFont("helvetica", "bold");
//       doc.text("Tax Summary", 14, summaryY);

//       doc.setFont("helvetica", "normal");
//       doc.text(`CGST (9%): ₹${cgst.toFixed(2)}`, 14, summaryY + 6);
//       doc.text(`SGST (9%): ₹${sgst.toFixed(2)}`, 14, summaryY + 12);
//       doc.text(`Subtotal: ₹${subtotal.toFixed(2)}`, 14, summaryY + 18);
//       doc.text(`Total: ₹${total.toFixed(2)}`, 14, summaryY + 24);

//       // ===== FOOTER =====
//       const footerY = summaryY + 40;
//       doc.setFontSize(10);
//       doc.text("Amount in words:", 14, footerY);
//       const words = numberToWords(total);
//       doc.text(words, 14, footerY + 6);

//       doc.setFont("helvetica", "italic");
//       doc.text("Thank you for your business!", 70, footerY + 20);
//       doc.text("This is a system-generated invoice.", 65, footerY + 26);

//       // Save
//       doc.save(`Invoice_${transaction.transaction_id}.pdf`);
//     } catch (err) {
//       console.error("Error generating GST invoice:", err);
//       alert("Failed to generate invoice. Check console for details.");
//     }
//   };



//   // Handle input change
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setForm((prev) => ({
//       ...prev,
//       [name]: name === "quantity" ? parseInt(value) : value,
//     }));
//   };

//   // Add or update transaction
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       if (editingTransaction) {
//         await updateTransaction(editingTransaction.transaction_id, form);
//       } else {
//         await createTransaction(form);
//       }
//       setForm({ item_id: "", user_id: "", transaction_type: "IN", quantity: 0 });
//       setEditingTransaction(null);
//       fetchTransactions();
//     } catch (err) {
//       console.error("Error saving transaction:", err);
//       alert("Failed to save transaction. Check console for details.");
//     }
//   };

//   // Edit transaction
//   const handleEdit = (transaction) => {
//     console.log("Editing transaction:", transaction);

//     setForm({
//       item_id: transaction.item_name,
//       user_id: transaction.user_name,
//       transaction_type: transaction.transaction_type,
//       quantity: transaction.quantity,
//     });
//     setEditingTransaction(transaction);
//   };

//   // Delete transaction
//   const handleDelete = async (id) => {
//     if (!confirm("Are you sure you want to delete this transaction?")) return;
//     try {
//       await deleteTransaction(id);
//       fetchTransactions();
//     } catch (err) {
//       console.error("Error deleting transaction:", err);
//       alert("Failed to delete transaction. Check console for details.");
//     }
//   };

//   return (
//     <div>
//       <h1 className="text-2xl font-bold mb-4">🔄 Transactions</h1>

//       {/* Add / Edit Form */}
//       <form
//         onSubmit={handleSubmit}
//         className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4"
//       >
//         <select
//           name="item_id"
//           value={form.item_id}
//           onChange={handleChange}
//           className="border p-2 rounded"
//           required
//         >
//           <option value="">Select Item</option>
//           {items.map((item) => (
//             <option key={item.item_id} value={item.name}>
//               {item.name}
//             </option>
//           ))}
//         </select>

//         <select
//           name="user_id"
//           value={form.user_id}
//           onChange={handleChange}
//           className="border p-2 rounded"
//           required
//         >
//           <option value="">Select User</option>
//           {users.map((user) => (
//             <option key={user.user_id} value={user.name}>
//               {user.name}
//             </option>
//           ))}
//         </select>

//         <select
//           name="transaction_type"
//           value={form.transaction_type}
//           onChange={handleChange}
//           className="border p-2 rounded"
//         >
//           <option value="IN">IN</option>
//           <option value="OUT">OUT</option>
//         </select>

//         <input
//           type="number"
//           name="quantity"
//           placeholder="Quantity"
//           value={form.quantity}
//           onChange={handleChange}
//           className="border p-2 rounded"
//           required
//           min={1}
//         />

//         <button
//           type="submit"
//           className="bg-blue-600 text-white px-4 py-2 rounded col-span-2"
//         >
//           {editingTransaction ? "Update Transaction" : "Add Transaction"}
//         </button>
//       </form>

//       {/* Transactions Table */}
//       {loading ? (
//         <p>Loading transactions...</p>
//       ) : (
//         <div className="overflow-y-auto h-150">
//           <table className="w-full bg-white rounded shadow">
//             <thead>
//               <tr className="bg-gray-200 text-left">
//                 <th className="p-2">ID</th>
//                 <th className="p-2">Item</th>
//                 <th className="p-2">User</th>
//                 <th className="p-2">Type</th>
//                 <th className="p-2">Quantity</th>
//                 <th className="p-2">Date</th>
//                 <th className="p-2">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {transactions.map((t) => (
//                 <tr key={t.transaction_id} className="border-t">
//                   <td className="p-2">{t.transaction_id}</td>
//                   <td className="p-2">{t.item_name || t.item_id}</td>
//                   <td className="p-2">{t.user_name || t.user_id}</td>
//                   <td className="p-2">{t.transaction_type}</td>
//                   <td className="p-2">{t.quantity}</td>
//                   <td className="p-2">
//                     {t.transaction_date
//                       ? new Date(t.transaction_date).toLocaleString()
//                       : "-"}
//                   </td>
//                   <td className="p-2 flex gap-2">
//                     <button
//                       onClick={() => handleEdit(t)}
//                       className="px-3 py-1 bg-yellow-500 text-white rounded"
//                     >
//                       Edit
//                     </button>
//                     <button
//                       onClick={() => handleDelete(t.transaction_id)}
//                       className="px-3 py-1 bg-red-600 text-white rounded"
//                     >
//                       Delete
//                     </button>
//                     <button
//                       onClick={() => handleInvoice(t)}
//                       className="px-3 py-1 bg-green-600 text-white rounded"
//                     >
//                       Invoice
//                     </button>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "@/app/lib/api-transactions";
import { getItems } from "@/app/lib/api_items";
import { getUsers } from "@/app/lib/apiuser";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "jspdf-autotable";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    item_id: "",
    user_id: "",
    transaction_type: "IN",
    quantity: 0,
  });
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null); // for invoice
  const formatLocalDate = (dateString) => {
    const utcDate = new Date(dateString);
    // Convert to India Standard Time
    return utcDate.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    });
  };


  // Fetch all data
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
    setLoading(false);
  };

  const fetchItemsAndUsers = async () => {
    try {
      const itemsData = await getItems();
      setItems(itemsData);
      const usersData = await getUsers();
      setUsers(usersData);
    } catch (err) {
      console.error("Error fetching items/users:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchItemsAndUsers();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "quantity" ? parseInt(value) : value,
    }));
  };

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTransaction) {
        await updateTransaction(editingTransaction.transaction_id, form);
      } else {
        await createTransaction(form);
      }
      setForm({ item_id: "", user_id: "", transaction_type: "IN", quantity: 0 });
      setEditingTransaction(null);
      fetchTransactions();
    } catch (err) {
      console.error("Error saving transaction:", err);
      alert("Failed to save transaction. Check console for details.");
    }
  };

  // Edit transaction
  const handleEdit = (transaction) => {
    setForm({
      item_id: transaction.item_name,
      user_id: transaction.user_name,
      transaction_type: transaction.transaction_type,
      quantity: transaction.quantity,
    });
    setEditingTransaction(transaction);
  };

  // Delete transaction
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;
    try {
      await deleteTransaction(id);
      fetchTransactions();
    } catch (err) {
      console.error("Error deleting transaction:", err);
      alert("Failed to delete transaction. Check console for details.");
    }
  };

  // 🧾 Generate invoice PDF
  const generateInvoicePDF = async (transaction) => {
    const item = items.find(
      (i) =>
        i.item_id === Number(transaction.item_id) ||
        i.name === transaction.item_name
    );
    if (!item) {
      alert("Item not found for this transaction!");
      return;
    }

    const subtotal = item.price * transaction.quantity;
    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    // Updated HTML with bigger fonts and height
    const invoiceHTML = `
    <div id="invoice-section" style="width:100%;min-height:1400px;padding:40px;font-family:Arial;font-size:22px;border:1px solid #ccc;">
      <h1 style="text-align:center;margin:10px;font-size:32px;">INVOICE</h1>
      <hr/>
      <p style="font-size:22px;"><strong>Date:</strong> ${new Date(transaction.transaction_date).toLocaleString()}</p>
      <p style="font-size:22px;"><strong>Transaction ID:</strong> ${transaction.transaction_id}</p>
      <p style="font-size:22px;"><strong>User:</strong> ${transaction.user_name || transaction.user_id}</p>
      <br/>

      <table style="width:100%;border-collapse:collapse;font-size:20px;">
        <thead>
          <tr>
            <th style="border:1px solid #555;padding:12px;">Sr. No</th>
            <th style="border:1px solid #555;padding:12px;">Item</th>
            <th style="border:1px solid #555;padding:12px;">Quantity</th>
            <th style="border:1px solid #555;padding:12px;">Price (₹)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border:1px solid #555;padding:12px;text-align:center;">1</td>
            <td style="border:1px solid #555;padding:12px;">${item.name}</td>
            <td style="border:1px solid #555;padding:12px;text-align:center;">${transaction.quantity}</td>
            <td style="border:1px solid #555;padding:12px;text-align:right;">${item.price.toFixed(2)}</td>
          </tr>
          <tr>
            <td colspan="3" style="border:1px solid #555;padding:12px;text-align:right;">Subtotal (₹)</td>
            <td style="border:1px solid #555;padding:12px;text-align:right;">₹${subtotal.toFixed(2)}</td>
          </tr>
          <tr>
            <td colspan="3" style="border:1px solid #555;padding:12px;text-align:right;">GST (18%)</td>
            <td style="border:1px solid #555;padding:12px;text-align:right;">₹${gst.toFixed(2)}</td>
          </tr>
          <tr style="background-color:#f0f0f0;font-weight:bold;">
            <td colspan="3" style="border:1px solid #555;padding:12px;text-align:right;">Total</td>
            <td style="border:1px solid #555;padding:12px;text-align:right;">₹${total.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <p style="margin-top:40px;text-align:center;font-size:24px;">Thank you for your business!</p>
    </div>
  `;

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = invoiceHTML;
    document.body.appendChild(tempDiv);

    const canvas = await html2canvas(tempDiv, { scale: 3 }); // higher scale for sharpness
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Invoice_${transaction.transaction_id}.pdf`);

    document.body.removeChild(tempDiv);
  };


  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">🔄 Transactions</h1>

      {/* Add / Edit Form */}
      {/* <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4"
      >
        <select
          name="item_id"
          value={form.item_id}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        >
          <option value="">Select Item</option>
          {items.map((item) => (
            <option key={item.item_id} value={item.item_id}>
              {item.name}
            </option>
          ))}
        </select>

        {/* <select
          name="user_id"
          value={form.user_id}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        >
          <option value="">Select User</option>
          {users.map((user) => (
            <option key={user.user_id} value={user.user_id}>
              {user.name}
            </option>
          ))}
            
        </select> */}

      {/* <input
          type="text"
          name="user_id"
          placeholder="Customer Name"
          value={form.user_id}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        /> */}


      {/* <select
          name="transaction_type"
          value={form.transaction_type}
          onChange={handleChange}
          className="border p-2 rounded"
        >
          <option value="IN">IN</option>
          <option value="OUT">OUT</option>
        </select> */}


      {/*  <input
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={form.quantity}
          onChange={handleChange}
          className="border p-2 rounded"
          required
          min={1}
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded col-span-2"
        >
          {editingTransaction ? "Update Transaction" : "Add Transaction"}
        </button>
      </form> */}

      {/* Transactions Table */}
      {loading ? (
        <p>Loading transactions...</p>
      ) : (
        <div className="overflow-y-auto h-200">
          <table className="w-full bg-white rounded shadow border border-gray-300 border-collapse">
            <thead>
              <tr className="bg-gray-200 text-left">
                <th className="border border-gray-300 p-2">ID</th>
                <th className="border border-gray-300 p-2">Item</th>
                <th className="border border-gray-300 p-2">User</th>
                <th className="border border-gray-300 p-2">Type</th>
                <th className="border border-gray-300 p-2">Quantity</th>
                <th className="border border-gray-300 p-2">Date</th>
                {/* <th className="border border-gray-300 p-2">Actions</th> */}
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, i) => (
                <tr key={t.transaction_id} className={`border-t ${t.transaction_type === "IN" ? "bg-green-100" : t.transaction_type === "OUT" ? "bg-red-100" : ""
                  }`} >
                  <td className="border border-gray-300 p-2">{i + 1}</td>
                  <td className="border border-gray-300 p-2">{t.item_name || t.item_id}</td>
                  <td className="border border-gray-300 p-2">{t.user_name || t.user_id}</td>
                  <td className="border border-gray-300 p-2">{t.transaction_type}</td>
                  <td className="border border-gray-300 p-2">{t.quantity}</td>
                  <td className="border border-gray-300 p-2">
                    {formatLocalDate(t.transaction_date)}
                  </td>
                  {/* <td className="border border-gray-300 p-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(t)}
                      className="px-3 py-1 bg-yellow-500 text-white rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(t.transaction_id)}
                      className="px-3 py-1 bg-red-600 text-white rounded"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => generateInvoicePDF(t)}
                      className="px-3 py-1 bg-green-600 text-white rounded"
                    >
                      Invoice
                    </button>
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
