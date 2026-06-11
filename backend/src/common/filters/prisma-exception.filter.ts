import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const mapped = this.mapException(exception);

    response.status(mapped.getStatus()).json({
      statusCode: mapped.getStatus(),
      message: mapped.message,
      error: mapped.name,
    });
  }

  private mapException(exception: Prisma.PrismaClientKnownRequestError) {
    if (exception.code === 'P2002') {
      return new BadRequestException('Нарушено ограничение уникальности. Проверьте дубли в скачке, имя пользователя или занятое место.');
    }

    if (exception.code === 'P2003') {
      return new BadRequestException('Нельзя выполнить действие: связанная запись отсутствует или защищена ограничением внешнего ключа.');
    }

    if (exception.code === 'P2025') {
      return new NotFoundException('Запись не найдена.');
    }

    return new BadRequestException('Ошибка данных PostgreSQL.');
  }
}
