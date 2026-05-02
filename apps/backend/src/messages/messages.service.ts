import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async getByTicket(ticketId: string) {
    return this.prisma.message.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(data: { ticketId: string; content: string; sender: string; userId?: string; metadata?: any }) {
    return this.prisma.message.create({ data: data as any });
  }

  async markRead(ticketId: string) {
    return this.prisma.message.updateMany({
      where: { ticketId, isRead: false },
      data: { isRead: true },
    });
  }
}
