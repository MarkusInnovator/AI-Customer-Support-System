import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/auth.guard';

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tickets/:ticketId/messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  getByTicket(@Param('ticketId') ticketId: string) {
    return this.messagesService.getByTicket(ticketId);
  }

  @Post()
  create(@Param('ticketId') ticketId: string, @Body() body: { content: string; sender: string }) {
    return this.messagesService.create({ ticketId, ...body });
  }
}
