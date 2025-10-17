import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";


export async function GET(req, { params }) {
    try {
        const { companyId } = await verifyToken(req);
        const { invoice_id } = params;

        const transactions = await runQuery(
            `SELECT * FROM Invoices WHERE invoice_id = @invoice_id AND company_id = @companyId`,
            [
                { name: "invoice_id", type: sql.Int, value: invoice_id },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        if (transactions.length === 0) {
            return new Response(JSON.stringify({ error: "Invoice not found" }), { status: 404 });
        }

        return new Response(JSON.stringify(transactions[0]), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 401 });
    }
}



export async function PUT(req) {
    try {
        const { companyId, userId } = await verifyToken(req);
        const body = await req.json();

        const {
            invoice_id,
            customer_name,
            item_id,
            quantity,
            price,
            subtotal,
            gst,
            grand_total,
        } = body;

        const invId = Number(invoice_id);
        const newItemId = Number(item_id);
        const newQty = Number(quantity);

        // 🔹 Fetch existing invoice
        const [existing] = await runQuery(
            `SELECT quantity, item_id FROM Invoices WHERE invoice_id = @invoice_id AND company_id = @companyId`,
            [
                { name: "invoice_id", type: sql.Int, value: invId },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        if (!existing) {
            return new Response(
                JSON.stringify({ error: "Invoice not found" }),
                { status: 404 }
            );
        }

        const oldItemId = existing.item_id;
        const oldQty = existing.quantity;

        // 🔹 Adjust stock
        if (oldItemId === newItemId) {
            // Same item, adjust by difference
            const diff = newQty - oldQty;

            if (diff !== 0) {
                await runQuery(
                    `UPDATE Items SET quantity = quantity - @diff WHERE item_id = @item_id AND company_id = @companyId`,
                    [
                        { name: "diff", type: sql.Int, value: diff },
                        { name: "item_id", type: sql.Int, value: newItemId },
                        { name: "companyId", type: sql.Int, value: companyId },
                    ]
                );

                // Log adjustment transaction
                await runQuery(
                    `INSERT INTO Transactions (item_id, user_id, transaction_type, quantity, company_id)
           VALUES (@item_id, @user_id, @type, @quantity, @companyId)`,
                    [
                        { name: "item_id", type: sql.Int, value: newItemId },
                        { name: "user_id", type: sql.Int, value: userId },
                        {
                            name: "type",
                            type: sql.VarChar,
                            value: "OUT",
                        },
                        { name: "quantity", type: sql.Int, value: Math.abs(diff) },
                        { name: "companyId", type: sql.Int, value: companyId },
                    ]
                );
            }
        } else {
            // Different item: restore old item stock, deduct new item stock
            await runQuery(
                `UPDATE Items SET quantity = quantity + @oldQty WHERE item_id = @oldItem AND company_id = @companyId`,
                [
                    { name: "oldQty", type: sql.Int, value: oldQty },
                    { name: "oldItem", type: sql.Int, value: oldItemId },
                    { name: "companyId", type: sql.Int, value: companyId },
                ]
            );

            await runQuery(
                `UPDATE Items SET quantity = quantity - @newQty WHERE item_id = @newItem AND company_id = @companyId`,
                [
                    { name: "newQty", type: sql.Int, value: newQty },
                    { name: "newItem", type: sql.Int, value: newItemId },
                    { name: "companyId", type: sql.Int, value: companyId },
                ]
            );

            // Log reversal of old item and adjustment of new item
            await runQuery(
                `INSERT INTO Transactions (item_id, user_id, transaction_type, quantity, company_id)
         VALUES 
         (@oldItem, @user_id, 'IN (REVERSAL)', @oldQty, @companyId),
         (@newItem, @user_id, 'OUT (ADJUSTMENT)', @newQty, @companyId)`,
                [
                    { name: "oldItem", type: sql.Int, value: oldItemId },
                    { name: "oldQty", type: sql.Int, value: oldQty },
                    { name: "newItem", type: sql.Int, value: newItemId },
                    { name: "newQty", type: sql.Int, value: newQty },
                    { name: "user_id", type: sql.Int, value: userId },
                    { name: "companyId", type: sql.Int, value: companyId },
                ]
            );
        }

        // 🔹 Update invoice
        await runQuery(
            `UPDATE Invoices
       SET customer_name=@customer_name, item_id=@item_id, quantity=@quantity,
           price=@price, subtotal=@subtotal, gst=@gst, grand_total=@grand_total
       WHERE invoice_id=@invoice_id AND company_id=@companyId`,
            [
                { name: "customer_name", type: sql.VarChar, value: customer_name },
                { name: "item_id", type: sql.Int, value: newItemId },
                { name: "quantity", type: sql.Int, value: newQty },
                { name: "price", type: sql.Decimal(18, 2), value: price },
                { name: "subtotal", type: sql.Decimal(18, 2), value: subtotal },
                { name: "gst", type: sql.Decimal(18, 2), value: gst },
                { name: "grand_total", type: sql.Decimal(18, 2), value: grand_total },
                { name: "invoice_id", type: sql.Int, value: invId },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        return new Response(
            JSON.stringify({ message: "Invoice updated successfully" }),
            { status: 200 }
        );
    } catch (err) {
        console.error("Error updating invoice:", err);
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}

// 🔴 DELETE INVOICE (DELETE)
export async function DELETE(req, { params }) {
    try {
        const { companyId, userId } = await verifyToken(req);
        const { invoice_id } = params;

        // 🔹 Get invoice details
        const [invoice] = await runQuery(
            `SELECT item_id, quantity FROM Invoices WHERE invoice_id = @invoice_id AND company_id = @companyId`,
            [
                { name: "invoice_id", type: sql.Int, value: invoice_id },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        if (!invoice) {
            return new Response(JSON.stringify({ error: "Invoice not found" }), { status: 404 });
        }

        // 🔹 Delete invoice
        await runQuery(
            `DELETE FROM Invoices WHERE invoice_id = @invoice_id AND company_id = @companyId`,
            [
                { name: "invoice_id", type: sql.Int, value: invoice_id },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        // 🔹 Restore stock
        await runQuery(
            `UPDATE Items SET quantity = quantity + @qty WHERE item_id = @item_id AND company_id = @companyId`,
            [
                { name: "qty", type: sql.Int, value: invoice.quantity },
                { name: "item_id", type: sql.Int, value: invoice.item_id },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        // 🔹 Log return transaction
        await runQuery(
            `INSERT INTO Transactions (item_id, user_id, transaction_type, quantity, company_id)
       VALUES (@item_id, @user_id, 'IN (RETURN)', @quantity, @companyId)`,
            [
                { name: "item_id", type: sql.Int, value: invoice.item_id },
                { name: "user_id", type: sql.Int, value: userId },
                { name: "quantity", type: sql.Int, value: invoice.quantity },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        return new Response(
            JSON.stringify({ message: "Invoice deleted, stock restored, and transaction logged" }),
            { status: 200 }
        );
    } catch (err) {
        console.error("Error deleting invoice:", err);
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}
