import { Body, Controller, Get, Post, BadRequestException, Res, Req, UseGuards } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { RegisterDto } from '../auth/dto/register';
import { LoginDto } from '../auth/dto/login';
import { Response, Request } from 'express';
import { JwtAuthGuard } from '../auth/jtw-auth.guard';
import { AuthGuard } from '@nestjs/passport';

function setAuthCookie(res: Response, token: string) {
  res.cookie('token', token, {
  httpOnly: true,
  secure: false, 
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  });

}


@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    try {
      const { user, token } = await this.authService.register(dto.email, dto.password, dto.name);
      setAuthCookie(res, token);
      return { user };
    } catch (e) {
      throw new BadRequestException('Registration failed');
    }
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    try {   
        const { user, token } = await this.authService.login(dto.email, dto.password);
        setAuthCookie(res, token);
        return { user };
    } catch (e) {
      throw new BadRequestException('Login failed');
    }
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('token');
    return { ok: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: Request) {
    return { user: req.user };
  }

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleLogin() {
    // Google OAuth redirect
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleLoginCallback(@Req() req: any, @Res({ passthrough: true }) res: Response) {
    const { user, token } = req.user;
    res.cookie('token', token, {
      httpOnly: true,
      // secure: process.env.NODE_ENV === 'production',
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    
    res.redirect('http://localhost:4200/');
    
  }

}