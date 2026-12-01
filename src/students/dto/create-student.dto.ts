import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateStudentDto {
  @IsString({ message: 'Nama harus berupa teks' })
  @MinLength(3, { message: 'Nama mahasiswa minimal 3 huruf' })
  name: string;

  @IsEmail({}, { message: 'Format email tidak valid' })
  email: string;

  @IsString({ message: 'Jurusan harus berupa teks' })
  @IsNotEmpty({ message: 'Major tidak boleh kosong' })
  major: string;
}
