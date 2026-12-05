import express, { type Application, type Request, type Response } from 'express';
import { authRoutes } from './modules/auth/auth.route';
import globalErrorHandler from './middleware/globalErrorHandler';
import authenticate from './middleware/authenticate';
import authorize from './middleware/authorize';
const app: Application = express();
app.use(express.json());
app.use("/api/v1/auth",authRoutes);
app.get("/",authenticate,authorize("organizer"),(req:Request,res:Response)=> {
      res.status(200).json({
    success: true,
    message: "EventHive API is running!",
  });
});
app.use(globalErrorHandler);
export default app;