import cors from "cors";
import express from "express";
import helmet from "helmet";
import http from "node:http";
import morgan from "morgan";
import { Server } from "socket.io";
import { CLIENT_ORIGIN, PORT } from "./config/config.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  }),
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "transaction-risk-engine" });
});

app.use("/api/payments", paymentRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  socket.emit("socket-ready", { connectedAt: new Date().toISOString() });
});

server.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
