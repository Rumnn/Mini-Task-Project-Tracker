import { BadRequestException, Body, Controller, HttpCode, Injectable, Module, Post, UnauthorizedException } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { compare, hash, truncates } from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { Database } from '../prisma/database';
import { JwtAuthGuard, Public } from './access';

export class LoginDto {
  @ApiProperty({ example: 'linh@example.test' })
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toLowerCase() : value)
  @IsEmail() @MaxLength(254) email!: string;

  @ApiProperty({ format: 'password' })
  @IsString() @Length(1, 72) password!: string;
}

export class RegisterDto extends LoginDto {
  @ApiProperty({ minLength: 8, format: 'password' })
  @Length(8, 72) declare password: string;

  @ApiProperty({ example: 'Nguyễn Minh' })
  @IsString() @Matches(/\S/) @MaxLength(120) fullName!: string;
}

@Injectable()
export class AuthService {
  private readonly dummyHash = hash(randomBytes(32).toString('hex'), 12);
  constructor(private db: Database, private jwt: JwtService) {}

  private async token(id: string) {
    return { access_token: await this.jwt.signAsync({ sub: id }) };
  }

  async register(input: RegisterDto) {
    if (truncates(input.password)) throw new BadRequestException('Password exceeds 72 UTF-8 bytes');
    const password = await hash(input.password, 12);
    const user = await this.db.user.create({
      data: { email: input.email, fullName: input.fullName.trim(), password, role: 'MEMBER' },
      select: { id: true },
    });
    return this.token(user.id);
  }

  async login(input: LoginDto) {
    const user = await this.db.user.findUnique({ where: { email: input.email } });
    const valid = await compare(input.password, user?.password ?? await this.dummyHash);
    if (!user || !valid || truncates(input.password)) throw new UnauthorizedException('Invalid credentials');
    return this.token(user.id);
  }
}

@ApiTags('Auth')
@Public()
@Controller('auth')
class AuthController {
  constructor(private auth: AuthService) {}
  @Post('register') register(@Body() input: RegisterDto) { return this.auth.register(input); }
  @HttpCode(200) @Post('login') login(@Body() input: LoginDto) { return this.auth.login(input); }
}

@Module({
  imports: [JwtModule.registerAsync({ useFactory: () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32) throw new Error('Set JWT_SECRET to at least 32 bytes');
    return { secret, signOptions: { algorithm: 'HS256' as const, expiresIn: 3600 } };
  } })],
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AuthModule {}
