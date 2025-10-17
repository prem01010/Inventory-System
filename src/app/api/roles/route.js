import { runQuery } from "@/app/lib/db";
import sql from "mssql";

// GET /api/roles → fetch all roles
export async function GET() {
    try {
        const roles = await runQuery("SELECT * FROM Roles");
        return new Response(JSON.stringify(roles), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}

// POST /api/roles → create a new role
export async function POST(req) {
    const { role_name } = await req.json();
    try {
        await runQuery("INSERT INTO Roles (role_name) VALUES (@role_name)", [
            { name: "role_name", type: sql.VarChar, value: role_name },
        ]);
        return new Response(JSON.stringify({ message: "Role added" }), { status: 201 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}
