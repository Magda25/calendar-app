import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GoogleCalendarService {
  constructor(private prisma: PrismaService) {}

  private getClient(userId: number, tokens: { accessToken: string; refreshToken: string }) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI,
    );

    oauth2Client.setCredentials({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });

    oauth2Client.on('tokens', async (newTokens) => {
      if (newTokens.access_token) {
        await this.prisma.user.update({
          where: { id: userId },
          data: { googleAccessToken: newTokens.access_token },
        });
        console.log(`Google access_token updated for user ${userId}`);
      }
    });

    return google.calendar({ version: 'v3', auth: oauth2Client });
  }

  async insertEvent(userId: number, tokens: { accessToken: string; refreshToken: string }, event: any) {
    try {
      const calendar = this.getClient(userId, tokens);
      const res = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: {
          summary: event.title,
          description: event.description,
          start: { dateTime: event.startTime },
          end: { dateTime: event.endTime },
        },
      });
      return res.data;
    } catch (err) {
      throw new Error(`Google insert failed: ${err.message}`);
    }
  }

  async updateEvent(userId: number, tokens: { accessToken: string; refreshToken: string }, googleEventId: string, event: any) {
    try {
      const calendar = this.getClient(userId, tokens);
      const res = await calendar.events.update({
        calendarId: 'primary',
        eventId: googleEventId,
        requestBody: {
          summary: event.title,
          description: event.description,
          start: { dateTime: event.startTime },
          end: { dateTime: event.endTime },
        },
      });
      return res.data;
    } catch (err) {
      throw new Error(`Google update failed: ${err.message}`);
    }
  }

  async deleteEvent(userId: number, tokens: { accessToken: string; refreshToken: string }, googleEventId: string) {
    try {
      const calendar = this.getClient(userId, tokens);
      await calendar.events.delete({
        calendarId: 'primary',
        eventId: googleEventId,
      });
      return { success: true };
    } catch (err) {
      throw new Error(`Google delete failed: ${err.message}`);
    }
  }

  async listEvents(userId: number, tokens: { accessToken: string; refreshToken: string }) {
    try {
      const calendar = this.getClient(userId, tokens);
      const res = await calendar.events.list({
        calendarId: 'primary',
        singleEvents: true,
        orderBy: 'startTime',
      });

      return (res.data.items || []).map((ev) => ({
        id: ev.id,
        summary: ev.summary,
        description: ev.description,
        start: ev.start,
        end: ev.end,
      }));
    } catch (err) {
      throw new Error(`Google list failed: ${err.message}`);
    }
  }
}
