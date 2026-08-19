import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { User } from './user.model';

export class PushToken extends Model<InferAttributes<PushToken>, InferCreationAttributes<PushToken>> {
  declare id: CreationOptional<number>;
  declare userId: ForeignKey<User['id']>;
  declare expoPushToken: string;
  declare deviceInfo: string | null;
  declare createdAt: CreationOptional<Date>;
}

export function initPushTokenModel(sequelize: Sequelize) {
  PushToken.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER, allowNull: false },
      expoPushToken: { type: DataTypes.STRING(255), allowNull: false, unique: true },
      deviceInfo: { type: DataTypes.STRING(255), allowNull: true },
      createdAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'push_tokens', modelName: 'PushToken', updatedAt: false },
  );
  return PushToken;
}
