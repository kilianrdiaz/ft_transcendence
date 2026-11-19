import { Controller, Get } from '@nestjs/common';
import { DataTransferService } from './data-transfer.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('data')
export class DataTransferController {
  constructor(private readonly dataTransferService: DataTransferService){}

  @Get('events/export')
  exportEvents(@CurrentUser() userId: string){
  	
	  return this.dataTransferService.exportEvents(userId);
  }

}
