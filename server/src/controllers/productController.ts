import { Request, Response, NextFunction } from 'express';
import Product from '../models/Product';
import { sendResponse } from '../utils/apiResponse';
import redisClient from '../config/redis';
import logger from '../config/logger';
import { z } from 'zod';

const productSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    description: z.string().min(1, 'Description is required'),
    price: z.number().positive('Price must be positive'),
    category: z.string().min(1, 'Category is required'),
    stock: z.number().int().nonnegative('Stock cannot be negative'),
});

const PRODUCTS_CACHE_KEY = 'products:all';
const CACHE_TTL = 60 * 5; // 5 minutes in seconds

// Helper to invalidate products cache
const invalidateProductsCache = async () => {
    if (redisClient) {
        try {
            await redisClient.del(PRODUCTS_CACHE_KEY);
            logger.info('Products cache invalidated');
        } catch (err: any) {
            logger.warn(`Cache invalidation failed: ${err.message}`);
        }
    }
};

// @desc    Fetch all products
// @route   GET /api/v1/products
// @access  Public
export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Try cache first
        if (redisClient) {
            const cached = await redisClient.get(PRODUCTS_CACHE_KEY);
            if (cached) {
                logger.info('Products served from Redis cache');
                return sendResponse(res, 200, 'Products retrieved successfully (cached)', JSON.parse(cached));
            }
        }

        const products = await Product.find({});

        // Store in cache
        if (redisClient) {
            await redisClient.setex(PRODUCTS_CACHE_KEY, CACHE_TTL, JSON.stringify(products));
        }

        sendResponse(res, 200, 'Products retrieved successfully', products);
    } catch (error) {
        next(error);
    }
};

// @desc    Fetch single product
// @route   GET /api/v1/products/:id
// @access  Public
export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const cacheKey = `product:${req.params.id}`;

        // Try cache first
        if (redisClient) {
            const cached = await redisClient.get(cacheKey);
            if (cached) {
                logger.info(`Product ${req.params.id} served from Redis cache`);
                return sendResponse(res, 200, 'Product retrieved successfully (cached)', JSON.parse(cached));
            }
        }

        const product = await Product.findById(req.params.id);

        if (product) {
            // Store single product in cache
            if (redisClient) {
                await redisClient.setex(cacheKey, CACHE_TTL, JSON.stringify(product));
            }
            sendResponse(res, 200, 'Product retrieved successfully', product);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a product
// @route   POST /api/v1/products
// @access  Private/Admin
export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validation = productSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400);
            throw new Error(JSON.stringify(validation.error.format()));
        }

        const { name, description, price, category, stock } = validation.data;

        const product = new Product({
            name,
            price,
            user: req.user?._id,
            description,
            category,
            stock,
        });

        const createdProduct = await product.save();

        // Invalidate the products list cache
        await invalidateProductsCache();

        sendResponse(res, 201, 'Product created successfully', createdProduct);
    } catch (error) {
        next(error);
    }
};

// @desc    Update a product
// @route   PUT /api/v1/products/:id
// @access  Private/Admin
export const updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { name, description, price, category, stock } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name || product.name;
            product.description = description || product.description;
            product.price = price || product.price;
            product.category = category || product.category;
            product.stock = stock !== undefined ? stock : product.stock;

            const updatedProduct = await product.save();

            // Invalidate both the list and individual product caches
            await invalidateProductsCache();
            if (redisClient) {
                await redisClient.del(`product:${req.params.id}`);
            }

            sendResponse(res, 200, 'Product updated successfully', updatedProduct);
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a product
// @route   DELETE /api/v1/products/:id
// @access  Private/Admin
export const deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await Product.deleteOne({ _id: product._id });

            // Invalidate both the list and individual product caches
            await invalidateProductsCache();
            if (redisClient) {
                await redisClient.del(`product:${req.params.id}`);
            }

            sendResponse(res, 200, 'Product removed successfully');
        } else {
            res.status(404);
            throw new Error('Product not found');
        }
    } catch (error) {
        next(error);
    }
};
