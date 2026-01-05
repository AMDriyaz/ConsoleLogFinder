'use client';

import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (session) {
            router.push('/');
        }
    }, [session, router]);

    const handleSignIn = async () => {
        try {
            const result = await signIn('google', { callbackUrl: '/', redirect: false });
            if (result?.error) {
                setError('Google OAuth is not configured. Please follow the setup instructions below.');
            }
        } catch (err) {
            setError('Google OAuth is not configured. Please follow the setup instructions below.');
        }
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50">
                <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
            </div>
        );
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-8 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50">
            <div className="glass-card p-10 rounded-2xl max-w-md w-full space-y-8">
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-700 to-orange-600">
                        Console Error Monitor
                    </h1>
                    <p className="text-stone-600">
                        Sign in to start monitoring your websites for console errors
                    </p>
                </div>

                {error && (
                    <div className="bg-orange-100 border-2 border-orange-300 rounded-xl p-4 space-y-3">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-orange-700 flex-shrink-0 mt-0.5" />
                            <div className="space-y-2 text-sm">
                                <p className="font-semibold text-orange-900">Google OAuth Not Configured</p>
                                <p className="text-orange-800">To enable login, you need to:</p>
                                <ol className="list-decimal list-inside space-y-1 text-orange-800">
                                    <li>Go to <a href="https://console.cloud.google.com/" target="_blank" className="underline font-medium">Google Cloud Console</a></li>
                                    <li>Create OAuth 2.0 credentials</li>
                                    <li>Add redirect URI: <code className="bg-orange-200 px-1 rounded">http://localhost:3000/api/auth/callback/google</code></li>
                                    <li>Update .env with your Client ID and Secret</li>
                                    <li>Restart the dev server</li>
                                </ol>
                                <p className="text-orange-800 pt-2">
                                    See <code className="bg-orange-200 px-1 rounded font-medium">SETUP_GUIDE.md</code> for detailed instructions.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    <button
                        onClick={handleSignIn}
                        className="w-full flex items-center justify-center gap-3 bg-white border-2 border-amber-200 hover:border-amber-400 text-stone-900 px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg disabled:opacity-50"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                fill="#4285F4"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                                fill="#34A853"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                                fill="#FBBC05"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                                fill="#EA4335"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                        </svg>
                        Sign in with Google
                    </button>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-amber-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-orange-50 text-stone-500">Or continue with credentials</span>
                        </div>
                    </div>

                    <form onSubmit={async (e) => {
                        e.preventDefault();
                        const target = e.target as typeof e.target & {
                            username: { value: string };
                            password: { value: string };
                        };
                        const result = await signIn('credentials', {
                            username: target.username.value,
                            password: target.password.value,
                            callbackUrl: '/',
                            redirect: false
                        });
                        if (result?.error) {
                            setError('Invalid credentials');
                        } else {
                            router.push('/');
                        }
                    }} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700">Username</label>
                            <input type="text" name="username" required className="mt-1 block w-full rounded-md border-amber-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm p-2 border" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700">Password</label>
                            <input type="password" name="password" required className="mt-1 block w-full rounded-md border-amber-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm p-2 border" />
                        </div>
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-xl font-medium transition-all hover:shadow-lg"
                        >
                            Sign in
                        </button>
                    </form>

                    <div className="text-center space-y-2">
                        <p className="text-sm text-stone-600">
                            Don't have an account?{' '}
                            <button
                                onClick={() => router.push('/signup')}
                                className="text-amber-700 hover:text-amber-800 font-medium underline"
                            >
                                Sign up
                            </button>
                        </p>
                    </div>
                </div>

                <div className="text-center text-sm text-stone-500">
                    <p>By signing in, you agree to our Terms of Service and Privacy Policy</p>
                </div>
            </div>
        </main>
    );
}
