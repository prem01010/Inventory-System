import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

export async function GET(req) {
    try {
        const { companyId } = await verifyToken(req);

        const invoices = await runQuery(
            `SELECT 
          inv.invoice_id, 
          inv.customer_name, 
          inv.quantity, 
          inv.price,
          inv.subtotal, 
          inv.gst, 
          inv.grand_total, 
          inv.invoice_date,
          i.item_id,
          i.name AS item_name,
          i.description,
          i.category,
          i.price AS item_price
       FROM Invoices inv
       JOIN Items i ON inv.item_id = i.item_id
       WHERE inv.company_id = @companyId
       ORDER BY inv.invoice_date DESC`,
            [{ name: "companyId", type: sql.Int, value: companyId }]
        );

        return new Response(JSON.stringify(invoices), { status: 200 });
    } catch (err) {
        console.error("Error fetching invoices:", err);
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}


export async function POST(req) {
    try {
        const { companyId, userId } = await verifyToken(req);
        const { customer_name, item_id, quantity, price, subtotal, gst, grand_total } =
            await req.json();

        // 🔹 Step 1: Validate item and stock
        const [item] = await runQuery(
            `SELECT quantity FROM Items WHERE item_id = @item_id AND company_id = @companyId`,
            [
                { name: "item_id", type: sql.Int, value: item_id },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        if (!item) {
            return new Response(JSON.stringify({ error: "Item not found" }), { status: 404 });
        }

        if (item.quantity < quantity) {
            return new Response(
                JSON.stringify({ error: "Insufficient stock available" }),
                { status: 400 }
            );
        }

        // 🔹 Step 2: Insert into Invoices table
        await runQuery(
            `INSERT INTO Invoices (customer_name, item_id, quantity, price, subtotal, gst, grand_total, invoice_date, company_id)
       VALUES (@customer_name, @item_id, @quantity, @price, @subtotal, @gst, @grand_total, GETDATE(), @companyId)`,
            [
                { name: "customer_name", type: sql.VarChar, value: customer_name },
                { name: "item_id", type: sql.Int, value: item_id },
                { name: "quantity", type: sql.Int, value: quantity },
                { name: "price", type: sql.Decimal(18, 2), value: price },
                { name: "subtotal", type: sql.Decimal(18, 2), value: subtotal },
                { name: "gst", type: sql.Decimal(18, 2), value: gst },
                { name: "grand_total", type: sql.Decimal(18, 2), value: grand_total },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        // 🔹 Step 3: Deduct sold quantity from Items
        await runQuery(
            `UPDATE Items
       SET quantity = quantity - @quantity
       WHERE item_id = @item_id AND company_id = @companyId`,
            [
                { name: "quantity", type: sql.Int, value: quantity },
                { name: "item_id", type: sql.Int, value: item_id },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        // 🔹 Step 4: Log "OUT" transaction
        await runQuery(
            `INSERT INTO Transactions (item_id, user_id, transaction_type, quantity, company_id)
       VALUES (@item_id, @user_id, 'OUT', @quantity, @companyId)`,
            [
                { name: "item_id", type: sql.Int, value: item_id },
                { name: "user_id", type: sql.Int, value: userId },
                { name: "quantity", type: sql.Int, value: quantity },
                { name: "companyId", type: sql.Int, value: companyId },
            ]
        );

        return new Response(
            JSON.stringify({ message: "Invoice created and transaction logged successfully" }),
            { status: 201 }
        );
    } catch (err) {
        console.error("Error creating invoice:", err);
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}
