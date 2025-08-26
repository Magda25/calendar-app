import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { AuthService } from './auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_REDIRECT_URI,
      scope: ['email', 'profile', 'https://www.googleapis.com/auth/calendar'],
      passReqToCallback: true,
    });
  }

  authorizationParams(): any {
    return {
      access_type: 'offline',
      prompt: 'consent',
    };
  }
  
  async validate(
    req: any,
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ) {
    try {
      const user = await this.authService.validateOAuthLogin(
        profile,
        accessToken,
        refreshToken,
      );
      done(null, user);
    } catch (err) {
      done(new UnauthorizedException('Google login failed'), false);
    }
  }
}
