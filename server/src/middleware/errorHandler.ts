import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { UniqueConstraintError, ValidationError as SequelizeValidationError } from 'sequelize';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({ message: 'Validation failed', errors: err.flatten() });
  }
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ message: 'Resource already exists', errors: err.errors.map((e) => e.message) });
  }
  if (err instanceof SequelizeValidationError) {
    return res.status(400).json({ message: 'Validation failed', errors: err.errors.map((e) => e.message) });
  }

  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
}
