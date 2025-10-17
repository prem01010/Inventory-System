'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
// import loginImg from '../../public/images/login.jpg';
export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [roleId, setRoleId] = useState(1); // default role
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!email || !password || (!isLogin && (!name || !confirmPassword))) {
      setMessage('All fields are required');
      setLoading(false);
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setMessage("Passwords don't match");
      setLoading(false);
      return;
    }

    try {
      const body = isLogin
        ? { email, password } // login only
        : { name, email, password, role_id: roleId, companyid: 2 }; // registration

      const res = await fetch(
        isLogin ? '/api/auth/login' : '/api/register', // ✅ register goes to public endpoint
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      );

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      // Save JWT for login only
      if (isLogin && data.token) localStorage.setItem('token', data.token);
      localStorage.setItem('userdetails', JSON.stringify(data.user));
      setMessage(data.message || (isLogin ? 'Logged in!' : 'Registered!'));

      // Clear form
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setName('');

      // Redirect after login
      if (isLogin) {
        router.push('/dashboard');
      }
      else setIsLogin(true); // switch to login after registration
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex justify-center items-center min-h-screen bg-gray-100 bg-cover bg-center relative"
      style={{
        backgroundImage: "linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('/login.jpg')",
      }}
    >

      {/* Overlay for contrast */}
      <div className="absolute inset-0 bg-opacity-50"></div>

      <div className="relative z-10 bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">{isLogin ? 'Login' : 'Register'}</h2>

        {message && <p className="mb-4 text-center text-red-500">{message}</p>}
        {/* <img
          src="/login.jpg"
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        /> */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            required
          />

          {!isLogin && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />
          )}

          <button
            type="submit"
            className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition"
            disabled={loading}
          >
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-center text-black-200">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <span
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-500 cursor-pointer hover:underline"
          >
            {isLogin ? 'Register' : 'Login'}
          </span>
        </p>
      </div>
    </div>

  );
}
