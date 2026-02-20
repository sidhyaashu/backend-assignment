'use client';

import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { ArrowRight, ShieldCheck, Database, Layout } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col justify-center items-center text-center px-4">
      <div className="max-w-3xl space-y-6">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-4">
          <span className="flex h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
          Backend Developer Internship Assignment
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 tracking-tight">
          Scalable <span className="text-blue-600">REST API</span> with Next.js Frontend
        </h1>

        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          A full-stack application featuring modular backend architecture, secure authentication, and a modern responsive UI.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          {user ? (
            <Link href="/dashboard">
              <Button size="lg" className="w-full sm:w-auto">
                Go to Dashboard <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto">Get Started</Button>
              </Link>
              <Link href="https://github.com/sidhyaashu/backend-assignment.com" target="_blank">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">View Code</Button>
              </Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16 pt-16 border-t border-gray-100 text-left">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Secure Auth</h3>
            <p className="text-gray-500 text-sm">JWT-based authentication with role-based access control protecting sensitive endpoints.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">MongoDB & Mongoose</h3>
            <p className="text-gray-500 text-sm">Robust data modeling with Mongoose schemas and strict validation using Zod.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-4">
              <Layout className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Modern UI</h3>
            <p className="text-gray-500 text-sm">Built with Next.js 13+ App Router and styled with Tailwind CSS for a premium feel.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
