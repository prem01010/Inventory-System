import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

export async function GET(req) {
  try {
    const { companyId } = await verifyToken(req);

    const suppliers = await runQuery(
      `SELECT supplier_id, name, contact_name, phone, email, address
       FROM Suppliers WHERE company_id = @companyId AND active = 1`,
      [{ name: "companyId", type: sql.Int, value: companyId }]
    );

    return new Response(JSON.stringify(suppliers), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

export async function POST(req) {
  try {
    const { companyId } = await verifyToken(req);
    const { name, contact_name, phone, email, address } = await req.json();

    await runQuery(
      `INSERT INTO Suppliers (name, contact_name, phone, email, address, company_id)
       VALUES (@name, @contact_name, @phone, @email, @address, @companyId)`,
      [
        { name: "name", type: sql.VarChar, value: name },
        { name: "contact_name", type: sql.VarChar, value: contact_name },
        { name: "phone", type: sql.VarChar, value: phone },
        { name: "email", type: sql.VarChar, value: email },
        { name: "address", type: sql.VarChar, value: address },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Supplier added" }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
