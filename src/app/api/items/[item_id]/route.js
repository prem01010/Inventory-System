import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

export async function GET(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { item_id } = params;

    const items = await runQuery(
      `SELECT i.item_id, i.name, i.description, i.category, i.quantity, i.price, i.reorder_level,
              s.name AS supplier_name
       FROM Items i
       LEFT JOIN Suppliers s ON i.supplier_id = s.supplier_id
       WHERE i.item_id = @item_id AND i.company_id = @companyId`,
      [
        { name: "item_id", type: sql.Int, value: item_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    if (items.length === 0)
      return new Response(JSON.stringify({ error: "Item not found" }), { status: 404 });

    return new Response(JSON.stringify(items[0]), { status: 200 });
  } catch (err) {
    console.error("GET /items/[item_id] error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { item_id } = params;
    const { name, description, category, quantity, price, supplier_id, reorder_level } =
      await req.json();

    const pool = await runQuery(
      `UPDATE Items
       SET name = @name, description = @description, category = @category,
           quantity = @quantity, price = @price, supplier_id = @supplier_id, reorder_level = @reorder_level
       WHERE item_id = @item_id AND company_id = @companyId;
       SELECT @@ROWCOUNT as affected;`,
      [
        { name: "name", type: sql.VarChar, value: name },
        { name: "description", type: sql.VarChar, value: description },
        { name: "category", type: sql.VarChar, value: category },
        { name: "quantity", type: sql.Int, value: quantity },
        { name: "price", type: sql.Decimal(10, 2), value: price },
        { name: "supplier_id", type: sql.Int, value: supplier_id || null },
        { name: "reorder_level", type: sql.Int, value: reorder_level || 10 },
        { name: "item_id", type: sql.Int, value: item_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );

    if (!pool.length || pool[0].affected === 0)
      return new Response(
        JSON.stringify({ error: "Item not found or unauthorized" }),
        { status: 404 }
      );

    return new Response(JSON.stringify({ message: "Item updated successfully" }), {
      status: 200,
    });
  } catch (err) {
    console.error("PUT /items/[item_id] error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// export async function DELETE(req, { params }) {
//   try {
//     const { companyId } = await verifyToken(req);
//     const { item_id } = params;

//     // 🔹 Check if any transaction references this item
//     const txCheck = await runQuery(
//       `SELECT COUNT(*) as count 
//        FROM Transactions 
//        WHERE item_id = @item_id AND company_id = @companyId`,
//       [
//         { name: "item_id", type: sql.Int, value: item_id },
//         { name: "companyId", type: sql.Int, value: companyId },
//       ]
//     );

//     if (txCheck[0].count > 0) {
//       return new Response(
//         JSON.stringify({ error: "Cannot delete item with existing transactions" }),
//         { status: 400 }
//       );
//     }

//     // 🔹 Delete item safely
//     const deleted = await runQuery(
//       `DELETE FROM Items WHERE item_id = @item_id AND company_id = @companyId;
//        SELECT @@ROWCOUNT as affected;`,
//       [
//         { name: "item_id", type: sql.Int, value: item_id },
//         { name: "companyId", type: sql.Int, value: companyId },
//       ]
//     );

//     if (!deleted.length || deleted[0].affected === 0) {
//       return new Response(
//         JSON.stringify({ error: "Item not found or unauthorized" }),
//         { status: 404 }
//       );
//     }

//     return new Response(JSON.stringify({ message: "Item deleted successfully" }), {
//       status: 200,
//     });
//   } catch (err) {
//     console.error("DELETE /items/[item_id] error:", err);
//     return new Response(JSON.stringify({ error: err.message }), { status: 401 });
//   }
// }


export async function DELETE(req, { params }) {
  try {
    const { companyId } = await verifyToken(req);
    const { item_id } = params;

    // 🔹 Soft delete (mark inactive instead of removing)

    await runQuery(
      `UPDATE Items 
           SET active = 0 
           WHERE item_id = @item_id AND company_id = @companyId`,
      [
        { name: "item_id", type: sql.Int, value: item_id },
        { name: "companyId", type: sql.Int, value: companyId },
      ]
    );


    return new Response(JSON.stringify({ message: "item deleted" }), { status: 200 });
  } catch (err) {
    // console.error("DELETE /items/[item_id] error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}
