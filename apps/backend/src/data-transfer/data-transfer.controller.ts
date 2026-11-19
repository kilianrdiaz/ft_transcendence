import { Controller, Get, Query, Res } from '@nestjs/common';
import { DataTransferService } from './data-transfer.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { Response } from 'express';

@Controller('data')
export class DataTransferController {
  constructor(private readonly dataTransferService: DataTransferService){}

  @Get('events/export')
  exportEvents(
	  @CurrentUser() userId: string,
	  @Query('format') format = 'json',
	  @Res({ passthrough: true }) res: Response,){
	  
	  if (format === 'csv')
	  {
		  res.setHeader('Content-Type', 'text/csv; charset=utf8');
		  res.setHeader('Content-Disposition', 'atachment; filename="events.csv"');
	  }
	  return this.dataTransferService.exportEvents(userId, format);
  }

}
