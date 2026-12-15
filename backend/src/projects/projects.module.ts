import { Body, Controller, Delete, Get, HttpCode, Module, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { ProjectStatus } from '@prisma/client';
import { IsEnum, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { Admin, CurrentUser, Identity } from '../auth/access';
import { Database } from '../prisma/database';

class CreateProjectDto {
  @ApiProperty({ example: 'Website giới thiệu' })
  @IsString() @Matches(/\S/) @MaxLength(200) name!: string;

  @ApiProperty({ example: 'Thiết kế website cho khách hàng' })
  @IsString() @Matches(/\S/) @MaxLength(4000) description!: string;

  @ApiPropertyOptional({ enum: ProjectStatus })
  @ValidateIf((_obj, value) => value !== undefined) @IsEnum(ProjectStatus) status?: ProjectStatus;
}
class UpdateProjectDto extends PartialType(CreateProjectDto, { skipNullProperties: false }) {}

@ApiTags('Projects') @ApiBearerAuth()
@Controller('projects')
class ProjectsController {
  constructor(private db: Database) {}

  @Get() list() {
    return this.db.project.findMany({ orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] });
  }
  @Get(':id') get(@Param('id', ParseUUIDPipe) id: string) {
    return this.db.project.findUniqueOrThrow({ where: { id } });
  }
  @Admin() @Post() create(@Body() data: CreateProjectDto, @CurrentUser() user: Identity) {
    return this.db.project.create({ data: { ...data, ownerId: user.id } });
  }
  @Admin() @Patch(':id') update(@Param('id', ParseUUIDPipe) id: string, @Body() data: UpdateProjectDto) {
    return this.db.project.update({ where: { id }, data });
  }
  @Admin() @HttpCode(204) @Delete(':id') async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.db.project.delete({ where: { id } });
  }
}

@Module({ controllers: [ProjectsController] })
export class ProjectsModule {}
