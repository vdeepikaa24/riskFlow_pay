import mysql from "mysql2/promise";
import { DB_CONFIG } from "../config/config.js";

const pool = mysql.createPool({
  ...DB_CONFIG,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
});

export const query = (sql, params) => pool.execute(sql, params);
export default pool;
