import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import generateToken from '../utils/generateToken';
import { sendResponse } from '../utils/apiResponse';
import { z } from 'zod';

const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string(),
});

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
            sendResponse(res, 201, 'User registered successfully', {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id as unknown as string),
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
            sendResponse(res, 200, 'Login successful', {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id as unknown as string),
            });
        } else {
            res.status(401);
            throw new Error('Invalid email or password');
        }
    } catch (error) {
        next(error);
    }
};
