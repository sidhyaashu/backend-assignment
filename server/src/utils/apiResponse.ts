import { Response } from 'express';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
    error?: any;
}

export const sendResponse = <T>(res: Response, statusCode: number, message: string, data?: T, error: any = null): void => {
    const response: ApiResponse<T> = {
        success: statusCode >= 200 && statusCode < 300,
        message,
        data,
        error,
    };
    res.status(statusCode).json(response);
};
