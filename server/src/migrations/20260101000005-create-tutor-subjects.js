'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('tutor_subjects', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      tutorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'tutors', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      subjectId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'subjects', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
    });
    await queryInterface.addIndex('tutor_subjects', ['tutorId', 'subjectId'], {
      unique: true,
      name: 'tutor_subjects_tutor_id_subject_id_unique',
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('tutor_subjects');
  },
};
