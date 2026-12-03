import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { DrizzleService } from '../../db/drizzle.service';
import { users } from '../../db/schema';
import type { UpdateUserDto } from './dto/update-user.dto';

export type UserProfile = typeof users.$inferSelect;

@Injectable()
export class UsersService {
  constructor(private readonly drizzle: DrizzleService) {}

  async findMe(userId: string): Promise<UserProfile> {
    const [user] = await this.drizzle.db.select().from(users).where(eq(users.id, userId));

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateMe(userId: string, dto: UpdateUserDto): Promise<UserProfile> {
    const result = await this.drizzle.db
      .update(users)
      .set({
        ...dto,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();

    const [updated] = result;

    if (!updated) {
      throw new NotFoundException('User not found');
    }

    return updated;
  }
}
