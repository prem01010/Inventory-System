import { runQuery } from "@/app/lib/db";
import sql from "mssql";

// GET /api/roles/:id → single role
export async function GET(req, { params }) {
    const { role_id } = params;
    try {
        const role = await runQuery("SELECT * FROM Roles WHERE role_id=@id", [
            { name: "id", type: sql.Int, value: role_id },
        ]);
        if (role.length === 0) {
            return new Response(JSON.stringify({ error: "Role not found" }), { status: 404 });
        }
        return new Response(JSON.stringify(role[0]), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}

// PUT /api/roles/:id → update role
export async function PUT(req, { params }) {
    const { role_id } = params;
    const { role_name } = await req.json();
    try {
        await runQuery("UPDATE Roles SET role_name=@role_name WHERE role_id=@id", [
            { name: "role_name", type: sql.VarChar, value: role_name },
            { name: "id", type: sql.Int, value: role_id },
        ]);
        return new Response(JSON.stringify({ message: "Role updated" }), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}

// DELETE /api/roles/:id → delete role
export async function DELETE(req, { params }) {
    const { role_id } = params;
    try {
        await runQuery("DELETE FROM Roles WHERE role_id=@id", [
            { name: "id", type: sql.Int, value: role_id },
        ]);
        return new Response(JSON.stringify({ message: "Role deleted" }), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}
