import { type User, type LearningPath, type Assignment, type Achievement, type Activity } from "@shared/schema";

// This file contains mock data for development and testing purposes
// In production, all data should come from the API

export const mockUsers: User[] = [
  {
    id: 1,
    username: "alex_student",
    password: "password123",
    email: "alex@student.edu",
    role: "student",
    firstName: "Alex",
    lastName: "Thompson",
    gradeLevel: "9",
    parentId: 3,
    createdAt: new Date("2024-01-15")
  },
  {
    id: 2,
    username: "ms_johnson",
    password: "password123",
    email: "johnson@school.edu",
    role: "teacher",
    firstName: "Jennifer",
    lastName: "Johnson",
    gradeLevel: null,
    parentId: null,
    createdAt: new Date("2023-08-01")
  },
  {
    id: 3,
    username: "sarah_parent",
    password: "password123",
    email: "sarah@parent.com",
    role: "parent",
    firstName: "Sarah",
    lastName: "Thompson",
    gradeLevel: null,
    parentId: null,
    createdAt: new Date("2024-01-10")
  }
];

export const mockLearningPaths: LearningPath[] = [
  {
    id: 1,
    studentId: 1,
    subject: "Mathematics",
    title: "Algebra Fundamentals",
    description: "Master linear equations and graphing",
    progress: 75,
    totalLessons: 20,
    isActive: true,
    createdAt: new Date("2024-01-20")
  },
  {
    id: 2,
    studentId: 1,
    subject: "Science",
    title: "Cell Biology",
    description: "Explore cellular structures and functions",
    progress: 40,
    totalLessons: 15,
    isActive: true,
    createdAt: new Date("2024-01-25")
  },
  {
    id: 3,
    studentId: 1,
    subject: "English",
    title: "Literary Analysis",
    description: "Understanding themes and character development",
    progress: 60,
    totalLessons: 18,
    isActive: true,
    createdAt: new Date("2024-02-01")
  }
];

export const mockAssignments: Assignment[] = [
  {
    id: 1,
    teacherId: 2,
    studentId: 1,
    classId: null,
    title: "Math Homework #5",
    description: "Complete exercises on linear equations",
    subject: "Algebra",
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    status: "pending",
    grade: null,
    feedback: null,
    createdAt: new Date("2024-01-28")
  },
  {
    id: 2,
    teacherId: 2,
    studentId: 1,
    classId: null,
    title: "Science Lab Report",
    description: "Write a report on cell structure observation",
    subject: "Biology",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // In 3 days
    status: "pending",
    grade: null,
    feedback: null,
    createdAt: new Date("2024-01-26")
  },
  {
    id: 3,
    teacherId: 2,
    studentId: 1,
    classId: null,
    title: "History Essay",
    description: "Write about the causes of World War I",
    subject: "History",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // In a week
    status: "submitted",
    grade: 87,
    feedback: "Good analysis, but could use more specific examples",
    createdAt: new Date("2024-01-22")
  }
];

export const mockAchievements: Achievement[] = [
  {
    id: 1,
    studentId: 1,
    title: "Math Master",
    description: "Completed 10 algebra problems",
    badgeType: "star",
    earnedAt: new Date("2024-01-29")
  },
  {
    id: 2,
    studentId: 1,
    title: "Science Explorer",
    description: "Finished cell biology learning path",
    badgeType: "trophy",
    earnedAt: new Date("2024-01-27")
  },
  {
    id: 3,
    studentId: 1,
    title: "Learning Streak",
    description: "Studied for 7 consecutive days",
    badgeType: "flame",
    earnedAt: new Date("2024-01-26")
  },
  {
    id: 4,
    studentId: 1,
    title: "Quiz Champion",
    description: "Scored 90% or higher on 5 quizzes",
    badgeType: "medal",
    earnedAt: new Date("2024-01-24")
  }
];

export const mockActivities: Activity[] = [
  {
    id: 1,
    studentId: 1,
    type: "assignment",
    title: "Completed Math Assignment #5",
    description: "Algebra - Linear Equations",
    score: 95,
    xpEarned: 50,
    completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
  },
  {
    id: 2,
    studentId: 1,
    type: "game",
    title: "Played Science Hangman",
    description: "Cell Biology Terms",
    score: null,
    xpEarned: 25,
    completedAt: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
  },
  {
    id: 3,
    studentId: 1,
    type: "lesson",
    title: "Used AI Tutor Session",
    description: "Quadratic Equations Help",
    score: null,
    xpEarned: 30,
    completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
  },
  {
    id: 4,
    studentId: 1,
    type: "quiz",
    title: "Completed History Quiz",
    description: "World War II Timeline",
    score: 88,
    xpEarned: 40,
    completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
  },
  {
    id: 5,
    studentId: 1,
    type: "assignment",
    title: "English Essay Draft",
    description: "Character analysis of Hamlet",
    score: 82,
    xpEarned: 35,
    completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
  }
];

