export interface Env {
  // This interface should match the main Env interface
}

interface ChatMessage {
  id: string;
  userId: string;
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'audio' | 'system';
  metadata?: Record<string, any>;
}

interface ChatRoom {
  id: string;
  name: string;
  participants: string[];
  createdAt: number;
  lastActivity: number;
  messageCount: number;
}

interface WebSocketConnection {
  webSocket: WebSocket;
  userId: string;
  connectedAt: number;
}

export class ChatRoomDurableObject {
  private state: DurableObjectState;
  // private env: Env; // Currently unused
  private connections: Map<string, WebSocketConnection> = new Map();

  constructor(state: DurableObjectState, _env: Env) {
    this.state = state;
    // this.env = _env; // Currently unused
  }

  async fetch(request: Request): Promise<Response> {
    try {
      const url = new URL(request.url);
      const method = request.method;

      // WebSocket upgrade for real-time chat
      if (url.pathname === '/ws') {
        const upgradeHeader = request.headers.get('Upgrade');
        if (upgradeHeader === 'websocket') {
          return this.handleWebSocket(request);
        }
        return new Response('Expected websocket upgrade', { status: 400 });
      }

      if (url.pathname === '/room' && method === 'POST') {
        // Create or update room
        const roomData = await request.json() as Partial<ChatRoom>;
        return await this.createRoom(roomData);
      }

      if (url.pathname === '/room' && method === 'GET') {
        // Get room info
        return await this.getRoom();
      }

      if (url.pathname === '/messages' && method === 'POST') {
        // Send message
        const message = await request.json() as ChatMessage;
        return await this.sendMessage(message);
      }

      if (url.pathname === '/messages' && method === 'GET') {
        // Get messages
        const limit = parseInt(url.searchParams.get('limit') || '50');
        const offset = parseInt(url.searchParams.get('offset') || '0');
        return await this.getMessages(limit, offset);
      }

      if (url.pathname === '/participants' && method === 'POST') {
        // Add participant
        const { userId } = await request.json() as { userId: string };
        return await this.addParticipant(userId);
      }

      if (url.pathname === '/participants' && method === 'DELETE') {
        // Remove participant
        const { userId } = await request.json() as { userId: string };
        return await this.removeParticipant(userId);
      }

      return new Response('Not Found', { status: 404 });
    } catch (error) {
      console.error('ChatRoomDurableObject error:', error);
      return new Response(JSON.stringify({ error: 'Internal Server Error' }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  private async handleWebSocket(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    if (!userId) {
      return new Response('Missing userId parameter', { status: 400 });
    }

    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    await this.handleWebSocketConnection(server, userId);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  private async handleWebSocketConnection(webSocket: WebSocket, userId: string): Promise<void> {
    webSocket.accept();

    const connectionId = `${userId}-${Date.now()}`;
    const connection: WebSocketConnection = {
      webSocket,
      userId,
      connectedAt: Date.now(),
    };

    this.connections.set(connectionId, connection);

    // Send welcome message
    webSocket.send(JSON.stringify({
      type: 'connected',
      connectionId,
      timestamp: Date.now(),
    }));

    // Broadcast user joined
    await this.broadcast({
      type: 'user_joined',
      userId,
      timestamp: Date.now(),
    }, connectionId);

    webSocket.addEventListener('message', async (event) => {
      try {
        const data = JSON.parse(event.data as string);
        await this.handleWebSocketMessage(data, connectionId);
      } catch (error) {
        console.error('WebSocket message error:', error);
        webSocket.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format',
          timestamp: Date.now(),
        }));
      }
    });

    webSocket.addEventListener('close', async () => {
      this.connections.delete(connectionId);
      // Broadcast user left
      await this.broadcast({
        type: 'user_left',
        userId,
        timestamp: Date.now(),
      }, connectionId);
    });
  }

  private async handleWebSocketMessage(data: any, connectionId: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    switch (data.type) {
      case 'message':
        const message: ChatMessage = {
          id: crypto.randomUUID(),
          userId: connection.userId,
          content: data.content,
          timestamp: Date.now(),
          type: data.messageType || 'text',
          metadata: data.metadata,
        };
        await this.sendMessage(message);
        break;

      case 'typing':
        await this.broadcast({
          type: 'typing',
          userId: connection.userId,
          isTyping: data.isTyping,
          timestamp: Date.now(),
        }, connectionId);
        break;

      default:
        connection.webSocket.send(JSON.stringify({
          type: 'error',
          message: 'Unknown message type',
          timestamp: Date.now(),
        }));
    }
  }

  private async broadcast(message: any, excludeConnectionId?: string): Promise<void> {
    const messageString = JSON.stringify(message);
    
    for (const [connectionId, connection] of this.connections) {
      if (excludeConnectionId && connectionId === excludeConnectionId) continue;
      
      try {
        connection.webSocket.send(messageString);
      } catch (error) {
        // Remove dead connections
        this.connections.delete(connectionId);
      }
    }
  }

  private async createRoom(roomData: Partial<ChatRoom>): Promise<Response> {
    const now = Date.now();
    let room = await this.state.storage.get<ChatRoom>('room');

    if (!room) {
      room = {
        id: crypto.randomUUID(),
        name: roomData.name || 'Untitled Room',
        participants: roomData.participants || [],
        createdAt: now,
        lastActivity: now,
        messageCount: 0,
      };
    } else {
      // Update existing room
      room = {
        ...room,
        ...roomData,
        lastActivity: now,
      };
    }

    await this.state.storage.put('room', room);

    return new Response(JSON.stringify({ room }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async getRoom(): Promise<Response> {
    const room = await this.state.storage.get<ChatRoom>('room');
    
    if (!room) {
      return new Response(JSON.stringify({ error: 'Room not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Add current connection count
    const connectionCount = this.connections.size;
    const roomWithStats = {
      ...room,
      currentConnections: connectionCount,
      connectedUsers: Array.from(new Set(
        Array.from(this.connections.values()).map(c => c.userId)
      )),
    };

    return new Response(JSON.stringify({ room: roomWithStats }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async sendMessage(message: ChatMessage): Promise<Response> {
    // Store message
    const messageKey = `message:${message.id}`;
    await this.state.storage.put(messageKey, message);

    // Update room stats
    const room = await this.state.storage.get<ChatRoom>('room');
    if (room) {
      room.messageCount++;
      room.lastActivity = Date.now();
      await this.state.storage.put('room', room);
    }

    // Broadcast to all connections
    await this.broadcast({
      type: 'new_message',
      message,
      timestamp: Date.now(),
    });

    return new Response(JSON.stringify({ success: true, message }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async getMessages(limit: number, offset: number): Promise<Response> {
    const messageKeys = await this.state.storage.list({ prefix: 'message:' });

    // Convert to array and sort by timestamp (newest first)
    const sortedMessages = Array.from(messageKeys.entries())
      .map(([_, message]) => message as ChatMessage)
      .sort((a, b) => b.timestamp - a.timestamp);

    // Apply pagination
    const paginatedMessages = sortedMessages.slice(offset, offset + limit);

    return new Response(JSON.stringify({ 
      messages: paginatedMessages,
      total: sortedMessages.length,
      hasMore: offset + limit < sortedMessages.length,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async addParticipant(userId: string): Promise<Response> {
    const room = await this.state.storage.get<ChatRoom>('room');
    if (!room) {
      return new Response(JSON.stringify({ error: 'Room not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!room.participants.includes(userId)) {
      room.participants.push(userId);
      await this.state.storage.put('room', room);
    }

    return new Response(JSON.stringify({ success: true, participants: room.participants }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async removeParticipant(userId: string): Promise<Response> {
    const room = await this.state.storage.get<ChatRoom>('room');
    if (!room) {
      return new Response(JSON.stringify({ error: 'Room not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    room.participants = room.participants.filter(id => id !== userId);
    await this.state.storage.put('room', room);

    return new Response(JSON.stringify({ success: true, participants: room.participants }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
}