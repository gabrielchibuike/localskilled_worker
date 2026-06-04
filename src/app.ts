import express from "express";
import helmet from "helmet";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import routes from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
// Routes
app.use("/api", routes);

// Error Handler
app.use(errorHandler);

export default app;
