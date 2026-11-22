import { Controller, Get, Query, Res, Post, Body } from '@nestjs/common';
import { DataTransferService } from './data-transfer.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { Response } from 'express';

@Controller('data')
export class DataTransferController {
  constructor(private readonly dataTransferService: DataTransferService){}

  //Export Events

  @Get('events/export')
  exportEvents(
	  @CurrentUser() userId: string,
	  @Query('format') format = 'json',
	  @Res({ passthrough: true }) res: Response,){
	  
	  if (format === 'csv')
		  this.setDownloadHeaders(res, 'text/csv', 'events.csv');
	  if (format === 'ical')
		  this.setDownloadHeaders(res, 'text/calendar', 'events.ics');
	  if (format === 'json')
		  this.setDownloadHeaders(res, 'application/json' , 'events.json');
	  return this.dataTransferService.exportEvents(userId, format);
  }
  

  private setDownloadHeaders(res: Response, contentType: string, filename: string){
	  
	  res.setHeader('Content-Type', contentType + '; charset=utf-8');
	  res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
  }
  
  //Import events

  @Post('events/import')
  importEvents(@CurrentUser() userId: string, @Body() events: Record<string, unknown>[]){
  
	  return this.dataTransferService.importEvents(userId, events);
  }

}
