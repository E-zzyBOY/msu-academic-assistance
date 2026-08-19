'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('feedback', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      bookingId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: 'bookings', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      rating: { type: Sequelize.SMALLINT, allowNull: false },
      comment: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
    });
    // Enforced at the DB level on postgres; sqlite relies on the model-level validate: {min,max}
    // instead, since sqlite's constraint support requires a full table rebuild.
    if (queryInterface.sequelize.getDialect() === 'postgres') {
      await queryInterface.addConstraint('feedback', {
        fields: ['rating'],
        type: 'check',
        name: 'feedback_rating_between_1_and_5',
        where: { rating: { [require('sequelize').Op.between]: [1, 5] } },
      });
    }
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('feedback');
  },
};
