import "dotenv/config";
import express from "express";
import cors from "cors";
import routes from "./routes";
import { errorMiddleware } from "./middleware/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", routes);

app.use(errorMiddleware);

const PORT = process.env.PORT ?? 3333;

app.listen(PORT, () => {
  console.log(`OrçaPro API rodando na porta ${PORT}`);
});
