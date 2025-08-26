import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { GoogleCalendarService } from '../google/google-calendar.service';

@Injectable()
export class EventsService {
  constructor(
    private prisma: PrismaService,
    private googleCalendar: GoogleCalendarService,
  ) {}

  async findAll(userId: number) {
    return this.prisma.event.findMany({
      where: { userId },
      orderBy: { startTime: 'asc' },
    });
  }

  async findOne(id: number, userId: number) {
    const event = await this.prisma.event.findFirst({
      where: { id, userId },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async create(userId: number, dto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: { ...dto, userId },
    });

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.googleAccessToken && user?.googleRefreshToken) {
      try {
        const googleEvent = await this.googleCalendar.insertEvent(
          userId,
          { accessToken: user.googleAccessToken, refreshToken: user.googleRefreshToken },
          event,
        );

        await this.prisma.event.update({
          where: { id: event.id },
          data: { googleEventId: googleEvent.id },
        });

        return { ...event, googleEventId: googleEvent.id };
      } catch (err) {
        console.error('Google Calendar create failed:', err.message);
      }
    }

    return event;
  }

  async update(id: number, userId: number, dto: UpdateEventDto) {
    const event = await this.findOne(id, userId);

    const updatedEvent = await this.prisma.event.update({
      where: { id: event.id },
      data: dto,
    });

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.googleAccessToken && user?.googleRefreshToken && event.googleEventId) {
      try {
        await this.googleCalendar.updateEvent(
          userId,
          { accessToken: user.googleAccessToken, refreshToken: user.googleRefreshToken },
          event.googleEventId,
          updatedEvent,
        );
      } catch (err) {
        console.error('Google Calendar update failed:', err.message);
      }
    }

    return updatedEvent;
  }

  async remove(id: number, userId: number) {
    const event = await this.findOne(id, userId);
    await this.prisma.event.delete({ where: { id: event.id } });

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.googleAccessToken && user?.googleRefreshToken && event.googleEventId) {
      try {
        await this.googleCalendar.deleteEvent(
          userId,
          { accessToken: user.googleAccessToken, refreshToken: user.googleRefreshToken },
          event.googleEventId,
        );
      } catch (err) {
        console.error('Google Calendar delete failed:', err.message);
      }
    }

    return { deleted: true };
  }

  async listAllEvents(userId: number) {
    const localEvents = await this.findAll(userId);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    let googleEvents = [];
    if (user?.googleAccessToken && user?.googleRefreshToken) {
      try {
        googleEvents = await this.googleCalendar.listEvents(
          userId,
          { accessToken: user.googleAccessToken, refreshToken: user.googleRefreshToken },
        );
      } catch (err) {
        console.error('Google Calendar fetch failed:', err.message);
      }
    }

    return { local: localEvents, google: googleEvents };
  }

  async syncFromGoogle(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.googleAccessToken || !user?.googleRefreshToken) {
      throw new Error('User has no Google credentials');
    }

    let googleEvents = [];
    try {
      googleEvents = await this.googleCalendar.listEvents(
        userId,
        { accessToken: user.googleAccessToken, refreshToken: user.googleRefreshToken },
      );
    } catch (err) {
      console.error('Google Calendar sync fetch failed:', err.message);
      return { synced: 0 };
    }

    let synced = 0;
    for (const gEvent of googleEvents) {
      if (!gEvent.id) continue;

      const existing = await this.prisma.event.findFirst({
        where: { googleEventId: gEvent.id, userId },
      });

      if (existing) {
        await this.prisma.event.update({
          where: { id: existing.id },
          data: {
            title: gEvent.summary || 'Untitled',
            description: gEvent.description || null,
            startTime: gEvent.start?.dateTime || gEvent.start?.date || existing.startTime,
            endTime: gEvent.end?.dateTime || gEvent.end?.date || existing.endTime,
          },
        });
      } else {
        await this.prisma.event.create({
          data: {
            title: gEvent.summary || 'Untitled',
            description: gEvent.description || null,
            startTime: gEvent.start?.dateTime || gEvent.start?.date,
            endTime: gEvent.end?.dateTime || gEvent.end?.date,
            googleEventId: gEvent.id,
            userId,
          },
        });
      }

      synced++;
    }

    return { synced };
  }

}
