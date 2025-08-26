import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req, ParseIntPipe } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { JwtAuthGuard } from '../auth/jtw-auth.guard';
import { Request } from 'express';

@UseGuards(JwtAuthGuard)
@Controller('events')
export class EventsController {
  constructor(private eventsService: EventsService) {}

  @Get()
  async getAll(@Req() req: Request) {
    return this.eventsService.listAllEvents(req.user['id']);
  }


  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    return this.eventsService.findOne(id, req.user['id']);
  }

  @Post()
  create(@Body() dto: CreateEventDto, @Req() req: Request) {
    console.log('Received DTO:', dto);
    return this.eventsService.create(req.user['id'], dto);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEventDto, @Req() req: Request) {
    return this.eventsService.update(id, req.user['id'], dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
    return this.eventsService.remove(id, req.user['id']);
  }

  @Post('sync')
  async sync(@Req() req) {
    return this.eventsService.syncFromGoogle(req.user.id);
  }

}
