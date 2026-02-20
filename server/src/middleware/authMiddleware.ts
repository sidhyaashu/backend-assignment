import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import User, { IUser } from '../models/User';
import logger from '../config/logger';

interface DecodedToken {
    id: string;
}

// Extend Request interface to include user
declare global {
    namespace Express {
        interface Request {
            user?: IUser;
        }
    }
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
    let token: string | undefined;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];

            if (!process.env.JWT_SECRET) {
                throw new Error('JWT_SECRET is not defined in environment variables');
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET) as DecodedToken;

            const user = await User.findById(decoded.id).select('-password');

            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'Not authorized, user not found',
                    data: null,
                    error: null,
                });
                return;
            }

            req.user = user as IUser;
            next();
        } catch (error: any) {
            logger.error(`Auth Middleware Error: ${error.message}`);
            res.status(401).json({
                success: false,
                message: error.name === 'TokenExpiredError'
                    ? 'Token expired, please login again'
                    : 'Not authorized, token failed',
                data: null,
                error: null,
            });
        }
        return;
    }

    if (!token) {
        res.status(401).json({
            success: false,
            message: 'Not authorized, no token provided',
            data: null,
            error: null,
        });
    }
};

export const admin = (req: Request, res: Response, next: NextFunction) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({
            success: false,
            message: 'Not authorized as an admin',
            data: null,
            error: null,
        });
    }
};
