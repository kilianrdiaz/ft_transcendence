import { Controller } from '@nestjs/common';
import { DataTransferService } from './data-transfer.service';

@Controller('data')
export class DataTransferController {
  constructor(private readonly dataTransferService: DataTransferService){}


}
