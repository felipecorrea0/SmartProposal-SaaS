import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("123456", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@orcapro.com" },
    update: {},
    create: {
      companyName: "Agência Demo",
      email: "demo@orcapro.com",
      phone: "+55 69 90000-0000",
      passwordHash,
      logoUrl: null,
    },
  });

  const client = await prisma.client.create({
    data: {
      name: "Construtora Vale Verde",
      email: "contato@valeverde.com.br",
      whatsapp: "+55 69 91234-5678",
      userId: user.id,
    },
  });

  await prisma.catalogItem.createMany({
    data: [
      { name: "Diagnóstico e planejamento estratégico", defaultPrice: 2500, userId: user.id },
      { name: "Desenvolvimento de identidade visual", defaultPrice: 3800, userId: user.id },
      { name: "Manutenção mensal de sistema", defaultPrice: 950, userId: user.id },
    ],
  });

  const items = [
    { name: "Diagnóstico e planejamento estratégico", quantity: 1, unitPrice: 2500 },
    { name: "Desenvolvimento de identidade visual", quantity: 1, unitPrice: 3800 },
    { name: "Manutenção mensal de sistema (3 meses)", quantity: 3, unitPrice: 950 },
  ];
  const subtotal = items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const discountPercentage = 10;
  const totalAmount = subtotal - (subtotal * discountPercentage) / 100;

  await prisma.quote.create({
    data: {
      publicHash: crypto.randomBytes(12).toString("hex"),
      status: "SENT",
      discountPercentage,
      totalAmount,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      userId: user.id,
      clientId: client.id,
      items: {
        create: items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.quantity * item.unitPrice,
        })),
      },
    },
  });

  console.log("Seed concluído. Login: demo@orcapro.com / senha: 123456");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
