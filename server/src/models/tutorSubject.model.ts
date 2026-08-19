import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { Tutor } from './tutor.model';
import { Subject } from './subject.model';

export class TutorSubject extends Model<InferAttributes<TutorSubject>, InferCreationAttributes<TutorSubject>> {
  declare id: CreationOptional<number>;
  declare tutorId: ForeignKey<Tutor['id']>;
  declare subjectId: ForeignKey<Subject['id']>;
}

export function initTutorSubjectModel(sequelize: Sequelize) {
  TutorSubject.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      tutorId: { type: DataTypes.INTEGER, allowNull: false },
      subjectId: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      sequelize,
      tableName: 'tutor_subjects',
      modelName: 'TutorSubject',
      timestamps: false,
      indexes: [{ unique: true, fields: ['tutorId', 'subjectId'] }],
    },
  );
  return TutorSubject;
}
