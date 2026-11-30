
import React, { useState } from 'react';
import { BookOpen, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { AuthProvider } from '../types';

interface Props {
  onLogin: (provider: AuthProvider) => void;
  loading: boolean;
}

const LoginScreen: React.FC<Props> = ({ onLogin, loading }) => {
  const [activeProvider, setActiveProvider] = useState<AuthProvider | null>(null);

  const handleLogin = (provider: AuthProvider) => {
    setActiveProvider(provider);
    onLogin(provider);
  };

  const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );

  const AppleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-.93 3.99-.71 1.71.23 3.16.97 3.99 2.27-3.48 1.95-2.9 6.76.58 8.27-.57 1.25-1.3 2.5-2.06 3.4zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
    </svg>
  );

  const XIcon = () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-slate-950 p-4 relative overflow-y-auto pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-400/10 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-rose-400/10 rounded-full blur-3xl animate-pulse delay-700 pointer-events-none" />

      <div className="w-full max-w-md z-10 my-auto">
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden relative">
          
          {/* Header Image/Area */}
          <div className="h-40 bg-gradient-to-br from-indigo-600 to-purple-700 relative flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1507842217121-9e9f1479fb84?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80')] opacity-20 bg-cover bg-center mix-blend-overlay"></div>
            <div className="relative z-10 text-center transform translate-y-2">
               <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg border border-white/30">
                  <BookOpen className="w-8 h-8 text-white" />
               </div>
            </div>
          </div>

          <div className="px-8 pt-8 pb-10">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">Biblio<span className="text-indigo-600">Quest</span></h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Your journey through the pages begins here.
              </p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => handleLogin('google')}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-white font-bold hover:bg-gray-50 dark:hover:bg-slate-700 hover:border-gray-300 transition-all shadow-sm group relative overflow-hidden"
              >
                 {loading && activeProvider === 'google' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                 ) : (
                    <>
                        <GoogleIcon />
                        <span>Continue with Google</span>
                        <ArrowRight className="w-4 h-4 absolute right-4 opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all text-gray-400" />
                    </>
                 )}
              </button>

              <button 
                onClick={() => handleLogin('apple')}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-black text-white font-bold hover:bg-gray-900 transition-all shadow-lg shadow-gray-200 dark:shadow-none group relative"
              >
                 {loading && activeProvider === 'apple' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                 ) : (
                    <>
                        <AppleIcon />
                        <span>Continue with Apple</span>
                        <ArrowRight className="w-4 h-4 absolute right-4 opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all text-gray-500" />
                    </>
                 )}
              </button>

              <button 
                onClick={() => handleLogin('twitter')}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-[#1DA1F2] text-white font-bold hover:bg-[#1a94df] transition-all shadow-lg shadow-blue-100 dark:shadow-none group relative"
              >
                {loading && activeProvider === 'twitter' ? (
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                 ) : (
                    <>
                        <XIcon />
                        <span>Continue with X</span>
                        <ArrowRight className="w-4 h-4 absolute right-4 opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all text-blue-100" />
                    </>
                 )}
              </button>
            </div>

            <div className="mt-8 text-center">
                <p className="text-xs text-gray-400 dark:text-gray-500 px-4 leading-relaxed">
                    By continuing, you agree to Holte's <span className="underline cursor-pointer hover:text-gray-600 dark:hover:text-gray-300">Terms of Service</span> and <span className="underline cursor-pointer hover:text-gray-600 dark:hover:text-gray-300">Privacy Policy</span>. Your reading data will be synced to your secure cloud account.
                </p>
            </div>
            
            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 py-2 rounded-lg">
                <Sparkles className="w-3 h-3" />
                <span>Secure Cloud Sync Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
