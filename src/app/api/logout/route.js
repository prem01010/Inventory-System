import { runQuery } from "@/app/lib/db";
import sql from "mssql";

export async function POST(req) {
    try {
        const { userId } = await req.json();

        // Invalidate token by removing jwt_secret
        await runQuery("UPDATE Users SET jwt_secret=NULL WHERE user_id=@id", [
            { name: "id", type: sql.Int, value: userId },
        ]);

        return new Response(JSON.stringify({ message: "Logout successful" }), { status: 200 });
    } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
}
