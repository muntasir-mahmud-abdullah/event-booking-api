import { type NextFunction, type Response, type Request } from 'express';
import type { UserRole } from '../modules/auth/auth.interface';
import { authService } from '../modules/auth/auth.service';
import { authRepository } from '../modules/auth/auth.repository';
import AppError from '../utils/appError';
const authorize = (...roles: UserRole[]) => {
    return async (req: Request, res:Response, next:NextFunction)=> {
        const role:UserRole = await authRepository.findUserByEmail(req.body.email);
        if(!roles.includes(role)) {
            throw new AppError(403,"Forbidden Access")
        }
        next();
    }
}
export default authorize;