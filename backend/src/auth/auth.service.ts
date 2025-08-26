import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService
  ) {}

  async register(email: string, password: string, name?: string) {
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new BadRequestException('Email is already registered');

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        name
      },
      select: {
        id: true,
        email: true,
        name: true,
        googleAccessToken: true,
        googleRefreshToken: true,
        googleCalendarId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const token = this.jwtService.sign({ sub: user.id });
    return { user, token };
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;

    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) throw new BadRequestException('Invalid credentials');

    const token = this.jwtService.sign({ sub: user.id });
    const { passwordHash, ...safeUser } = user;
    return { user: safeUser, token };
  }

  async validateOAuthLogin(profile: any, accessToken: string, refreshToken: string) {
  const email = profile.emails[0].value;

  let user = await this.prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await this.prisma.user.create({
      data: {
        email,
        name: profile.displayName,
        googleAccessToken: accessToken,
        googleRefreshToken: refreshToken,
        googleCalendarId: '', 
      },
    });
  } else {
    user = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        googleAccessToken: accessToken,
        googleRefreshToken: refreshToken,
      },
    });
  }

  const token = this.jwtService.sign({ sub: user.id });
  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, token };
}

}
