import { type NextFunction, type Response, type Request } from 'express';
import type { UserRole } from '../modules/auth/auth.interface';
import AppError from '../utils/appError';
const authorize = (...roles: UserRole[]) => {
    return (req: Request, res:Response, next:NextFunction)=> {
        if(!roles.includes(req.user?.role)) {
            throw new AppError(403,"Forbidden Access")
        }
        next();
    }
}
export default authorize;