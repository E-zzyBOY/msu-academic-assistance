import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { Tutor } from './tutor.model';

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export class Availability extends Model<InferAttributes<Availability>, InferCreationAttributes<Availability>> {
  declare id: CreationOptional<number>;
  declare tutorId: ForeignKey<Tutor['id']>;
  declare dayOfWeek: DayOfWeek;
  declare startTime: string;
  declare endTime: string;
  declare isActive: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initAvailabilityModel(sequelize: Sequelize) {
  Availability.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      tutorId: { type: DataTypes.INTEGER, allowNull: false },
      dayOfWeek: {
        type: DataTypes.ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
        allowNull: false,
      },
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'availabilities', modelName: 'Availability' },
  );
  return Availability;
}
