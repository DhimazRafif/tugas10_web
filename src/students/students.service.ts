import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}
  async create(createStudentDto: CreateStudentDto) {
    try {
      return await this.prisma.student.create({
        data: createStudentDto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email sudah terdaftar');
      }
      throw error;
    }
  }

  async findAll(major?: string, search?: string) {
    return this.prisma.student.findMany({
      where: {
        ...(major && {
          major: { equals: major, mode: 'insensitive' },
        }),
        ...(search && {
          name: { contains: search, mode: 'insensitive' },
        }),
      },
      orderBy: { name: 'asc' },
    });
  }

  async getStats() {
    const totalStudents = await this.prisma.student.count();
    const byMajor = await this.prisma.student.groupBy({
      by: ['major'],
      _count: { id: true },
    });

    return {
      totalStudents,
      byMajor: byMajor.map((item) => ({
        major: item.major,
        count: item._count.id,
      })),
    };
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new NotFoundException(`Student dengan ID: ${id} tidak ditemukan`);
    }
    return student;
  }

  async update(id: string, updateStudentDto: UpdateStudentDto) {
    try {
      return await this.prisma.student.update({
        where: { id },
        data: updateStudentDto,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(
            `Student dengan ID: ${id} tidak ditemukan`,
          );
        }
        if (error.code === 'P2002') {
          throw new ConflictException(`Email sudah digunakan`);
        }
      }
      throw error;
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.student.delete({
        where: { id },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Student dengan ID ${id} tidak ditemukan`);
      }
    }
  }
}
