import { Injectable } from '@nestjs/common';

// Vamos hardcoded o usuário por enquanto. Simples e zero custo.
// No futuro, podemos mover isso para o .env
const HARDCODED_USER = {
  username: 'admin',
  pass: 'admin', // Mude isso!
};

@Injectable()
export class AuthService {
  async validateUser(username: string, pass: string): Promise<any> {
    if (username === HARDCODED_USER.username && pass === HARDCODED_USER.pass) {
      return { username: HARDCODED_USER.username };
    }
    return null;
  }
}