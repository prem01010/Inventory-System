import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import bcrypt from "bcryptjs";

export async function POST(req) {
    try {
        const { name, email, password, role_id, companyid } = await req.json();

        if (!name || !email || !password) {
            return new Response(
                JSON.stringify({ error: "All fields are required" }),
                { status: 400 }
            );
        }

        // Check if email already exists
        const existing = await runQuery(
            "SELECT * FROM Users WHERE email = @email",
            [{ name: "email", type: sql.VarChar, value: email }]
        );

        if (existing.length > 0) {
            return new Response(
                JSON.stringify({ error: "Email already registered" }),
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Default new signup -> Staff role (2), Company (2) 
        const result = await runQuery(
            `INSERT INTO Users (name, email, password_hash, role_id, company_id, created_at)
             VALUES (@name, @email, @password_hash, @role_id, @company_id, GETDATE())`,
            [
                { name: "name", type: sql.VarChar, value: name },
                { name: "email", type: sql.VarChar, value: email },
                { name: "password_hash", type: sql.VarChar, value: hashedPassword },
                { name: "role_id", type: sql.Int, value: role_id },   // Staff by default
                { name: "company_id", type: sql.Int, value: companyid } // Default company
            ]
        );

        return new Response(
            JSON.stringify({ message: "User registered successfully" }),
            { status: 201 }
        );
    } catch (error) {
        console.error("Error in register API:", error);
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500 }
        );
    }
}
