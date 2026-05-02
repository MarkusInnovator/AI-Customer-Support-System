import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('ChatGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinTicket')
  handleJoinTicket(@MessageBody() ticketId: string, @ConnectedSocket() client: Socket) {
    client.join(`ticket:${ticketId}`);
    this.logger.log(`Client ${client.id} joined ticket:${ticketId}`);
  }

  @SubscribeMessage('leaveTicket')
  handleLeaveTicket(@MessageBody() ticketId: string, @ConnectedSocket() client: Socket) {
    client.leave(`ticket:${ticketId}`);
  }

  @SubscribeMessage('sendMessage')
  handleMessage(@MessageBody() data: { ticketId: string; content: string; sender: string }) {
    this.server.to(`ticket:${data.ticketId}`).emit('newMessage', data);
    return data;
  }

  // Called externally to broadcast AI responses
  broadcastAIMessage(ticketId: string, message: any) {
    this.server.to(`ticket:${ticketId}`).emit('newMessage', message);
  }

  broadcastTicketUpdate(ticketId: string, update: any) {
    this.server.to(`ticket:${ticketId}`).emit('ticketUpdated', update);
  }
}
