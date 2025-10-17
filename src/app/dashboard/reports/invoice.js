"use client";

import { useEffect, useState } from "react";
import {
    getInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
} from "@/app/lib/api_invoices";
import { getItems } from "@/app/lib/api_items";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function InvoicePage() {
    const [invoices, setInvoices] = useState([]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    console.log(editingId);

    const [form, setForm] = useState({
        invoice_id: null,
        customer_name: "",
        item_id: "",
        quantity: 0,
        price: 0,
        subtotal: 0,
        gst: 0,
        grand_total: 0,
    });

    // Fetch invoices and items
    useEffect(() => {
        async function fetchData() {
            try {
                const [invData, itemData] = await Promise.all([getInvoices(), getItems()]);
                setInvoices(invData);
                setItems(itemData);
            } catch (err) {
                console.error("Error loading data:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // Auto-calculate totals whenever item or quantity changes
    useEffect(() => {
        const selectedItem = items.find((i) => i.item_id == form.item_id);
        const price = selectedItem ? selectedItem.price : 0;
        const subtotal = price * form.quantity;
        const gst = subtotal * 0.18;
        const grand_total = subtotal + gst;

        setForm((prev) => ({
            ...prev,
            price,
            subtotal,
            gst,
            grand_total,
        }));
    }, [form.item_id, form.quantity, items]);

    // Handle input change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: name === "quantity" ? Number(value) : value,
        }));
    };

    // Create or update invoice
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (!form.item_id || !form.customer_name || !form.quantity) {
                alert("Please fill all required fields.");
                return;
            }

            if (editingId) {
                await updateInvoice(editingId, form); // PUT request now reads invoice_id from body
                alert("Invoice updated successfully");
            } else {
                await createInvoice(form);
                alert("Invoice created successfully");
            }

            // Reset form
            setForm({
                invoice_id: null,
                customer_name: "",
                item_id: "",
                quantity: 0,
                price: 0,
                subtotal: 0,
                gst: 0,
                grand_total: 0,
            });
            setEditingId(null);

            // Refresh invoices
            const invData = await getInvoices();
            setInvoices(invData);
        } catch (err) {
            console.error("Error saving invoice:", err);
            alert("Error: " + err.message);
        }
    };

    // Edit invoice
    const handleEdit = (invoice) => {
        setForm({
            invoice_id: invoice.invoice_id,
            customer_name: invoice.customer_name,
            item_id: invoice.item_id,
            quantity: invoice.quantity,
            price: invoice.price,
            subtotal: invoice.subtotal,
            gst: invoice.gst,
            grand_total: invoice.grand_total,
        });
        setEditingId(invoice.invoice_id);
    };

    // Delete invoice
    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this invoice?")) return;
        try {
            await deleteInvoice(id);
            const invData = await getInvoices();
            setInvoices(invData);
            alert("Invoice deleted successfully");
        } catch (err) {
            console.error("Error deleting invoice:", err);
            alert("Error: " + err.message);
        }
    };

    // Generate PDF
    const generateInvoicePDF = async (invoice) => {
        const item = items.find((i) => i.item_id === invoice.item_id) || {};
        if (!item.name) {
            alert("Item not found for this invoice!");
            return;
        }

        const subtotal = item.price * invoice.quantity;
        const gst = subtotal * 0.18;
        const total = subtotal + gst;

        const invoiceHTML = `
      <div style="width:100%;padding:40px;font-family:Arial;font-size:22px;border:1px solid #ccc;">
        <h1 style="text-align:center;font-size:36px;">INVOICE</h1>
        <p><strong>Date:</strong> ${new Date(invoice.invoice_date).toLocaleString()}</p>
        <p><strong>Invoice ID:</strong> ${invoice.invoice_id}</p>
        <p><strong>Customer:</strong> ${invoice.customer_name}</p>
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
              <td style="border:1px solid #555;padding:12px;text-align:center;">${invoice.quantity}</td>
              <td style="border:1px solid #555;padding:12px;text-align:right;">₹${item.price.toFixed(2)}</td>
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
      </div>
    `;

        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = invoiceHTML;
        document.body.appendChild(tempDiv);

        const canvas = await html2canvas(tempDiv, { scale: 3 });
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("p", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Invoice_${invoice.invoice_id}.pdf`);

        document.body.removeChild(tempDiv);
    };

    if (loading) return <p>Loading...</p>;

    return (
        <div className="p-6">
            {/* <h1 className="text-2xl font-semibold mb-4">Invoices</h1> */}

            {/* Form */}
            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-100 p-4 rounded-lg mb-6"
            >
                <input
                    type="text"
                    name="customer_name"
                    placeholder="Customer Name"
                    value={form.customer_name}
                    onChange={handleChange}
                    className="p-2 border rounded"
                    required
                />

                <select
                    name="item_id"
                    value={form.item_id}
                    onChange={handleChange}
                    className="p-2 border rounded"
                    required
                >
                    <option value="">Select Item</option>
                    {items.map((i) => (
                        <option key={i.item_id} value={i.item_id}>
                            {i.name}
                        </option>
                    ))}
                </select>

                <input
                    type="number"
                    name="quantity"
                    placeholder="Quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    className="p-2 border rounded"
                    min="1"
                    required
                />

                <input
                    type="number"
                    name="price"
                    placeholder="Price"
                    value={form.price}
                    readOnly
                    className="p-2 border rounded bg-gray-200"
                />
                <input
                    type="number"
                    name="subtotal"
                    placeholder="Subtotal"
                    value={form.subtotal}
                    readOnly
                    className="p-2 border rounded bg-gray-200"
                />
                <input
                    type="number"
                    name="gst"
                    placeholder="GST (18%)"
                    value={form.gst}
                    readOnly
                    className="p-2 border rounded bg-gray-200"
                />
                <input
                    type="number"
                    name="grand_total"
                    placeholder="Grand Total"
                    value={form.grand_total}
                    readOnly
                    className="p-2 border rounded bg-gray-200"
                />

                <button
                    type="submit"
                    className="bg-blue-600 text-white rounded p-2 hover:bg-blue-700"
                >
                    {editingId ? "Update Invoice" : "Create Invoice"}
                </button>
            </form>

            {/* Invoice Table */}
            <table className="w-full border">
                <thead className="bg-gray-200">
                    <tr className="text-left">
                        <th className="border p-2">Sr. No</th>
                        <th className="border p-2">Customer</th>
                        <th className="border p-2">Item Name</th>
                        <th className="border p-2">Qty</th>
                        <th className="border p-2">Price</th>
                        <th className="border p-2">Subtotal</th>
                        <th className="border p-2">GST</th>
                        <th className="border p-2">Total</th>
                        <th className="border p-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map((inv, i) => (
                        <tr key={inv.invoice_id} className="text-left">
                            <td className="border p-2">{i + 1}</td>
                            <td className="border p-2 text">{inv.customer_name}</td>
                            <td className="border p-2">{inv.item_name}</td>
                            <td className="border p-2">{inv.quantity}</td>
                            <td className="border p-2">{inv.price}</td>
                            <td className="border p-2">{inv.subtotal}</td>
                            <td className="border p-2">{inv.gst}</td>
                            <td className="border p-2 font-semibold">{inv.grand_total}</td>
                            <td className="border p-2">
                                <button
                                    onClick={() => handleEdit(inv)}
                                    className="bg-yellow-500 text-white px-2 py-1 rounded mr-2"
                                >
                                    Edit
                                </button>
                                {/* <button
                                    onClick={() => handleDelete(inv.invoice_id)}
                                    className="bg-red-600 text-white px-2 py-1 rounded mr-2"
                                >
                                    Delete
                                </button> */}
                                <button
                                    onClick={() => generateInvoicePDF(inv)}
                                    className="bg-red-600 text-white px-2 py-1 rounded"
                                >
                                    Download PDF
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
