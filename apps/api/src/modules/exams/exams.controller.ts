import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExamsService } from './exams.service';

@ApiTags('Examinations')
@Controller()
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get('exam-categories')
  @ApiOperation({ summary: 'List active examination categories' })
  listCategories() {
    return this.examsService.listCategories();
  }

  @Get('exams')
  @ApiOperation({ summary: 'Search and filter examinations' })
  listExams(
    @Query('category') category?: string,
    @Query('q') q?: string,
    @Query('popular') popular?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.examsService.listExams({
      category,
      q,
      popular: popular === 'true' ? true : popular === 'false' ? false : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get('exams/:slug')
  @ApiOperation({ summary: 'Get examination details, stages, patterns, and published tests' })
  getExam(@Param('slug') slug: string) {
    return this.examsService.getExamBySlug(slug);
  }
}
