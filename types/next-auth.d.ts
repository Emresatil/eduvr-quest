import type { DefaultSession } from "next-auth";
import type { EducationBand, Role } from "@prisma/client";

declare module "next-auth" {
  interface User {
    role: Role;
    vrCode: string;
    educationLevel: EducationBand;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      vrCode: string;
      educationLevel: EducationBand;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    vrCode: string;
    educationLevel: EducationBand;
  }
}
