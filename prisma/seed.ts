import { PrismaClient, $Enums } from "@prisma/client";
const Role = $Enums.Role;
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("Password123!", 12);

  const users = [
    {
      name: "Alice Employee",
      email: "alice@example.com",
      passwordHash: password,
      role: Role.employee,
      department: "Engineering",
    },
    {
      name: "Bob Approver",
      email: "bob@example.com",
      passwordHash: password,
      role: Role.approver,
      department: "Engineering",
    },
    {
      name: "Carol Finance",
      email: "carol@example.com",
      passwordHash: password,
      role: Role.finance_admin,
      department: "Finance",
    },
    {
      name: "Dave Admin",
      email: "dave@example.com",
      passwordHash: password,
      role: Role.super_admin,
      department: "IT",
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  console.log("Seeded 4 users:");
  console.log("  alice@example.com  — employee");
  console.log("  bob@example.com    — approver");
  console.log("  carol@example.com  — finance_admin");
  console.log("  dave@example.com   — super_admin");
  console.log("All passwords: Password123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
