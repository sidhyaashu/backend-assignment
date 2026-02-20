'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import Input from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import api from '../../../lib/api';
import axios from 'axios';

const RegisterPage = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await api.post('/auth/register', { name, email, password });
            login(res.data.token, res.data);
        } catch (err) {
            let errorMessage = 'Registration failed';

            if (axios.isAxiosError(err) && err.response?.data) {
                const data = err.response.data;

                // Handle Zod errors array if present
                if (data.errors) {
                    errorMessage = Array.isArray(data.errors)
                        ? data.errors.map((e: any) => e.message).join(', ')
                        : JSON.stringify(data.errors);
                } else if (data.message) {
                    errorMessage = data.message;
                }
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
                <div>
                    <div className="flex justify-center mb-4">
                        <Link href="/" className="text-sm text-blue-600 hover:text-blue-500 font-medium">
                            &larr; Back to Home
                        </Link>
                    </div>
                    <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
                        Create your account
                    </h2>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm space-y-4">
                        <Input
                            label="Full Name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="John Doe"
                        />
                        <Input
                            label="Email address"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email address"
                        />
                        <Input
                            label="Password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password (min 6 chars)"
                        />
                    </div>

                    {error && <div className="text-red-500 text-sm text-center break-words">{error}</div>}

                    <div>
                        <Button
                            type="submit"
                            className="w-full"
                            isLoading={loading}
                        >
                            Register
                        </Button>
                    </div>
                </form>
                <div className="text-center text-sm">
                    <span className="text-gray-500">Already have an account? </span>
                    <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
