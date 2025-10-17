import { runQuery } from "@/app/lib/db";

export async function GET() {
  try {
    const users = await runQuery("SELECT * FROM Users");
    return new Response(JSON.stringify(users), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const data = await req.json();

    await runQuery(
      "INSERT INTO Users (name, email, password_hash, role_id) VALUES (@name, @email, @password_hash, @role_id)",
      [
        { name: "name", type: sql.VarChar, value: data.name },
        { name: "email", type: sql.VarChar, value: data.email },
        { name: "password_hash", type: sql.VarChar, value: data.password_hash },
        { name: "role_id", type: sql.Int, value: data.role_id },
      ]
    );

    return new Response(JSON.stringify({ message: "✅ User created" }), { status: 201 });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}