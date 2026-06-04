import morgan from "morgan";
import logger from "./logger";

// Custom stream for Morgan to use Winston
interface MorganStream {
  write: (message: string) => void;
}

const stream: MorganStream = {
  write: (message: string) => logger.http(message.trim()),
};

// Morgan middleware with a custom format
const morganMiddleware = morgan(
  ":method :url :status :res[content-length] - :response-time ms",
  { stream }
);

export default morganMiddleware;
