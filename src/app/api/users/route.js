import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import bcrypt from "bcryptjs";
import { verifyToken } from "@/app/lib/auth";

// 🔹 GET all users for the logged-in user's company
// export async function GET(req) {
//   try {
//     const { companyId } = await verifyToken(req);

//     const users = await runQuery(
//       `SELECT u.user_id, u.name, u.email, u.role_id, r.role_name, u.created_at
//        FROM Users u
//        JOIN Roles r ON u.role_id = r.role_id
//        WHERE u.company_id = @companyId`,
//       [{ name: "companyId", type: sql.Int, value: companyId }]
//     );

//     return new Response(JSON.stringify(users), { status: 200 });
//   } catch (err) {
//     return new Response(JSON.stringify({ error: err.message }), { status: 401 });
//   }
// }

// 🔹 GET all active users for the logged-in user's company
export async function GET(req) {
  try {
    const { companyId } = await verifyToken(req);

    const users = await runQuery(
      `SELECT u.user_id, u.name, u.email, u.role_id, r.role_name, u.created_at
       FROM Users u
       JOIN Roles r ON u.role_id = r.role_id
       WHERE u.company_id = @companyId AND u.active = 1`,   // ✅ Only active users
      [{ name: "companyId", type: sql.Int, value: companyId }]
    );

    return new Response(JSON.stringify(users), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}



// 🔹 POST create new user under logged-in user's company
export async function POST(req) {
  try {
    const { companyId } = await verifyToken(req);
    const { name, email, password, role_id } = await req.json();

    // hash password
    const password_hash = await bcrypt.hash(password, 10);

    await runQuery(
      `INSERT INTO Users (name, email, password_hash, role_id, company_id)
       VALUES (@name, @email, @password_hash, @role_id, @companyId)`,
      [
        { name: "name", type: sql.VarChar, value: name },
        { name: "email", type: sql.VarChar, value: email },
        { name: "password_hash", type: sql.VarChar, value: password_hash },
        { name: "role_id", type: sql.Int, value: role_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "User created" }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
