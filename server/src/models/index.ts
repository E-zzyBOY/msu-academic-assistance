import { Sequelize } from 'sequelize';
import { env } from '../config/env';

import { initUserModel, User } from './user.model';
import { initStudentModel, Student } from './student.model';
import { initTutorModel, Tutor } from './tutor.model';
import { initSubjectModel, Subject } from './subject.model';
import { initTutorSubjectModel, TutorSubject } from './tutorSubject.model';
import { initAvailabilityModel, Availability } from './availability.model';
import { initBookingModel, Booking } from './booking.model';
import { initLocationModel, Location } from './location.model';
import { initFeedbackModel, Feedback } from './feedback.model';
import { initPushTokenModel, PushToken } from './pushToken.model';
import { initNotificationModel, Notification } from './notification.model';

export const sequelize =
  env.db.dialect === 'sqlite'
    ? new Sequelize({ dialect: 'sqlite', storage: env.db.storage, logging: false })
    : new Sequelize(env.db.name, env.db.user, env.db.password, {
        host: env.db.host,
        port: env.db.port,
        dialect: 'postgres',
        logging: false,
      });

initUserModel(sequelize);
initStudentModel(sequelize);
initTutorModel(sequelize);
initSubjectModel(sequelize);
initTutorSubjectModel(sequelize);
initAvailabilityModel(sequelize);
initBookingModel(sequelize);
initLocationModel(sequelize);
initFeedbackModel(sequelize);
initPushTokenModel(sequelize);
initNotificationModel(sequelize);

// User 1:1 Student / Tutor
User.hasOne(Student, { foreignKey: 'userId', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(Tutor, { foreignKey: 'userId', onDelete: 'CASCADE' });
Tutor.belongsTo(User, { foreignKey: 'userId' });

// Tutor <-> Subject (M:N)
Tutor.belongsToMany(Subject, { through: TutorSubject, foreignKey: 'tutorId', otherKey: 'subjectId' });
Subject.belongsToMany(Tutor, { through: TutorSubject, foreignKey: 'subjectId', otherKey: 'tutorId' });

// Tutor -> Availability
Tutor.hasMany(Availability, { foreignKey: 'tutorId', onDelete: 'CASCADE' });
Availability.belongsTo(Tutor, { foreignKey: 'tutorId' });

// Booking relations
Student.hasMany(Booking, { foreignKey: 'studentId', onDelete: 'CASCADE' });
Booking.belongsTo(Student, { foreignKey: 'studentId' });

Tutor.hasMany(Booking, { foreignKey: 'tutorId', onDelete: 'CASCADE', as: 'bookings' });
Booking.belongsTo(Tutor, { foreignKey: 'tutorId' });

Subject.hasMany(Booking, { foreignKey: 'subjectId' });
Booking.belongsTo(Subject, { foreignKey: 'subjectId' });

// Booking 1:1 Location / Feedback
Booking.hasOne(Location, { foreignKey: 'bookingId', onDelete: 'CASCADE' });
Location.belongsTo(Booking, { foreignKey: 'bookingId' });

Booking.hasOne(Feedback, { foreignKey: 'bookingId', onDelete: 'CASCADE', as: 'feedback' });
Feedback.belongsTo(Booking, { foreignKey: 'bookingId' });

// User -> PushToken / Notification
User.hasMany(PushToken, { foreignKey: 'userId', onDelete: 'CASCADE' });
PushToken.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

export {
  User,
  Student,
  Tutor,
  Subject,
  TutorSubject,
  Availability,
  Booking,
  Location,
  Feedback,
  PushToken,
  Notification,
};
