import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { User } from './user.model';

export class Student extends Model<InferAttributes<Student>, InferCreationAttributes<Student>> {
  declare id: CreationOptional<number>;
  declare userId: ForeignKey<User['id']>;
  declare studentNumber: string | null;
  declare program: string | null;
  declare yearLevel: number | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initStudentModel(sequelize: Sequelize) {
  Student.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      studentNumber: { type: DataTypes.STRING(50), allowNull: true },
      program: { type: DataTypes.STRING(150), allowNull: true },
      yearLevel: { type: DataTypes.INTEGER, allowNull: true },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'students', modelName: 'Student' },
  );
  return Student;
}
