import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: 'jwt',
    maxAge: parseInt(process.env.SESSION_MAX_AGE ?? '604800'),
  },
  pages: {
    signIn: '/admin/login',
    error: '/admin/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required')
        }

        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) {
          throw new Error('Invalid credentials format')
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
            passwordHash: true,
          },
        })

        // Same message for "unknown email" and "wrong password" so attackers cannot discover which
        // emails have accounts. A dummy hash keeps response time similar when the user does not exist.
        const DUMMY_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.2m0k7m1l0m1b6mZpQ0c5Xq9qk5hS'
        const isValidPassword = await bcrypt.compare(
          parsed.data.password,
          user?.passwordHash ?? DUMMY_HASH
        )

        if (!user || !isValidPassword) {
          throw new Error('Invalid email or password')
        }

        if (!user.isActive) {
          throw new Error('This account has been disabled')
        }

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() },
        })

        // Create audit log
        await prisma.auditLog.create({
          data: {
            userId: user.id,
            action: 'USER_LOGIN',
            entityType: 'USER',
            entityId: user.id,
            ipAddress: (req?.headers?.['x-forwarded-for'] as string) ?? null,
            userAgent: (req?.headers?.['user-agent'] as string) ?? null,
          },
        })

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        ;(session.user as any).role = token.role
        ;(session.user as any).id = token.id
      }
      return session
    },
  },
  events: {
    async signOut({ token }) {
      if (token?.id) {
        await prisma.auditLog.create({
          data: {
            userId: token.id as string,
            action: 'USER_LOGOUT',
            entityType: 'USER',
            entityId: token.id as string,
          },
        }).catch(() => {}) // non-blocking
      }
    },
  },
}
