import { Controller, Get, Query, Res, Post, Body } from '@nestjs/common';
import { DataTransferService } from './data-transfer.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { Response } from 'express';

@Controller('events')
export class DataTransferController {
  constructor(private readonly dataTransferService: DataTransferService){}

  //Export Events

  @Get('export')
  exportEvents(
	  @CurrentUser() userId: string,
	  @Query('format') format = 'json',
	  @Res({ passthrough: true }) res: Response,){
	  
	  const kind = format === 'ics' ? 'ical' : format;	  

	  if (kind === 'csv')
		  this.setDownloadHeaders(res, 'text/csv', 'events.csv');
	  if (kind === 'ical')
		  this.setDownloadHeaders(res, 'text/calendar', 'events.ics');
	  if (kind === 'json')
		  this.setDownloadHeaders(res, 'application/json', 'events.json');
	  return this.dataTransferService.exportEvents(userId, kind);
  }
  

  private setDownloadHeaders(res: Response, contentType: string, filename: string){
	  
	  res.setHeader('Content-Type', contentType + '; charset=utf-8');
	  res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
  }
  
  //Import events

  @Post('import')
  importEvents(@CurrentUser() userId: string,
	       @Body('format') format: string,
	       @Body('content') content: string){
  
	  return this.dataTransferService.importFromFile(userId, format, content);
  }

}
