import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

// GET single report
export async function GET(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { report_id } = params;

    const reports = await runQuery(
      `SELECT * FROM Reports WHERE report_id = @report_id AND company_id = @companyId`,
      [
        { name: "report_id", type: sql.Int, value: report_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    if (reports.length === 0) {
      return new Response(JSON.stringify({ error: "Report not found" }), { status: 404 });
    }

    return new Response(JSON.stringify(reports[0]), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// PUT update report
export async function PUT(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { report_id } = params;
    const { title, content } = await req.json();

    await runQuery(
      `UPDATE Reports 
       SET title = @title, content = @content
       WHERE report_id = @report_id AND company_id = @companyId`,
      [
        { name: "title", type: sql.VarChar, value: title },
        { name: "content", type: sql.VarChar, value: content },
        { name: "report_id", type: sql.Int, value: report_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Report updated" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// DELETE report
export async function DELETE(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { report_id } = params;

    await runQuery(
      `DELETE FROM Reports WHERE report_id = @report_id AND company_id = @companyId`,
      [
        { name: "report_id", type: sql.Int, value: report_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    return new Response(JSON.stringify({ message: "Report deleted" }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
