import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  chat(@Body() body: { ticketId: string; message: string; history: any[] }) {
    return this.aiService.processMessage(body.ticketId, body.message, body.history);
  }
}
