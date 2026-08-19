import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { User } from './user.model';

export type NotificationType =
  | 'booking_created'
  | 'booking_approved'
  | 'booking_declined'
  | 'booking_cancelled'
  | 'booking_completed'
  | 'booking_reminder';

export class Notification extends Model<InferAttributes<Notification>, InferCreationAttributes<Notification>> {
  declare id: CreationOptional<number>;
  declare userId: ForeignKey<User['id']>;
  declare type: NotificationType;
  declare title: string;
  declare body: string;
  declare isRead: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
}

export function initNotificationModel(sequelize: Sequelize) {
  Notification.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      userId: { type: DataTypes.INTEGER, allowNull: false },
      type: {
        type: DataTypes.ENUM(
          'booking_created',
          'booking_approved',
          'booking_declined',
          'booking_cancelled',
          'booking_completed',
          'booking_reminder',
        ),
        allowNull: false,
      },
      title: { type: DataTypes.STRING(150), allowNull: false },
      body: { type: DataTypes.STRING(500), allowNull: false },
      isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      createdAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'notifications', modelName: 'Notification', updatedAt: false },
  );
  return Notification;
}
