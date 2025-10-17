import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

// 🔹 GET a single user (scoped by company)
export async function GET(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { user_id } = params;

    const users = await runQuery(
      `SELECT u.user_id, u.name, u.email, u.role_id, r.role_name, u.created_at
       FROM Users u
       JOIN Roles r ON u.role_id = r.role_id
       WHERE u.user_id = @user_id AND u.company_id = @companyId`,
      [
        { name: "user_id", type: sql.Int, value: user_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    if (users.length === 0) {
      return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(users[0]), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// 🔹 PUT update user (scoped by company)
export async function PUT(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { user_id } = params;
    const { name, email, role_id } = await req.json();

    await runQuery(
      `UPDATE Users 
       SET name = @name, email = @email, role_id = @role_id
       WHERE user_id = @user_id AND company_id = @companyId`,
      [
        { name: "name", type: sql.VarChar, value: name },
        { name: "email", type: sql.VarChar, value: email },
        { name: "role_id", type: sql.Int, value: role_id },
        { name: "user_id", type: sql.Int, value: user_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "User updated" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// 🔹 DELETE user (scoped by company)
export async function DELETE(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { user_id } = params;

    if (!user_id) {
      return new Response(JSON.stringify({ error: "User ID required" }), { status: 400 });
    }

    await runQuery(
      `UPDATE Users 
       SET active = 0 
       WHERE user_id = @userId AND company_id = @companyId`,
      [
        { name: "userId", type: sql.Int, value: user_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "User deleted" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
