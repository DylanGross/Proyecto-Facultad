import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Request, Response } from "express";
import cookieParser from 'cookie-parser';

import adminRouter from "./routes/adminRoute";
import authRouter from "./routes/authRoute";
import sellerRouter from "./routes/sellerRoute";
import suggestionRouter from "./routes/suggestionRoute";
import clientRouter from "./routes/clientRoute";
import visitRouter from "./routes/visitRoute";
import demoRouter from "./demo/demoRouter";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const databaseUrl = process.env.DATABASE_URL?.trim() || '';
const hasConfiguredDatabase = databaseUrl.length > 0 && !/(USER:PASSWORD|DB_NAME|CAMBIAR|PLACEHOLDER)/i.test(databaseUrl);
// [DEMO TEMPORAL] Sin URL real o con DEMO_MODE=true se evita montar rutas que consultan Prisma.
const DEMO_MODE = process.env.DEMO_MODE === 'true' || !hasConfiguredDatabase;
if (DEMO_MODE) process.env.DEMO_MODE = 'true';

// CORS configuration to accept multiple origins
const allowedOrigins = [
  'http://localhost:3000',
  process.env.FRONTEND_URL || 'http://localhost:3000'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests without origin (like Postman, mobile apps)
    if (!origin) return callback(null, true);
    
    // Allow the exact configured origin
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // Allow any vercel.app subdomain
    if (origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
// Use cookieParser with secret for signed cookies (optional but more secure)
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(express.json());

if (DEMO_MODE) {
  app.use("/", demoRouter);
} else {
  app.use("/admin", adminRouter);
  app.use("/", authRouter);
  app.use("/sellers", sellerRouter);
  app.use("/suggestions", suggestionRouter);
  app.use("/clients", clientRouter);
  app.use("/visits", visitRouter);
  app.get("/", (req: Request, res: Response) => {
    res.send("API running!");
  });
}

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT} (${DEMO_MODE ? 'DEMO' : 'database'})`);
});
