export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type StudentStackParamList = {
  BrowseTutors: undefined;
  TutorDetail: { tutorId: number };
  BookSession: { tutorId: number; subjectId?: number };
};

export type StudentTabParamList = {
  Browse: undefined;
  MyBookings: undefined;
  Map: undefined;
  Profile: undefined;
};

export type TutorTabParamList = {
  Availability: undefined;
  Bookings: undefined;
  Profile: undefined;
};

export type AdminTabParamList = {
  Dashboard: undefined;
  Users: undefined;
  Reports: undefined;
};
