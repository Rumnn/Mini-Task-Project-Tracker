import { CanActivate, createParamDecorator, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { isUUID } from 'class-validator';
import { Database } from '../prisma/database';

export interface Identity { id: string; role: Role }
export const Public = () => SetMetadata('public', true);
export const Admin = () => SetMetadata('admin', true);
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): Identity =>
  ctx.switchToHttp().getRequest().user);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private reflector: Reflector, private jwt: JwtService, private db: Database) {}

  async canActivate(ctx: ExecutionContext) {
    const targets = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>('public', targets)) return true;
    const request = ctx.switchToHttp().getRequest();
    const token = /^Bearer (\S+)$/i.exec(request.headers.authorization ?? '')?.[1];
    if (!token) throw new UnauthorizedException();
    let sub: string;
    try {
      ({ sub } = await this.jwt.verifyAsync(token, { algorithms: ['HS256'] }));
      if (!isUUID(sub)) throw new Error();
    } catch { throw new UnauthorizedException(); }
    const user = await this.db.user.findUnique({ where: { id: sub }, select: { id: true, role: true } });
    if (!user) throw new UnauthorizedException();
    if (this.reflector.getAllAndOverride<boolean>('admin', targets) && user.role !== Role.ADMIN) {
      throw new ForbiddenException();
    }
    request.user = user;
    return true;
  }
}
