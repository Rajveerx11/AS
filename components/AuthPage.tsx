import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, Mail, Lock, ArrowRight, Sparkles, Shield, TrendingUp } from 'lucide-react';

const AuthPage: React.FC = () => {
    const { signIn, signUp } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        const result = isLogin
            ? await signIn(email, password)
            : await signUp(email, password);

        if (result.error) {
            setError(result.error);
        } else if (!isLogin) {
            setSuccess('Account created! Check your email to confirm.');
            setIsLogin(true);
            setPassword('');
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#030712]">
            {/* Left Side - Branding & Features (Desktop Only - 40%) */}
            <div
                className="hidden lg:flex lg:w-[40%] flex-col justify-between p-16 relative overflow-hidden"
                style={{
                    background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)'
                }}
            >
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden">
                    <div
                        className="absolute w-96 h-96 rounded-full opacity-20 blur-3xl animate-pulse"
                        style={{
                            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                            top: '-10%',
                            right: '-10%',
                            animationDuration: '8s'
                        }}
                    />
                    <div
                        className="absolute w-80 h-80 rounded-full opacity-15 blur-3xl animate-pulse"
                        style={{
                            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
                            bottom: '10%',
                            left: '-5%',
                            animationDirection: 'reverse',
                            animationDuration: '10s'
                        }}
                    />
                    <div
                        className="absolute w-64 h-64 rounded-full opacity-10 blur-2xl"
                        style={{
                            background: '#8b5cf6',
                            top: '40%',
                            left: '30%',
                            animation: 'pulse 6s ease-in-out infinite'
                        }}
                    />
                </div>

                {/* Content */}
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-2">
                        <div
                            className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/40"
                        >
                            <Sparkles size={32} color="#fff" />
                        </div>
                        <span className="text-3xl font-bold text-white">AttendanceAI</span>
                    </div>
                </div>

                <div className="relative z-10 w-full">
                    <h1 className="text-6xl font-bold leading-tight mb-8 text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400">
                        Never miss the 75% mark again
                    </h1>
                    <p className="text-xl text-slate-400 mb-16 leading-relaxed">
                        Smart attendance tracking that tells you exactly how many classes you can skip — and when you can't afford to.
                    </p>

                    {/* Feature Cards */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-6 p-6 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 transition-transform hover:scale-[1.02]">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-green-500/20">
                                <TrendingUp size={28} color="#22c55e" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Real-time Tracking</h3>
                                <p className="text-base text-slate-400">Instantly see your attendance percentage</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6 p-6 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 transition-transform hover:scale-[1.02]">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-blue-500/20">
                                <Shield size={28} color="#3b82f6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Smart Predictions</h3>
                                <p className="text-base text-slate-400">Know exactly how many classes you can miss</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-base text-slate-500">
                    © 2026 AttendanceAI. Built for students who value their time.
                </div>
            </div>

            {/* Right Side - Auth Form (Desktop 60%) */}
            <div className="w-full lg:w-[60%] flex items-center justify-center p-6 lg:p-0 bg-[#030712]">
                <div className="w-full lg:px-32 xl:px-48">
                    {/* Mobile Logo (Visible only on mobile) */}
                    <div className="lg:hidden text-center mb-10">
                        <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/40">
                            <Sparkles size={40} color="#fff" />
                        </div>
                        <h1 className="text-3xl font-bold text-white">AttendanceAI</h1>
                        <p className="text-base text-slate-500 mt-2">Never fall below 75% again</p>
                    </div>

                    {/* Form Card */}
                    <div className="p-8 md:p-12 lg:p-16 rounded-[2.5rem] bg-slate-900/50 backdrop-blur-xl border border-white/10 shadow-2xl lg:shadow-none lg:bg-transparent lg:border-none lg:backdrop-filter-none">
                        <div className="mb-10 text-center lg:text-left">
                            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
                                {isLogin ? 'Welcome back' : 'Get started'}
                            </h2>
                            <p className="text-slate-400 text-xl">
                                {isLogin ? 'Sign in to continue tracking' : 'Create your free account'}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">
                                    Email address
                                </label>
                                <div className="relative group">
                                    <Mail
                                        size={24}
                                        className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors"
                                    />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="you@university.edu"
                                        className="w-full pl-16 pr-6 h-16 rounded-2xl text-white placeholder-slate-500 transition-all bg-slate-800/50 border border-white/10 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-lg"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">
                                    Password
                                </label>
                                <div className="relative group">
                                    <Lock
                                        size={24}
                                        className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors"
                                    />
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={8}
                                        placeholder="••••••••"
                                        className="w-full pl-16 pr-6 h-16 rounded-2xl text-white placeholder-slate-500 transition-all bg-slate-800/50 border border-white/10 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none text-lg"
                                    />
                                </div>
                                {!isLogin && (
                                    <p className="text-sm text-slate-500 mt-3 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-600"></div>
                                        Must be at least 8 characters
                                    </p>
                                )}
                            </div>

                            {error && (
                                <div className="p-5 rounded-2xl text-base flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="p-5 rounded-2xl text-base flex items-center gap-3 bg-green-500/10 border border-green-500/20 text-green-400">
                                    <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                                    {success}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-16 rounded-2xl font-bold text-white flex items-center justify-center gap-3 transition-all bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed text-xl tracking-wide"
                            >
                                {loading ? (
                                    <Loader2 size={26} className="animate-spin" />
                                ) : (
                                    <>
                                        {isLogin ? 'Sign in' : 'Create account'}
                                        <ArrowRight size={26} />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-12 text-center space-y-4">
                            <p className="text-base text-slate-500">
                                {isLogin ? "Don't have an account?" : 'Already have an account?'}
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsLogin(!isLogin);
                                    setError('');
                                    setSuccess('');
                                }}
                                className="text-lg font-bold text-blue-400 hover:text-blue-300 hover:underline transition-all bg-transparent border-none p-0 focus:outline-none"
                                style={{ backgroundColor: 'transparent !important', boxShadow: 'none !important', WebkitAppearance: 'none' }}
                            >
                                {isLogin ? 'Create a free account' : 'Sign in instead'}
                            </button>
                        </div>
                    </div>

                    {/* Trust Indicators */}
                    <div className="mt-12 flex items-center justify-center gap-8 text-sm text-slate-600 font-medium">
                        <div className="flex items-center gap-2">
                            <Shield size={16} />
                            <span>Secure Encryption</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Sparkles size={16} />
                            <span>Free Forever</span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Styles removed from here and reliance on index.css or tailwind */}
        </div>
    );
};

export default AuthPage;
