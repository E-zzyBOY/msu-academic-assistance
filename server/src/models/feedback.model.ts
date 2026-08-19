import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { Booking } from './booking.model';

export class Feedback extends Model<InferAttributes<Feedback>, InferCreationAttributes<Feedback>> {
  declare id: CreationOptional<number>;
  declare bookingId: ForeignKey<Booking['id']>;
  declare rating: number;
  declare comment: string | null;
  declare createdAt: CreationOptional<Date>;
}

export function initFeedbackModel(sequelize: Sequelize) {
  Feedback.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      bookingId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      rating: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 1, max: 5 } },
      comment: { type: DataTypes.TEXT, allowNull: true },
      createdAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'feedback', modelName: 'Feedback', updatedAt: false },
  );
  return Feedback;
}
