import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

export async function GET(req) {
  try {
    const { companyId } = await verifyToken(req);

    const txns = await runQuery(
      `SELECT t.transaction_id, t.item_id, t.transaction_type, t.quantity, t.transaction_date,
              i.name AS item_name, u.name AS user_name
       FROM Transactions t
       JOIN Items i ON t.item_id = i.item_id
       JOIN Users u ON t.user_id = u.user_id
       WHERE t.company_id = @companyId`,
      [{ name: "companyId", type: sql.Int, value: companyId }]
    );

    return new Response(JSON.stringify(txns), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

export async function POST(req) {
  try {
    const { companyId, userId } = await verifyToken(req);
    const { item_id, transaction_type, quantity } = await req.json();

    await runQuery(
      `INSERT INTO Transactions (item_id, user_id, transaction_type, quantity, company_id)
       VALUES (@item_id, @user_id, @transaction_type, @quantity, @companyId)`,
      [
        { name: "item_id", type: sql.Int, value: item_id },
        { name: "user_id", type: sql.Int, value: userId },
        { name: "transaction_type", type: sql.VarChar, value: transaction_type },
        { name: "quantity", type: sql.Int, value: quantity },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Transaction added" }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
