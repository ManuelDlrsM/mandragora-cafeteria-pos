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

@WebSocketGateway({ cors: true})
export class KitchenGateway implements OnGatewayConnection, OnGatewayDisconnect{
    @WebSocketServer()
    server: Server;


    notificarCambioEstado(orden: any){
        this.server.to('caja').to('cocina').emit("OrdenActualizada", orden)
        return "Orden actualizada correctamente"
    }

    @SubscribeMessage('join-room')
    sala (
        @ConnectedSocket()client: Socket, 
        @MessageBody()sala: string
    ) {
        client.join(sala)
        return `Conectado a la sala ${sala} correctamente`
    }

    handleConnection(client: Socket) {
        console.log(`Cocina conectada: ${client.id}`)
    }
    handleDisconnect(client: Socket) {
        console.log(`Cocina desconectada ${client.id}`)
    }


    notificarNuevaOrden(orden: any){
        this.server.to('cocina').emit('nueva orden', orden)
    }
}