import { Request, Response } from 'express';
import { Availability, Subject, Tutor, TutorSubject, User } from '../models';
import { ApiError } from '../middleware/errorHandler';
import { asyncHandler } from '../utils/asyncHandler';
import { availabilitySchema, updateTutorProfileSchema } from '../validators/tutor.validator';

const tutorInclude = [
  { model: User, attributes: { exclude: ['passwordHash'] } },
  { model: Subject },
];

export const listTutors = asyncHandler(async (req: Request, res: Response) => {
  const subjectId = req.query.subjectId ? Number(req.query.subjectId) : undefined;

  const tutors = await Tutor.findAll({
    where: { status: 'approved' },
    include: subjectId
      ? [...tutorInclude.slice(0, 1), { model: Subject, where: { id: subjectId } }]
      : tutorInclude,
  });
  res.json(tutors);
});

export const getTutor = asyncHandler(async (req: Request, res: Response) => {
  const tutor = await Tutor.findByPk(req.params.id, { include: tutorInclude });
  if (!tutor) {
    throw new ApiError(404, 'Tutor not found');
  }
  res.json(tutor);
});

export const getTutorAvailability = asyncHandler(async (req: Request, res: Response) => {
  const availability = await Availability.findAll({
    where: { tutorId: req.params.id, isActive: true },
    order: [['dayOfWeek', 'ASC'], ['startTime', 'ASC']],
  });
  res.json(availability);
});

async function requireOwnTutorId(userId: number): Promise<number> {
  const tutor = await Tutor.findOne({ where: { userId } });
  if (!tutor) {
    throw new ApiError(404, 'Tutor profile not found for this account');
  }
  return tutor.id;
}

export const updateMyProfile = asyncHandler(async (req: Request, res: Response) => {
  const input = updateTutorProfileSchema.parse(req.body);
  const tutorId = await requireOwnTutorId(req.user!.sub);

  if (input.bio !== undefined) {
    await Tutor.update({ bio: input.bio }, { where: { id: tutorId } });
  }
  if (input.subjectIds) {
    await TutorSubject.destroy({ where: { tutorId } });
    await Promise.all(input.subjectIds.map((subjectId) => TutorSubject.create({ tutorId, subjectId })));
  }

  const tutor = await Tutor.findByPk(tutorId, { include: tutorInclude });
  res.json(tutor);
});

export const addMyAvailability = asyncHandler(async (req: Request, res: Response) => {
  const input = availabilitySchema.parse(req.body);
  const tutorId = await requireOwnTutorId(req.user!.sub);
  const slot = await Availability.create({ tutorId, ...input });
  res.status(201).json(slot);
});

export const listMyAvailability = asyncHandler(async (req: Request, res: Response) => {
  const tutorId = await requireOwnTutorId(req.user!.sub);
  const slots = await Availability.findAll({ where: { tutorId }, order: [['dayOfWeek', 'ASC'], ['startTime', 'ASC']] });
  res.json(slots);
});

export const updateMyAvailability = asyncHandler(async (req: Request, res: Response) => {
  const input = availabilitySchema.partial().parse(req.body);
  const tutorId = await requireOwnTutorId(req.user!.sub);
  const slot = await Availability.findOne({ where: { id: req.params.id, tutorId } });
  if (!slot) {
    throw new ApiError(404, 'Availability slot not found');
  }
  await slot.update(input);
  res.json(slot);
});

export const deleteMyAvailability = asyncHandler(async (req: Request, res: Response) => {
  const tutorId = await requireOwnTutorId(req.user!.sub);
  const deleted = await Availability.destroy({ where: { id: req.params.id, tutorId } });
  if (!deleted) {
    throw new ApiError(404, 'Availability slot not found');
  }
  res.status(204).send();
});

export const listSubjects = asyncHandler(async (_req: Request, res: Response) => {
  const subjects = await Subject.findAll({ order: [['name', 'ASC']] });
  res.json(subjects);
});
