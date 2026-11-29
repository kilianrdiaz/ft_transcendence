import { Body, Controller, Post } from '@nestjs/common';
import { UploadImageDto } from './dto/upload-image.dto';
import { UploadsService } from './uploads.service';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('image')
  uploadImage(@Body() dto: UploadImageDto) {
    return this.uploadsService.saveImage(dto.dataUrl);
  }
}
