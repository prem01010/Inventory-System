import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

// GET single supplier
export async function GET(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { supplier_id } = params;

    const suppliers = await runQuery(
      `SELECT * FROM Suppliers WHERE supplier_id = @supplier_id AND company_id = @companyId`,
      [
        { name: "supplier_id", type: sql.Int, value: supplier_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    if (suppliers.length === 0) {
      return new Response(JSON.stringify({ error: "Supplier not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(suppliers[0]), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// PUT update supplier
export async function PUT(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { supplier_id } = params;
    const { name, contact_name, phone, email, address } = await req.json();

    await runQuery(
      `UPDATE Suppliers 
       SET name = @name, contact_name = @contact_name, phone = @phone, email = @email, address = @address
       WHERE supplier_id = @supplier_id AND company_id = @companyId`,
      [
        { name: "name", type: sql.VarChar, value: name },
        { name: "contact_name", type: sql.VarChar, value: contact_name },
        { name: "phone", type: sql.VarChar, value: phone },
        { name: "email", type: sql.VarChar, value: email },
        { name: "address", type: sql.VarChar, value: address },
        { name: "supplier_id", type: sql.Int, value: supplier_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Supplier updated" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// DELETE supplier
export async function DELETE(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { supplier_id } = params;

    await runQuery(
      // `DELETE FROM Suppliers WHERE supplier_id = @supplier_id AND company_id = @companyId`,
      `UPDATE Suppliers 
           SET active = 0 
           WHERE supplier_id = @supplier_id AND company_id = @companyId`,
      [
        { name: "supplier_id", type: sql.Int, value: supplier_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Supplier deleted" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
