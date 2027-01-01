import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ExamsService {
  constructor(private readonly prisma: PrismaService) {}

  async listCategories() {
    return this.prisma.examCategory.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        slug: true,
        nameEn: true,
        nameHi: true,
        descriptionEn: true,
        descriptionHi: true,
        iconName: true,
        _count: { select: { examinations: { where: { isActive: true, deletedAt: null } } } },
      },
    });
  }

  async listExams(params: { category?: string; q?: string; popular?: boolean; page?: number; limit?: number }) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(50, Math.max(1, params.limit ?? 20));
    const where = {
      isActive: true,
      deletedAt: null,
      ...(params.popular !== undefined ? { isPopular: params.popular } : {}),
      ...(params.category ? { category: { slug: params.category } } : {}),
      ...(params.q
        ? {
            OR: [
              { shortName: { contains: params.q, mode: 'insensitive' as const } },
              { nameEn: { contains: params.q, mode: 'insensitive' as const } },
              { nameHi: { contains: params.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.examination.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ isPopular: 'desc' }, { shortName: 'asc' }],
        select: {
          id: true,
          slug: true,
          shortName: true,
          nameEn: true,
          nameHi: true,
          conductingBody: true,
          isPopular: true,
          isDemoContent: true,
          isVerifiedContent: true,
          languagesAvailable: true,
          category: { select: { slug: true, nameEn: true, nameHi: true } },
          _count: { select: { tests: { where: { status: 'PUBLISHED', deletedAt: null } } } },
        },
      }),
      this.prisma.examination.count({ where }),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getExamBySlug(slug: string) {
    const exam = await this.prisma.examination.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        shortName: true,
        nameEn: true,
        nameHi: true,
        conductingBody: true,
        descriptionEn: true,
        descriptionHi: true,
        eligibilityEn: true,
        eligibilityHi: true,
        languagesAvailable: true,
        instructionsEn: true,
        instructionsHi: true,
        isDemoContent: true,
        isVerifiedContent: true,
        category: { select: { slug: true, nameEn: true, nameHi: true } },
        stages: { orderBy: { displayOrder: 'asc' }, select: { id: true, slug: true, nameEn: true, nameHi: true } },
        patterns: {
          orderBy: { displayOrder: 'asc' },
          select: {
            id: true,
            stageId: true,
            sectionNameEn: true,
            sectionNameHi: true,
            totalQuestions: true,
            totalMarks: true,
            negativeMarks: true,
            durationMinutes: true,
          },
        },
        tests: {
          where: { status: 'PUBLISHED', deletedAt: null },
          orderBy: { isFeatured: 'desc' },
          select: {
            id: true,
            slug: true,
            titleEn: true,
            titleHi: true,
            type: true,
            difficulty: true,
            totalQuestions: true,
            totalMarks: true,
            durationSeconds: true,
            isDemoContent: true,
          },
        },
      },
    });

    if (!exam) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: 'Examination not found' });
    }
    return exam;
  }
}
