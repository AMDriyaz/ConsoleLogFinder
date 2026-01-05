import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

export interface User {
    id: string;
    username: string;
    passwordHash: string;
    name?: string;
    email?: string;
}

function ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(USERS_FILE)) {
        fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
    }
}

export function getAllUsers(): User[] {
    ensureDataDir();
    try {
        const data = fs.readFileSync(USERS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

export function findUserByUsername(username: string): User | undefined {
    const users = getAllUsers();
    return users.find(u => u.username === username);
}

import { prisma } from '@/lib/db';

export async function createUser(username: string, password: string): Promise<User> {
    const users = getAllUsers();

    if (users.find(u => u.username === username)) {
        throw new Error('User already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = Math.random().toString(36).substring(2, 15);

    const newUser: User = {
        id,
        username,
        passwordHash,
        name: username,
    };

    users.push(newUser);
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

    // Sync with Prisma to satisfy Foreign Key constraints
    try {
        await prisma.user.create({
            data: {
                id,
                name: username,
                email: `${username}@local.dev`, // Dummy email
            }
        });
    } catch (error) {
        console.error('Failed to sync user to Prisma:', error);
        // We don't throw here to allow the JSON auth to succeed even if DB sync fails,
        // though scanning might fail later if FK is strictly enforced.
    }

    return newUser;
}

export async function verifyUser(username: string, password: string): Promise<User | null> {
    const user = findUserByUsername(username);
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) return null;

    return user;
}
