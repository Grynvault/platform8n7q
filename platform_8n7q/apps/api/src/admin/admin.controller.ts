import { Controller, Get, Post, Body } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('stats')
  async getStats() {
    return this.adminService.getStats();
  }

  @Post('config')
  async updateConfig(@Body() body: { key: string; value: any }) {
    return this.adminService.updateConfig(body.key, body.value);
  }
}