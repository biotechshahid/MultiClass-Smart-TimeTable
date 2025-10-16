export enum UserRole {
  ADMIN = 'Admin',
  PROFESSOR = 'Professor',
  STUDENT = 'Student',
}

export interface Class {
  id: string;
  name: string;
  year: number;
}

export interface Subject {
  id: string;
  name: string;
  colorCode: string;
}

export interface Professor {
  id: string;
  name: string;
}

export interface Student {
  id: string;
  name: string;
  classId: string;
}

export interface TimetableEntry {
  id: string;
  day: string;
  period: number;
  classId: string;
  subjectId?: string;
  profId?: string;
  room?: string;
}

export type Timetable = TimetableEntry[];

// For views where IDs are populated with full objects
export interface PopulatedTimetableEntry extends TimetableEntry {
  class: Class;
  subject?: Subject;
  professor?: Professor;
}

export interface PeriodTimes {
    [key: number]: string;
}

export interface MergeInfo {
  year: number;
  startRow: number;
  startCol: number;
  rowSpan: number;
  colSpan: number;
}