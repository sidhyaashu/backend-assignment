'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import axios from 'axios';
import { Button } from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Trash2, Plus, Package } from 'lucide-react';

interface Product {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    stock: number;
}

const DashboardPage = () => {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        } else if (user) {
            fetchProducts();
        }
    }, [user, authLoading, router]);

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
            };
            await api.post('/products', payload);
            setFormData({ name: '', description: '', price: '', category: '', stock: '' });
            setShowForm(false);
            fetchProducts();
        } catch (error) {
            let message = 'Failed to create product';
            if (axios.isAxiosError(error) && error.response?.data?.message) {
                message = error.response.data.message;
            }
            alert(message);
        }
    };

    const deleteProduct = async (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await api.delete(`/products/${id}`);
                setProducts(products.filter((p) => p._id !== id));
            } catch (error) {
                let message = 'Failed to delete product';
                if (axios.isAxiosError(error) && error.response?.data?.message) {
                    message = error.response.data.message;
                }
                alert(message);
            }
        }
    };

    if (authLoading || (!user && loading)) {
        return <div className="flex justify-center items-center h-96">Loading...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-500">Manage your products inventory</p>
                </div>
                {user?.role === 'admin' && (
                    <Button onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel' : <><Plus className="w-4 h-4 mr-2" /> Add Product</>}
                    </Button>
                )}
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100">
                    <h2 className="text-lg font-semibold mb-4 text-gray-800">New Product</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input name="name" label="Name" value={formData.name} onChange={handleInputChange} required />
                        <Input name="category" label="Category" value={formData.category} onChange={handleInputChange} required />
                        <Input name="price" label="Price" type="number" step="0.01" value={formData.price} onChange={handleInputChange} required />
                        <Input name="stock" label="Stock" type="number" value={formData.stock} onChange={handleInputChange} required />
                        <div className="md:col-span-2">
                            <Input name="description" label="Description" value={formData.description} onChange={handleInputChange} required />
                        </div>
                        <div className="md:col-span-2 flex justify-end">
                            <Button type="submit">Create Product</Button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                {products.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <Package className="mx-auto h-12 w-12 opacity-20" />
                        <p className="mt-2 text-lg">No products found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                    {user?.role === 'admin' && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.map((product) => (
                                    <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${product.price}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.stock}</td>
                                        {user?.role === 'admin' && (
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => deleteProduct(product._id)}
                                                    className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-50"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
