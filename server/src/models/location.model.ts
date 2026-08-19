import { CreationOptional, DataTypes, ForeignKey, InferAttributes, InferCreationAttributes, Model, Sequelize } from 'sequelize';
import { Booking } from './booking.model';

// Manually provided point per booking request — point visualization only,
// no routing or distance calculation (see Ch.I scope).
export class Location extends Model<InferAttributes<Location>, InferCreationAttributes<Location>> {
  declare id: CreationOptional<number>;
  declare bookingId: ForeignKey<Booking['id']>;
  declare latitude: number;
  declare longitude: number;
  declare label: string | null;
  declare createdAt: CreationOptional<Date>;
}

export function initLocationModel(sequelize: Sequelize) {
  Location.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      bookingId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      label: { type: DataTypes.STRING(255), allowNull: true },
      createdAt: DataTypes.DATE,
    },
    { sequelize, tableName: 'locations', modelName: 'Location', updatedAt: false },
  );
  return Location;
}
