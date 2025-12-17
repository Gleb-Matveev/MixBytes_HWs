import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PictureModule } from './picture/picture.module';

@Module({
  imports: [PictureModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
