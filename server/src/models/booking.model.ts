import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { Student } from './student.model';
import { Tutor } from './tutor.model';
import { Subject } from './subject.model';

export type BookingStatus = 'pending' | 'approved' | 'declined' | 'completed' | 'cancelled';

export class Booking extends Model<InferAttributes<Booking>, InferCreationAttributes<Booking>> {
  declare id: CreationOptional<number>;
  declare studentId: ForeignKey<Student['id']>;
  declare tutorId: ForeignKey<Tutor['id']>;
  declare subjectId: ForeignKey<Subject['id']>;
  declare scheduledDate: string;
  declare startTime: string;
  declare endTime: string;
  declare status: CreationOptional<BookingStatus>;
  declare notes: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initBookingModel(sequelize: Sequelize) {
  Booking.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      studentId: { type: DataTypes.INTEGER, allowNull: false },
      tutorId: { type: DataTypes.INTEGER, allowNull: false },
      subjectId: { type: DataTypes.INTEGER, allowNull: false },
      scheduledDate: { type: DataTypes.DATEONLY, allowNull: false },
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'declined', 'completed', 'cancelled'),
        allowNull: false,
        defaultValue: 'pending',
      },
      notes: { type: DataTypes.TEXT, allowNull: true },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'bookings', modelName: 'Booking' },
  );
  return Booking;
}
