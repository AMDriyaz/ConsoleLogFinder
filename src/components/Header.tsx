'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useState } from 'react';

export function Header() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <header className="glass-card mb-8 p-4 rounded-xl relative z-50">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <Link href="/" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-700 to-orange-600 shrink-0">
                    Console Error Monitor
                </Link>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-2 text-amber-800 hover:bg-amber-100 rounded-lg"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {isMenuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>

                {/* Desktop & Mobile Navigation */}
                <nav className={`${isMenuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row w-full md:w-auto gap-2 md:gap-4 mt-4 md:mt-0 transition-all`}>
                    <Link
                        href="/"
                        className={`px-4 py-2 rounded-lg transition-all text-center ${pathname === '/'
                            ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                            : 'text-amber-700 hover:bg-amber-100'
                            }`}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        Scan
                    </Link>
                    <Link
                        href="/monitored-sites"
                        className={`px-4 py-2 rounded-lg transition-all text-center ${pathname === '/monitored-sites'
                            ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                            : 'text-amber-700 hover:bg-amber-100'
                            }`}
                        onClick={() => setIsMenuOpen(false)}
                    >
                        Monitored Sites
                    </Link>

                    {session && (
                        <>
                            <Link
                                href="/profile"
                                className={`px-4 py-2 rounded-lg transition-all text-center ${pathname === '/profile'
                                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md'
                                    : 'text-amber-700 hover:bg-amber-100'
                                    }`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Profile
                            </Link>
                            <button
                                onClick={() => signOut({ callbackUrl: '/login' })}
                                className="px-4 py-2 rounded-lg transition-all text-center text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200"
                            >
                                Logout
                            </button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
