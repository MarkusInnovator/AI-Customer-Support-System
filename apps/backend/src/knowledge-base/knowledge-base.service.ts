import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class KnowledgeBaseService {
  constructor(private prisma: PrismaService) {}

  findAll(search?: string) {
    return this.prisma.knowledgeArticle.findMany({
      where: search
        ? {
            status: 'PUBLISHED',
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { content: { contains: search, mode: 'insensitive' } },
            ],
          }
        : { status: 'PUBLISHED' },
      select: { id: true, title: true, slug: true, category: true, tags: true, views: true, publishedAt: true },
      orderBy: { views: 'desc' },
    });
  }

  findBySlug(slug: string) {
    return this.prisma.knowledgeArticle.update({
      where: { slug },
      data: { views: { increment: 1 } },
    });
  }

  create(data: any) {
    return this.prisma.knowledgeArticle.create({ data });
  }
}
