
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import session from "express-session";
import path from "path";
import fs from "fs";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

// الخادم يعمل خلف بروكسي Render
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// إعداد جلسات المدير
app.use(
  session({
    secret: process.env.SESSION_SECRET || "jazeera-finance-secret-2024",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

// تحديد مسار ملفات الواجهة تلقائياً
const frontendCandidates = [
  path.resolve(
    process.cwd(),
    "artifacts/jazeera-finance/dist/public",
  ),
  path.resolve(
    __dirname,
    "../../jazeera-finance/dist/public",
  ),
];

const frontendPath = frontendCandidates.find((candidate) =>
  fs.existsSync(path.join(candidate, "index.html")),
);

if (!frontendPath) {
  throw new Error(
    `Frontend index.html not found. Checked: ${frontendCandidates.join(", ")}`,
  );
}

logger.info({ frontendPath }, "Frontend directory found");

// تقديم ملفات الواجهة
app.use(express.static(frontendPath));

// مسارات API
app.use("/api", router);

// دعم التنقل داخل تطبيق الواجهة SPA
app.get("/{*path}", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

export default app;
