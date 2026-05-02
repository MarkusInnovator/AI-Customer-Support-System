import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, role: string) {
    if (role === 'CUSTOMER') {
      return this.prisma.ticket.findMany({
        where: { customerId: userId },
        include: { messages: { take: 1, orderBy: { createdAt: 'desc' } } },
        orderBy: { updatedAt: 'desc' },
      });
    }
    return this.prisma.ticket.findMany({
      include: { customer: { select: { id: true, name: true, email: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.ticket.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, name: true, email: true } },
        agent: { select: { id: true, name: true, email: true } },
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  async create(data: { subject: string; description: string; customerId: string; source?: string }) {
    return this.prisma.ticket.create({
      data: { ...data, source: data.source || 'chat' },
    });
  }

  async updateStatus(id: string, status: string) {
    return this.prisma.ticket.update({
      where: { id },
      data: { status: status as any },
    });
  }

  async assignAgent(ticketId: string, agentId: string) {
    return this.prisma.ticket.update({
      where: { id: ticketId },
      data: { assignedTo: agentId, status: 'IN_PROGRESS' },
    });
  }
}
