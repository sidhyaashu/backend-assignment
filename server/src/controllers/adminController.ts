import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import { sendResponse } from '../utils/apiResponse';

// @desc    Get all users
// @route   GET /api/v1/admin/users
// @access  Private/Admin
export const getAllUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const users = await User.find({}).select('-password');
        sendResponse(res, 200, 'Users retrieved successfully', users);
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a user by ID
// @route   DELETE /api/v1/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        // Prevent admin from deleting themselves
        if (req.user && req.user._id?.toString() === req.params.id) {
            res.status(400);
            throw new Error('You cannot delete your own account');
        }

        await User.deleteOne({ _id: user._id });
        sendResponse(res, 200, 'User deleted successfully', null);
    } catch (error) {
        next(error);
    }
};
