import sql from "mssql";

const config = {
  user: "sa",
  password: "root",
  server: "LAPTOP-31IPH3LR", // or your server name/IP
  database: "InventoryDB",
  options: {
    encrypt: false, // true for Azure
    trustServerCertificate: true,
  },
};

let pool = null;

export const getConnection = async () => {
  if (!pool) {
    try {
      pool = await new sql.ConnectionPool(config).connect();
      console.log("✅ Database connected");
    } catch (error) {
      console.error("❌ Database connection error:", error);
      throw error;
    }
  }
  return pool;
};



export const runQuery = async (query, params = []) => {
  try {
    const pool = await getConnection();
    const request = pool.request();

    // Add parameters if provided
    params.forEach((p) => {
      request.input(p.name, p.type, p.value);
    });

    const result = await request.query(query);
    return result.recordset;
  } catch (error) {
    console.error("❌ Query error:", error);
    throw error;
  }
};