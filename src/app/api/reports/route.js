import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

// 🔹 GET reports for logged-in company
export async function GET(req) {
  try {
    const { companyId } = await verifyToken(req);

    const reports = await runQuery(
      `SELECT r.report_id, r.report_type, r.generated_by, u.name AS generated_by_name, r.generated_at
       FROM Reports r
       JOIN Users u ON r.generated_by = u.user_id
       WHERE r.company_id = @companyId`,
      [{ name: "companyId", type: sql.Int, value: companyId }]
    );

    return new Response(JSON.stringify(reports), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// 🔹 POST create new report under logged-in company
export async function POST(req) {
  try {
    const { companyId, userId } = await verifyToken(req);
    const { report_type } = await req.json();

    await runQuery(
      `INSERT INTO Reports (report_type, generated_by, company_id)
       VALUES (@report_type, @generated_by, @companyId)`,
      [
        { name: "report_type", type: sql.VarChar, value: report_type },
        { name: "generated_by", type: sql.Int, value: userId },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Report created" }), { status: 201 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
