import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import generateToken, { generateRefreshToken } from '../utils/generateToken';
import { sendResponse } from '../utils/apiResponse';
import { z } from 'zod';
import logger from '../config/logger';

const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string(),
});

interface DecodedRefreshToken {
    id: string;
}

const REFRESH_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
export const registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400);
            throw new Error(JSON.stringify(validation.error.format()));
        }

        const { name, email, password } = validation.data;

        const userExists = await User.findOne({ email });

        if (userExists) {
            res.status(400);
            throw new Error('User already exists');
        }

        const user = await User.create({ name, email, password });

        if (user) {
            const accessToken = generateToken(user._id as unknown as string);
            const refreshToken = generateRefreshToken(user._id as unknown as string);

            res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

            sendResponse(res, 201, 'User registered successfully', {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: accessToken,
            });
        } else {
            res.status(400);
            throw new Error('Invalid user data');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
// @access  Public
export const loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400);
            throw new Error(JSON.stringify(validation.error.format()));
        }

        const { email, password } = validation.data;

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            const accessToken = generateToken(user._id as unknown as string);
            const refreshToken = generateRefreshToken(user._id as unknown as string);

            res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

            sendResponse(res, 200, 'Login successful', {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: accessToken,
            });
        } else {
            res.status(401);
            throw new Error('Invalid email or password');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Refresh access token using HttpOnly refresh token cookie
// @route   POST /api/v1/auth/refresh
// @access  Public (requires refreshToken cookie)
export const refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            res.status(401);
            throw new Error('No refresh token provided');
        }

        if (!process.env.JWT_REFRESH_SECRET) {
            throw new Error('JWT_REFRESH_SECRET is not defined');
        }

        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET) as DecodedRefreshToken;

        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            res.status(401);
            throw new Error('User not found');
        }

        const newAccessToken = generateToken(user._id as unknown as string);
        const newRefreshToken = generateRefreshToken(user._id as unknown as string);

        res.cookie('refreshToken', newRefreshToken, REFRESH_COOKIE_OPTIONS);

        sendResponse(res, 200, 'Token refreshed', { token: newAccessToken });
    } catch (error: any) {
        logger.error(`Refresh Token Error: ${error.message}`);
        res.status(401);
        next(new Error('Invalid or expired refresh token'));
    }
};

// @desc    Logout user — clear refresh token cookie
// @route   POST /api/v1/auth/logout
// @access  Public
export const logoutUser = (_req: Request, res: Response): void => {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
    });
    sendResponse(res, 200, 'Logged out successfully', null);
};
