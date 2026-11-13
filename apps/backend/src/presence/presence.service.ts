import { Injectable } from '@nestjs/common';

@Injectable()
export class PresenceService {
  private readonly connections = new Map<string, number>();

  // Devuelve true si es la primera conexión (acaba de ponerse online)
  connect(userId: string) {
    const count = (this.connections.get(userId) ?? 0) + 1;
    this.connections.set(userId, count);
    return count === 1;
  }

  // Devuelve true si era la última conexión (acaba de quedarse offline)
  disconnect(userId: string) {
    const count = (this.connections.get(userId) ?? 0) - 1;
    if (count > 0) {
      this.connections.set(userId, count);
      return false;
    }
    this.connections.delete(userId);
    return true;
  }

  isOnline(userId: string) {
    return this.connections.has(userId);
  }
}