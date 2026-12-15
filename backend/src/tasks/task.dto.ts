import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { Priority, TaskStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateIf } from 'class-validator';

export class TaskFilters {
  @ApiPropertyOptional({ enum: TaskStatus })
  @ValidateIf((_obj, value) => value !== undefined) @IsEnum(TaskStatus) status?: TaskStatus;

  @ApiPropertyOptional({ enum: Priority })
  @ValidateIf((_obj, value) => value !== undefined) @IsEnum(Priority) priority?: Priority;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional() @IsUUID() assigneeId?: string;

  @ApiPropertyOptional({ description: 'Tìm chuỗi trong tiêu đề, không phân biệt hoa thường' })
  @IsOptional() @IsString() @MaxLength(200) search?: string;
}

export class CreateTaskDto extends OmitType(TaskFilters, ['search', 'assigneeId'] as const) {
  @ApiProperty({ format: 'uuid' }) @IsUUID() projectId!: string;

  @ApiProperty({ example: 'Duyệt giao diện' })
  @IsString() @Matches(/\S/) @MaxLength(200) title!: string;

  @ApiProperty({ example: 'Kiểm tra giao diện trang chủ' })
  @IsString() @Matches(/\S/) @MaxLength(4000) description!: string;

  @ApiPropertyOptional({ type: String, format: 'uuid', nullable: true })
  @IsOptional() @IsUUID() assigneeId?: string | null;

  @ApiPropertyOptional({ type: String, format: 'date-time', nullable: true })
  @IsOptional() @IsDateString({ strict: true }) @Matches(/T.*(?:Z|[+-]\d\d:\d\d)$/)
  deadline?: string | null;
}
export class UpdateTaskDto extends PartialType(OmitType(CreateTaskDto, ['projectId'] as const), { skipNullProperties: false }) {}
