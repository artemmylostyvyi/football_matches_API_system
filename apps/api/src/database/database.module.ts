import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service';
import { MemoryStoreService } from './memory-store.service';

@Global()
@Module({
  providers: [DatabaseService, MemoryStoreService],
  exports: [DatabaseService, MemoryStoreService],
})
export class DatabaseModule {}
