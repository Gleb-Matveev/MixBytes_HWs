import {
  Body,
  Controller,
  Get,
  Render,
  Post,
  Res,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { PictureService } from './picture.service';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('picture')
export class PictureController {
  constructor(private readonly pictureService: PictureService) {}

  @Get()
  @Render('picture')
  async getPictures() {
    return { image: await this.pictureService.getImageForTemplate() };
  }

  @Post('/pic-upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Res() res: Response) {
    await this.pictureService.saveFile(file);
    return res.redirect('/picture');
  }
}
