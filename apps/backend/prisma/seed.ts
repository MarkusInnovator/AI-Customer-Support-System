import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@aisupport.dev' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@aisupport.dev',
      password: await bcrypt.hash('Admin123!', 12),
      role: Role.SUPER_ADMIN,
    },
  });

  // Agent
  const agent = await prisma.user.upsert({
    where: { email: 'agent@aisupport.dev' },
    update: {},
    create: {
      name: 'Support Agent',
      email: 'agent@aisupport.dev',
      password: await bcrypt.hash('Agent123!', 12),
      role: Role.AGENT,
    },
  });

  // Demo Customer
  const customer = await prisma.user.upsert({
    where: { email: 'customer@demo.dev' },
    update: {},
    create: {
      name: 'Demo Customer',
      email: 'customer@demo.dev',
      password: await bcrypt.hash('Customer123!', 12),
      role: Role.CUSTOMER,
    },
  });

  // Demo Ticket
  const ticket = await prisma.ticket.create({
    data: {
      subject: 'Cannot login to my account',
      description: 'I have been trying to login for the past hour but keep getting an error.',
      customerId: customer.id,
      assignedTo: agent.id,
      priority: 'HIGH',
      source: 'chat',
      tags: ['login', 'account'],
    },
  });

  // Demo Messages
  await prisma.message.createMany({
    data: [
      {
        ticketId: ticket.id,
        content: 'Hi, I cannot login to my account!',
        sender: 'CUSTOMER',
        userId: customer.id,
      },
      {
        ticketId: ticket.id,
        content: 'Hello! I can see your account. Can you please try resetting your password?',
        sender: 'AI_BOT',
        metadata: { confidence: 0.92, intent: 'account_login_issue', sentiment: 'neutral' },
      },
    ],
  });

  // Demo Knowledge Base Article
  await prisma.knowledgeArticle.upsert({
    where: { slug: 'how-to-reset-password' },
    update: {},
    create: {
      title: 'How to Reset Your Password',
      slug: 'how-to-reset-password',
      content: '## Steps to Reset Your Password\n\n1. Go to the login page\n2. Click "Forgot Password"\n3. Enter your email\n4. Check your inbox\n5. Follow the link in the email',
      status: 'PUBLISHED',
      tags: ['password', 'login', 'account'],
      category: 'Account',
      authorId: superAdmin.id,
      publishedAt: new Date(),
    },
  });

  console.log('✅ Seeding complete!');
  console.log('  👤 Super Admin: admin@aisupport.dev / Admin123!');
  console.log('  👤 Agent:       agent@aisupport.dev / Agent123!');
  console.log('  👤 Customer:    customer@demo.dev   / Customer123!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
