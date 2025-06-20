import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull(), // 'student', 'teacher', 'parent'
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  gradeLevel: text("grade_level"),
  parentId: integer("parent_id"),
  profileImageUrl: text("profile_image_url"),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const learningPaths = pgTable("learning_paths", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  subject: text("subject").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  progress: integer("progress").default(0),
  totalLessons: integer("total_lessons").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const assignments = pgTable("assignments", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  studentId: integer("student_id"),
  classId: integer("class_id"),
  title: text("title").notNull(),
  description: text("description"),
  subject: text("subject").notNull(),
  dueDate: timestamp("due_date").notNull(),
  status: text("status").default("pending"), // 'pending', 'submitted', 'graded'
  grade: integer("grade"),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  badgeType: text("badge_type").notNull(),
  earnedAt: timestamp("earned_at").defaultNow(),
});

export const wellnessCheckins = pgTable("wellness_checkins", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  mood: text("mood").notNull(), // 'great', 'good', 'okay', 'stressed', 'sad'
  stressLevel: integer("stress_level"), // 1-5 scale
  notes: text("notes"),
  checkinDate: timestamp("checkin_date").defaultNow(),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  gradeLevel: text("grade_level").notNull(),
  students: json("students").$type<number[]>().default([]),
  schedule: text("schedule"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  type: text("type").notNull(), // 'assignment', 'game', 'lesson', 'quiz'
  title: text("title").notNull(),
  description: text("description"),
  score: integer("score"),
  xpEarned: integer("xp_earned").default(0),
  completedAt: timestamp("completed_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  subject: text("subject"),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  sentAt: timestamp("sent_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
  role: true,
  firstName: true,
  lastName: true,
  gradeLevel: true,
  parentId: true,
  profileImageUrl: true,
});

export const insertLearningPathSchema = createInsertSchema(learningPaths).pick({
  studentId: true,
  subject: true,
  title: true,
  description: true,
  totalLessons: true,
});

export const insertAssignmentSchema = createInsertSchema(assignments).pick({
  teacherId: true,
  studentId: true,
  classId: true,
  title: true,
  description: true,
  subject: true,
  dueDate: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).pick({
  studentId: true,
  title: true,
  description: true,
  badgeType: true,
});

export const insertWellnessCheckinSchema = createInsertSchema(wellnessCheckins).pick({
  studentId: true,
  mood: true,
  stressLevel: true,
  notes: true,
});

export const insertClassSchema = createInsertSchema(classes).pick({
  teacherId: true,
  name: true,
  subject: true,
  gradeLevel: true,
  students: true,
  schedule: true,
});

export const insertActivitySchema = createInsertSchema(activities).pick({
  studentId: true,
  type: true,
  title: true,
  description: true,
  score: true,
  xpEarned: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  senderId: true,
  receiverId: true,
  subject: true,
  content: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertLearningPath = z.infer<typeof insertLearningPathSchema>;
export type LearningPath = typeof learningPaths.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Assignment = typeof assignments.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertWellnessCheckin = z.infer<typeof insertWellnessCheckinSchema>;
export type WellnessCheckin = typeof wellnessCheckins.$inferSelect;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type Class = typeof classes.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
