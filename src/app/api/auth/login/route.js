import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";

export async function POST(req) {
    try {
        const { email, password } = await req.json();

        // 1. Get user by email
        const users = await runQuery(
            `SELECT user_id, name, email, password_hash, role_id, company_id 
       FROM Users WHERE email = @email`,
            [{ name: "email", type: sql.VarChar, value: email }]
        );

        if (users.length === 0) {
            return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });
        }

        const user = users[0];

        // 2. Compare password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return new Response(JSON.stringify({ error: "Invalid credentials" }), { status: 401 });
        }

        // 3. Generate a dynamic secret (per user/session)
        const dynamicSecret = crypto.randomBytes(32).toString("hex");

        // 4. Save the secret in DB for this user (to verify later)
        await runQuery(
            `UPDATE Users SET jwt_secret = @secret WHERE user_id = @id`,
            [
                { name: "secret", type: sql.VarChar, value: dynamicSecret },
                { name: "id", type: sql.Int, value: user.user_id },
            ]
        );

        // 5. Create token with companyId inside payload
        const token = jwt.sign(
            {
                userId: user.user_id,
                roleId: user.role_id,
                companyId: user.company_id,  // ✅ included here
            },
            dynamicSecret,
            { expiresIn: "10h" } // token valid for 10 hours
        );

        return new Response(
            JSON.stringify({
                message: "Login successful",
                token,
                user: {
                    id: user.user_id,
                    name: user.name,
                    email: user.email,
                    roleId: user.role_id,
                    companyId: user.company_id,
                },
            }),
            { status: 200 }
        );
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
