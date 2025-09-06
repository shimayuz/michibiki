export interface Env {
  // This interface should match the main Env interface
}

interface UserSession {
  userId: string;
  email: string;
  createdAt: number;
  lastActivity: number;
  ipAddress?: string;
  userAgent?: string;
}

export class UserSessionDurableObject {
  private state: DurableObjectState;
  // private env: Env; // Currently unused

  constructor(state: DurableObjectState, _env: Env) {
    this.state = state;
    // this.env = _env; // Currently unused
  }

  async fetch(request: Request): Promise<Response> {
    try {
      const url = new URL(request.url);
      const method = request.method;

      if (url.pathname === '/session' && method === 'POST') {
        // Create or update session
        const session = await request.json() as UserSession;
        return await this.createSession(session);
      }

      if (url.pathname === '/session' && method === 'GET') {
        // Get current session
        return await this.getSession();
      }

      if (url.pathname === '/session' && method === 'DELETE') {
        // Delete session (logout)
        return await this.deleteSession();
      }

      if (url.pathname === '/activity' && method === 'PUT') {
        // Update last activity
        return await this.updateActivity();
      }

      return new Response('Not Found', { status: 404 });
    } catch (error) {
      console.error('UserSessionDurableObject error:', error);
      return new Response(JSON.stringify({ error: 'Internal Server Error' }), { 
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  private async createSession(sessionData: UserSession): Promise<Response> {
    const now = Date.now();
    const session: UserSession = {
      ...sessionData,
      createdAt: sessionData.createdAt || now,
      lastActivity: now,
    };

    await this.state.storage.put('session', session);

    // Set alarm for session cleanup (24 hours)
    await this.state.storage.setAlarm(now + 24 * 60 * 60 * 1000);

    return new Response(JSON.stringify({ success: true, session }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async getSession(): Promise<Response> {
    const session = await this.state.storage.get<UserSession>('session');
    
    if (!session) {
      return new Response(JSON.stringify({ error: 'Session not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Check if session is expired (24 hours of inactivity)
    const now = Date.now();
    const maxInactivity = 24 * 60 * 60 * 1000; // 24 hours
    
    if (now - session.lastActivity > maxInactivity) {
      await this.state.storage.delete('session');
      return new Response(JSON.stringify({ error: 'Session expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ session }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async updateActivity(): Promise<Response> {
    const session = await this.state.storage.get<UserSession>('session');
    
    if (!session) {
      return new Response(JSON.stringify({ error: 'Session not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    session.lastActivity = Date.now();
    await this.state.storage.put('session', session);

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private async deleteSession(): Promise<Response> {
    await this.state.storage.delete('session');
    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async alarm(): Promise<void> {
    // Cleanup expired session
    const session = await this.state.storage.get<UserSession>('session');
    
    if (session) {
      const now = Date.now();
      const maxInactivity = 24 * 60 * 60 * 1000; // 24 hours
      
      if (now - session.lastActivity > maxInactivity) {
        await this.state.storage.delete('session');
      } else {
        // Reset alarm for remaining time
        const remainingTime = maxInactivity - (now - session.lastActivity);
        await this.state.storage.setAlarm(now + remainingTime);
      }
    }
  }
}