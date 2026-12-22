import type { NextAuthConfig } from "next-auth";
import type { EducationBand, Role } from "@prisma/client";

/**
 * Edge/Proxy uyumlu hafif Auth.js yapılandırması (veritabanı bağımlılığı içermez).
 */
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 gün
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.vrCode = user.vrCode;
        token.educationLevel = user.educationLevel;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
        session.user.vrCode = token.vrCode as string;
        session.user.educationLevel = token.educationLevel as EducationBand;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
