import { NextResponse } from 'next/server';
import { createUser } from '@/lib/user-store';

export async function POST(req: Request) {
    try {
        const { username, password } = await req.json();

        if (!username || !password) {
            return NextResponse.json(
                { error: 'Username and password are required' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            );
        }

        try {
            const user = await createUser(username, password);
            return NextResponse.json({
                success: true,
                user: { id: user.id, username: user.username }
            });
        } catch (err: any) {
            if (err.message === 'User already exists') {
                return NextResponse.json(
                    { error: 'Username already taken' },
                    { status: 409 }
                );
            }
            throw err;
        }
    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
