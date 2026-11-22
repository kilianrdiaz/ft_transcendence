import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { DataTransferController } from './data-transfer.controller';
import { DataTransferService } from './data-transfer.service';


@Module({
  imports: [EventsModule], 
  controllers : [DataTransferController],
  providers: [DataTransferService],

})
export class DataTransferModule{}
