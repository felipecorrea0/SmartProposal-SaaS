import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { hashPassword, comparePassword } from "../utils/hash";
import { signToken } from "../utils/jwt";
import { AppError } from "../middleware/error.middleware";

const registerSchema = z.object({
  companyName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
  if (existingUser) {
    throw new AppError("Já existe uma conta cadastrada com este e-mail.", 409);
  }

  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      companyName: data.companyName,
      email: data.email,
      phone: data.phone,
      passwordHash,
    },
  });

  const token = signToken({ userId: user.id });
  return res.status(201).json({
    token,
    user: { id: user.id, companyName: user.companyName, email: user.email },
  });
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    throw new AppError("E-mail ou senha inválidos.", 401);
  }

  const passwordMatches = await comparePassword(data.password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError("E-mail ou senha inválidos.", 401);
  }

  const token = signToken({ userId: user.id });
  return res.json({
    token,
    user: { id: user.id, companyName: user.companyName, email: user.email, logoUrl: user.logoUrl },
  });
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId } });
  return res.json({
    id: user.id,
    companyName: user.companyName,
    email: user.email,
    logoUrl: user.logoUrl,
    phone: user.phone,
  });
}
