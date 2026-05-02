import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly logger = new Logger('AiService');
  private readonly aiServiceUrl: string;

  constructor(private config: ConfigService) {
    this.aiServiceUrl = config.get('AI_SERVICE_URL', 'http://localhost:8000');
  }

  async processMessage(ticketId: string, message: string, history: any[]) {
    try {
      const response = await axios.post(`${this.aiServiceUrl}/api/chat`, {
        ticket_id: ticketId,
        message,
        history,
      });
      return response.data;
    } catch (error) {
      this.logger.error('AI Service error:', error.message);
      return {
        response: 'I\'m sorry, I\'m having trouble processing your request. A human agent will assist you shortly.',
        confidence: 0,
        intent: 'unknown',
        should_escalate: true,
      };
    }
  }

  async classifyPriority(subject: string, description: string) {
    try {
      const response = await axios.post(`${this.aiServiceUrl}/api/classify`, {
        subject,
        description,
      });
      return response.data;
    } catch {
      return { priority: 'MEDIUM', confidence: 0 };
    }
  }
}
