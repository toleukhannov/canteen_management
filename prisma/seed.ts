import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = "admin@canteen.local";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!existing) {
    const passwordHash = await bcrypt.hash("admin123", 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: "Администратор",
        role: "ADMIN",
      },
    });
    console.log("✅ Admin created: admin@canteen.local / admin123");
  } else {
    console.log("ℹ️  Admin already exists");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
