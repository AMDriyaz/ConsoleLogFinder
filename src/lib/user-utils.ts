import { prisma } from './db';
import { Session } from 'next-auth';

/**
 * Get or create a user from the session
 * This ensures the user exists in the database before creating related records
 */
export async function getOrCreateUser(session: Session | null) {
    if (!session?.user?.email) {
        return null;
    }

    // Try to find existing user
    let user = await prisma.user.findUnique({
        where: { email: session.user.email },
    });

    // Create user if doesn't exist
    if (!user) {
        user = await prisma.user.create({
            data: {
                email: session.user.email,
                name: session.user.name || session.user.email,
                image: session.user.image || null,
            }
        });
        console.log(`[USER] Created new user: ${user.email} (${user.id})`);
    }

    return user;
}
