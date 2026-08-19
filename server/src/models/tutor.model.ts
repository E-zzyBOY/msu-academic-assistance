import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { User } from './user.model';

export type TutorStatus = 'pending' | 'approved' | 'rejected';

export class Tutor extends Model<InferAttributes<Tutor>, InferCreationAttributes<Tutor>> {
  declare id: CreationOptional<number>;
  declare userId: ForeignKey<User['id']>;
  declare bio: string | null;
  declare status: CreationOptional<TutorStatus>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initTutorModel(sequelize: Sequelize) {
  Tutor.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      bio: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), allowNull: false, defaultValue: 'pending' },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'tutors', modelName: 'Tutor' },
  );
  return Tutor;
}
