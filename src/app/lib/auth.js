import jwt from "jsonwebtoken";
import { runQuery } from "@/app/lib/db";
import sql from "mssql";

export async function verifyToken(req) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) throw new Error("No token provided");

  const token = authHeader.split(" ")[1];
  if (!token) throw new Error("Invalid token");

  // Decode without verifying to get userId
  const decoded = jwt.decode(token);
  if (!decoded?.userId) throw new Error("Invalid token payload");

  // Get the user's secret
  const users = await runQuery(
    "SELECT jwt_secret FROM Users WHERE user_id = @id",
    [{ name: "id", type: sql.Int, value: decoded.userId }]
  );

  if (users.length === 0) throw new Error("User not found");

  const secret = users[0].jwt_secret;

  // Verify with dynamic secret
  const verified = jwt.verify(token, secret);

  return verified; // { userId, roleId, companyId }
}

