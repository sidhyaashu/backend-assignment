import Redis from 'ioredis';
import logger from './logger';

let redisClient: Redis | null = null;

const connectRedis = (): Redis | null => {
    const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

    try {
        const client = new Redis(REDIS_URL, {
            lazyConnect: true,
            maxRetriesPerRequest: 3,
            retryStrategy: (times) => {
                if (times > 3) {
                    logger.warn('Redis connection failed after 3 retries. Caching disabled.');
                    return null; // stop retrying
                }
                return Math.min(times * 200, 2000);
            },
        });

        client.on('connect', () => logger.info('Redis connected'));
        client.on('error', (err) => logger.error(`Redis error: ${err.message}`));

        client.connect().catch((err) => {
            logger.warn(`Redis unavailable: ${err.message}. Caching disabled.`);
        });

        return client;
    } catch (error: any) {
        logger.error(`Redis setup failed: ${error.message}`);
        return null;
    }
};

redisClient = connectRedis();

export default redisClient;
