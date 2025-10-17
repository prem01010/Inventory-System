import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

// GET single transaction
export async function GET(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { transaction_id } = params;

    const transactions = await runQuery(
      `SELECT * FROM Transactions WHERE transaction_id = @transaction_id AND company_id = @companyId`,
      [
        { name: "transaction_id", type: sql.Int, value: transaction_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    if (transactions.length === 0) {
      return new Response(JSON.stringify({ error: "Transaction not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(transactions[0]), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// PUT update transaction
export async function PUT(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { transaction_id } = params;
    const { transaction_type, quantity, item_id } = await req.json();

    await runQuery(
      `UPDATE Transactions 
       SET transaction_type = @transaction_type, quantity = @quantity, item_id = @item_id
       WHERE transaction_id = @transaction_id AND company_id = @companyId`,
      [
        { name: "transaction_type", type: sql.VarChar, value: transaction_type },
        { name: "quantity", type: sql.Int, value: quantity },
        { name: "item_id", type: sql.Int, value: item_id },
        { name: "transaction_id", type: sql.Int, value: transaction_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Transaction updated" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// DELETE transaction
export async function DELETE(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { transaction_id } = params;

    await runQuery(
      `DELETE FROM Transactions WHERE transaction_id = @transaction_id AND company_id = @companyId`,
      [
        { name: "transaction_id", type: sql.Int, value: transaction_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Transaction deleted" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
