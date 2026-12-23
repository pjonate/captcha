import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "BUYER" | "ADMIN";
    } & DefaultSession["user"];
  }

  interface User {
    role: "BUYER" | "ADMIN";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "BUYER" | "ADMIN";
  }
}
