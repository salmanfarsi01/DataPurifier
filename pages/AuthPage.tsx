
import React, { useState } from 'react';
import { Database, Mail, Lock, ArrowRight, UserPlus, LogIn, Sparkles } from 'lucide-react';

interface AuthPageProps {
  onLogin: () => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div className="min-h-screen bg-[#F0F2FF] flex items-center justify-center p-6">
      <div className="max-w-5xl w-full flex bg-white rounded-[3rem] shadow-2xl overflow-hidden min-h-[640px]">
        {/* Left Side: Illustration & Branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-[#4F46E5] p-12 flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-orange-400/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Database size={24} />
              </div>
              <h1 className="text-2xl font-black tracking-tight">DataPure</h1>
            </div>
            
            <h2 className="text-5xl font-extrabold leading-tight mb-6">
              Unlock the truth in your <span className="text-orange-300">dataset</span>
            </h2>
            <p className="text-indigo-100/70 text-lg max-w-sm leading-relaxed">
              Experience the world's most intuitive data cleaning platform powered by next-gen Gemini AI.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 relative z-10">
            <div className="flex items-center gap-3 mb-3 text-orange-300">
               <Sparkles size={18} />
               <span className="text-xs font-black uppercase tracking-widest">New Update</span>
            </div>
            <p className="text-sm font-medium">Gemini 3 Pro reasoning is now integrated for every dataset analysis.</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full lg:w-1/2 p-12 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full">
            <h3 className="text-3xl font-black text-slate-800 mb-2">
              {isSignUp ? 'Create account' : 'Welcome back'}
            </h3>
            <p className="text-slate-400 font-medium mb-10">
              {isSignUp ? 'Join 10,000+ data scientists today.' : 'Enter your credentials to continue.'}
            </p>

            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
              {isSignUp && (
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Full Name</label>
                  <div className="relative">
                    <UserPlus size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input type="text" placeholder="John Doe" className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-indigo-100 transition-all outline-none" required />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-wider ml-1">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input type="email" placeholder="name@company.com" className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-indigo-100 transition-all outline-none" required />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                   <label className="text-xs font-black text-slate-400 uppercase tracking-wider">Password</label>
                   {!isSignUp && <a href="#" className="text-[10px] font-bold text-indigo-500 uppercase">Forgot?</a>}
                </div>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input type="password" placeholder="••••••••" className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-indigo-100 transition-all outline-none" required />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-[#4F46E5] text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-indigo-100 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                {isSignUp ? <UserPlus size={20} /> : <LogIn size={20} />}
                {isSignUp ? 'Sign up' : 'Sign in'}
              </button>
            </form>

            <div className="mt-10 pt-10 border-t border-slate-100 text-center">
               <p className="text-sm text-slate-400 font-medium">
                 {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                 <button 
                   onClick={() => setIsSignUp(!isSignUp)}
                   className="text-indigo-600 font-bold hover:underline"
                 >
                   {isSignUp ? 'Log in' : 'Create one'}
                 </button>
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
