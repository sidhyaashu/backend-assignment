import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
    user: mongoose.Schema.Types.ObjectId;
    name: string;
    description: string;
    price: number;
    category: string;
    stock: number;
}

const productSchema: Schema = new Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
            index: true,
        },
        name: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
            default: 0,
        },
        category: {
            type: String,
            required: true,
        },
        stock: {
            type: Number,
            required: true,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Product = mongoose.model<IProduct>('Product', productSchema);

export default Product;
