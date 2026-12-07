import dotenv from 'dotenv';
import type { SignOptions } from 'jsonwebtoken';
import path from 'node:path';
dotenv.config({path: path.resolve(process.cwd(),".env")})
const config = {
    connecting_string : process.env.DATABASE_URL as string,
    port : Number(process.env.PORT) || 3000,
    jwt_secret : process.env.JWT_SECRET as string,
}

export const signOptions: SignOptions = {
  expiresIn: (process.env.JWT_EXPIRES_IN as SignOptions['expiresIn']) || '1d',
};
export default config;
