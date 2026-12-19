import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoutes } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/globalErrorHandler";
import authenticate from "./middleware/authenticate";
import authorize from "./middleware/authorize";
import { eventRouter } from "./modules/event/event.route";
import notFoundHandler from "./utils/notFoundHandler";
import { bookingRouter } from "./modules/booking/booking.route";
const app: Application = express();
app.use(express.json());
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running!",
  });
});
// Unmatched routes
app.use(notFoundHandler);
app.use(globalErrorHandler);
export default app;
