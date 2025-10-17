// import { runQuery } from "@/app/lib/db";
// import sql from "mssql";
// import { verifyToken } from "@/app/lib/auth";

// export async function GET(req) {
//   try {
//     const { companyId } = await verifyToken(req);

//     const items = await runQuery(
//       `SELECT i.item_id, i.name, i.description, i.category, i.quantity, i.price, i.reorder_level,
//               s.name AS supplier_name
//        FROM Items i
//        LEFT JOIN Suppliers s ON i.supplier_id = s.supplier_id
//        WHERE i.company_id = @companyId AND i.active = 1`,
//       [{ name: "companyId", type: sql.Int, value: companyId }]
//     );

//     return new Response(JSON.stringify(items), { status: 200 });
//   } catch (err) {
//     console.error("GET /items error:", err);
//     return new Response(JSON.stringify({ error: err.message }), { status: 401 });
//   }
// }

// export async function POST(req) {
//   try {
//     const { companyId } = await verifyToken(req);
//     const { name, description, category, quantity, price, supplier_id, reorder_level } =
//       await req.json();

//     await runQuery(
//       `INSERT INTO Items (name, description, category, quantity, price, supplier_id, reorder_level, company_id)
//        VALUES (@name, @description, @category, @quantity, @price, @supplier_id, @reorder_level, @companyId)`,
//       [
//         { name: "name", type: sql.VarChar, value: name },
//         { name: "description", type: sql.VarChar, value: description },
//         { name: "category", type: sql.VarChar, value: category },
//         { name: "quantity", type: sql.Int, value: quantity },
//         { name: "price", type: sql.Decimal(10, 2), value: price },
//         { name: "supplier_id", type: sql.Int, value: supplier_id || null },
//         { name: "reorder_level", type: sql.Int, value: reorder_level || 10 },
//         { name: "companyId", type: sql.Int, value: companyId },
//       ]
//     );

//     return new Response(JSON.stringify({ message: "Item added successfully" }), {
//       status: 200,
//     });
//   } catch (err) {
//     console.error("POST /items error:", err);
//     return new Response(JSON.stringify({ error: err.message }), { status: 401 });
//   }
// }


import { runQuery } from "@/app/lib/db";
import sql from "mssql";
import { verifyToken } from "@/app/lib/auth";

// 🧩 GET - Fetch all active items for a company
export async function GET(req) {
  try {
    const { companyId } = await verifyToken(req);

    const items = await runQuery(
      `SELECT i.item_id, i.name, i.description, i.category, i.quantity, i.price, i.reorder_level,
              s.name AS supplier_name
       FROM Items i
       LEFT JOIN Suppliers s ON i.supplier_id = s.supplier_id
       WHERE i.company_id = @companyId AND i.active = 1`,
      [{ name: "companyId", type: sql.Int, value: companyId }]
    );

    return new Response(JSON.stringify(items), { status: 200 });
  } catch (err) {
    console.error("GET /items error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 401 });
  }
}

// 🧩 POST - Add a new item + Create IN transaction
export async function POST(req) {
  const transaction = new sql.Transaction();

  try {
    const { companyId, userId } = await verifyToken(req);
    const { name, description, category, quantity, price, supplier_id, reorder_level } =
      await req.json();

    await transaction.begin();

    // ✅ Step 1: Check if item already exists
    const existing = await runQuery(
      `SELECT item_id, quantity FROM Items WHERE name = @name AND company_id = @companyId`,
      [
        { name: "name", type: sql.VarChar, value: name },
        { name: "companyId", type: sql.Int, value: companyId },
      ],
      transaction
    );

    let itemId;

    if (existing.length > 0) {
      // ✅ Item exists → just update quantity
      itemId = existing[0].item_id;
      const newQty = existing[0].quantity + quantity;

      await runQuery(
        `UPDATE Items
         SET quantity = @newQty, price = @price, description = @description, category = @category
         WHERE item_id = @itemId AND company_id = @companyId`,
        [
          { name: "newQty", type: sql.Int, value: newQty },
          { name: "price", type: sql.Decimal(10, 2), value: price },
          { name: "description", type: sql.VarChar, value: description },
          { name: "category", type: sql.VarChar, value: category },
          { name: "itemId", type: sql.Int, value: itemId },
          { name: "companyId", type: sql.Int, value: companyId },
        ],
        transaction
      );
    } else {
      // ✅ New item → insert into Items table
      const result = await runQuery(
        `INSERT INTO Items (name, description, category, quantity, price, supplier_id, reorder_level, company_id)
         OUTPUT INSERTED.item_id
         VALUES (@name, @description, @category, @quantity, @price, @supplier_id, @reorder_level, @companyId)`,
        [
          { name: "name", type: sql.VarChar, value: name },
          { name: "description", type: sql.VarChar, value: description },
          { name: "category", type: sql.VarChar, value: category },
          { name: "quantity", type: sql.Int, value: quantity },
          { name: "price", type: sql.Decimal(10, 2), value: price },
          { name: "supplier_id", type: sql.Int, value: supplier_id || null },
          { name: "reorder_level", type: sql.Int, value: reorder_level || 10 },
          { name: "companyId", type: sql.Int, value: companyId },
        ],
        transaction
      );

      itemId = result[0].item_id;
    }

    // ✅ Step 2: Log an IN transaction for stock tracking
    await runQuery(
      `INSERT INTO Transactions (item_id, transaction_type, quantity, transaction_date, user_id, company_id)
       VALUES (@itemId, 'IN', @quantity, GETDATE(), @userId, @companyId)`,
      [
        { name: "itemId", type: sql.Int, value: itemId },
        { name: "quantity", type: sql.Int, value: quantity },
        { name: "userId", type: sql.Int, value: userId },
        { name: "companyId", type: sql.Int, value: companyId },
      ],
      transaction
    );

    // ✅ Step 3: Commit everything
    await transaction.commit();

    return new Response(
      JSON.stringify({
        message: existing.length > 0
          ? "Item quantity updated and transaction logged successfully"
          : "New item added and transaction logged successfully",
      }),
      { status: 200 }
    );
  } catch (err) {
    await transaction.rollback();
    console.error("POST /items error:", err);
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
