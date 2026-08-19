import { Request, Response } from 'express';
import { sequelize, User, Student, Tutor, Subject, TutorSubject } from '../models';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { ApiError } from '../middleware/errorHandler';
import { loginSchema, registerSchema } from '../validators/auth.validator';
import { asyncHandler } from '../utils/asyncHandler';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);

  const result = await sequelize.transaction(async (t) => {
    const existing = await User.findOne({ where: { email: input.email }, transaction: t });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists');
    }

    const passwordHash = await hashPassword(input.password);
    const user = await User.create(
      {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        role: input.role,
      },
      { transaction: t },
    );

    if (input.role === 'student') {
      await Student.create(
        {
          userId: user.id,
          studentNumber: input.studentNumber ?? null,
          program: input.program ?? null,
          yearLevel: input.yearLevel ?? null,
        },
        { transaction: t },
      );
    } else {
      const tutor = await Tutor.create({ userId: user.id, bio: input.bio ?? null }, { transaction: t });
      if (input.subjectIds?.length) {
        const subjects = await Subject.findAll({ where: { id: input.subjectIds }, transaction: t });
        await Promise.all(
          subjects.map((subject) => TutorSubject.create({ tutorId: tutor.id, subjectId: subject.id }, { transaction: t })),
        );
      }
    }

    return user;
  });

  const token = signToken({ sub: result.id, role: result.role, email: result.email });
  res.status(201).json({
    token,
    user: { id: result.id, email: result.email, firstName: result.firstName, lastName: result.lastName, role: result.role },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);

  const user = await User.findOne({ where: { email: input.email } });
  if (!user || !(await comparePassword(input.password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'This account has been deactivated');
  }

  const token = signToken({ sub: user.id, role: user.role, email: user.email });
  res.json({
    token,
    user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role },
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findByPk(req.user!.sub, {
    include: [{ model: Student }, { model: Tutor, include: [Subject] }],
    attributes: { exclude: ['passwordHash'] },
  });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.json(user);
});
