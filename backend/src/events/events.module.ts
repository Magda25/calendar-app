import { Module } from '@nestjs/common';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { GoogleCalendarService } from '../google/google-calendar.service';

@Module({
  imports: [PrismaModule],
  controllers: [EventsController],
  providers: [EventsService, GoogleCalendarService],
})
export class EventsModule {}
