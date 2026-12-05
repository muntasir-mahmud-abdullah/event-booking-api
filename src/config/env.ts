import dotenv from 'dotenv';
import path from 'node:path';
import jwt from 'jsonwebtoken';
dotenv.config({path: path.resolve(process.cwd(),".env")})
const config = {
    connecting_string : process.env.DATABASE_URL as string,
    port : Number(process.env.PORT),
    jwt_secret : process.env.JWT_SECRET as string,
    jwt_expires_in: process.env.JWT_EXPIRES_IN as string
}
export default config;
