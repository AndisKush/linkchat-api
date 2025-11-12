import { Controller, Post, Body, HttpCode, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    const user = await this.authService.validateUser(loginDto.username, loginDto.pass);
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }
    // Por enquanto, o "token" é apenas o nome de usuário
    // Podemos melhorar isso para JWT depois, se necessário
    return { access_token: user.username };
  }
}