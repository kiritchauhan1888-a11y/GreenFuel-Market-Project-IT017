const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Leaf, ShoppingBag, Package, Truck, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [isLoading, setIsLoading] = useState(false);
  const [adminExists, setAdminExists] = useState(false);
  const navigate = useNavigate();

  // Check if admin already exists when component mounts
  useEffect(() => {
    const checkAdminExists = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/check-admin`);
        if (res.ok) {
          const data = await res.json();
          setAdminExists(data.adminExists);
        }
      } catch (err) {
        console.error('Error checking admin:', err);
      }
    };
    checkAdminExists();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!email.trim()) {
      toast.error('Email is required');
      return;
    }
    if (!password) {
      toast.error('Password is required');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();
      
      if (res.ok) {
        toast.success(data.message || 'Signup successful!');
        // Store token and role in localStorage
        if (data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('userRole', role);
          localStorage.setItem('userName', name);
          window.dispatchEvent(new Event('storage'));
          // Redirect to dashboard for admin or other roles
          setTimeout(() => navigate('/dashboard'), 1000);
        } else {
          // If no token, redirect to login
          setTimeout(() => navigate('/login'), 1000);
        }
      } else {
        toast.error(data.message || 'Signup failed');
        console.error('Signup error response:', data);
      }
    } catch (err) {
      console.error('Signup Error:', err);
      toast.error(err.message || 'An error occurred during signup. Please check the console for details.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
        <div className="flex justify-center">
          <Leaf className="h-12 w-12 text-green-600" />
        </div>
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Create your account
        </h2>
        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-green-600 hover:text-green-500">
            Sign in
          </Link>
          {' '}or{' '}
          <Link to="/" className="font-medium text-green-600 hover:text-green-500">
            Go to Homepage
          </Link>
        </p>

        {/* Signup Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-10 py-3 border rounded-lg focus:ring-green-500"
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="email"
                placeholder="Email address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-10 py-3 border rounded-lg focus:ring-green-500"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="password"
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-10 py-3 border rounded-lg focus:ring-green-500"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="password"
                placeholder="Confirm Password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-10 py-3 border rounded-lg focus:ring-green-500"
              />
            </div>
            
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Your Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    role === 'buyer'
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <ShoppingBag className={`h-6 w-6 mx-auto mb-2 ${role === 'buyer' ? 'text-green-600' : 'text-gray-400'}`} />
                  <p className={`text-sm font-medium ${role === 'buyer' ? 'text-green-600' : 'text-gray-600'}`}>Buyer</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('seller')}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    role === 'seller'
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Package className={`h-6 w-6 mx-auto mb-2 ${role === 'seller' ? 'text-green-600' : 'text-gray-400'}`} />
                  <p className={`text-sm font-medium ${role === 'seller' ? 'text-green-600' : 'text-gray-600'}`}>Seller</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('transport')}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    role === 'transport'
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Truck className={`h-6 w-6 mx-auto mb-2 ${role === 'transport' ? 'text-green-600' : 'text-gray-400'}`} />
                  <p className={`text-sm font-medium ${role === 'transport' ? 'text-green-600' : 'text-gray-600'}`}>Transport</p>
                </button>
                {!adminExists && (
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`p-4 border-2 rounded-lg transition-all relative group ${
                      role === 'admin'
                        ? 'border-green-600 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Shield className={`h-6 w-6 mx-auto mb-2 ${role === 'admin' ? 'text-green-600' : 'text-gray-400'}`} />
                    <p className={`text-sm font-medium ${role === 'admin' ? 'text-green-600' : 'text-gray-600'}`}>Admin</p>
                    <div className="invisible group-hover:visible absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs p-2 rounded whitespace-nowrap z-10">
                      Only one admin account allowed
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}