// Utility functions for working with mock data
export const getStudentProgress = (studentId: number) => {
  const paths = mockLearningPaths.filter(path => path.studentId === studentId);
  const assignments = mockAssignments.filter(assignment => assignment.studentId === studentId);
  const achievements = mockAchievements.filter(achievement => achievement.studentId === studentId);
  const activities = mockActivities.filter(activity => activity.studentId === studentId);
  
  return {
    learningPaths: paths,
    assignments,
    achievements,
    activities,
    totalXP: activities.reduce((total, activity) => total + activity.xpEarned, 0),
    averageScore: assignments
      .filter(a => a.grade !== null)
      .reduce((sum, a, _, arr) => sum + (a.grade || 0) / arr.length, 0)
  };
};

export const getTeacherStats = (teacherId: number) => {
  const assignments = mockAssignments.filter(assignment => assignment.teacherId === teacherId);
  const students = [...new Set(assignments.map(a => a.studentId))];
  
  return {
    totalStudents: students.length,
    totalAssignments: assignments.length,
    pendingGrading: assignments.filter(a => a.status === "submitted" && !a.grade).length,
    averageClassGrade: assignments
      .filter(a => a.grade !== null)
      .reduce((sum, a, _, arr) => sum + (a.grade || 0) / arr.length, 0)
  };
};

export const getParentOverview = (parentId: number) => {
  const student = mockUsers.find(user => user.parentId === parentId && user.role === "student");
  if (!student) return null;
  
  const progress = getStudentProgress(student.id);
  const recentActivities = progress.activities.slice(0, 5);
  const upcomingAssignments = progress.assignments.filter(a => a.status === "pending");
  
  return {
    student,
    progress,
    recentActivities,
    upcomingAssignments,
    weeklyXP: progress.activities
      .filter(a => new Date(a.completedAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000)
      .reduce((total, a) => total + a.xpEarned, 0)
  };
};

// Subject-specific data
export const subjects = [
  "Mathematics",
  "Science", 
  "English",
  "History",
  "Art",
  "Physical Education",
  "Music",
  "Computer Science"
];

export const gradeLevels = [
  "6th Grade",
  "7th Grade", 
  "8th Grade",
  "9th Grade",
  "10th Grade",
  "11th Grade",
  "12th Grade"
];

// Game words for different categories
export const gameWords = {
  science: [
    { word: "mitochondria", hint: "Powerhouse of the cell" },
    { word: "chloroplast", hint: "Where photosynthesis occurs" },
    { word: "nucleus", hint: "Control center of the cell" },
    { word: "ribosome", hint: "Protein factory of the cell" },
    { word: "cytoplasm", hint: "Jelly-like substance in cells" },
    { word: "photosynthesis", hint: "Process plants use to make food" },
    { word: "ecosystem", hint: "Community of living and non-living things" },
    { word: "gravity", hint: "Force that pulls objects toward Earth" }
  ],
  math: [
    { word: "polynomial", hint: "Expression with multiple terms" },
    { word: "quadratic", hint: "Equation with x squared" },
    { word: "derivative", hint: "Rate of change in calculus" },
    { word: "integral", hint: "Area under a curve" },
    { word: "function", hint: "Mathematical relationship between variables" },
    { word: "theorem", hint: "Proven mathematical statement" },
    { word: "geometry", hint: "Study of shapes and space" },
    { word: "algebra", hint: "Math with letters and symbols" }
  ],
  history: [
    { word: "revolution", hint: "Dramatic change in government or society" },
    { word: "democracy", hint: "Government by the people" },
    { word: "constitution", hint: "Supreme law of a country" },
    { word: "civilization", hint: "Advanced human society" },
    { word: "empire", hint: "Large territory under one ruler" },
    { word: "renaissance", hint: "Period of cultural rebirth" },
    { word: "amendment", hint: "Change to the Constitution" },
    { word: "colonization", hint: "Establishing settlements in new lands" }
  ]
};
