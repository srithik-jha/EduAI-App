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
  // Teacher-specific fields
  teachingSubjects: text("teaching_subjects").array(), // Array of subjects the teacher teaches
  assignedGrades: text("assigned_grades").array(), // Array of grade levels the teacher is assigned to
  // Google Classroom integration
  googleClassroomConnected: boolean("google_classroom_connected").default(false),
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
  classCode: text("class_code").notNull().unique(),
  students: json("students").$type<number[]>().default([]),
  schedule: text("schedule"),
  maxStudents: integer("max_students").default(30),
  isActive: boolean("is_active").default(true),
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
  receiverId: integer("receiver_id"),
  classId: integer("class_id"),
  subject: text("subject"),
  content: text("content").notNull(),
  type: text("type").default("message"), // 'message', 'announcement', 'notification'
  isRead: boolean("is_read").default(false),
  sentAt: timestamp("sent_at").defaultNow(),
});

export const aiInteractions = pgTable("ai_interactions", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  question: text("question").notNull(),
  response: text("response").notNull(),
  subject: text("subject"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const generatedContent = pgTable("generated_content", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id").notNull(),
  type: text("type").notNull(), // 'lesson', 'quiz', 'assignment', 'test'
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  gradeLevel: text("grade_level").notNull(),
  content: json("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const classEnrollments = pgTable("class_enrollments", {
  id: serial("id").primaryKey(),
  classId: integer("class_id").notNull(),
  studentId: integer("student_id").notNull(),
  enrolledAt: timestamp("enrolled_at").defaultNow(),
});

// Gamification tables
export const userCurrency = pgTable("user_currency", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  eduCoins: integer("edu_coins").default(0),
  gems: integer("gems").default(0),
  streak: integer("streak").default(0),
  hearts: integer("hearts").default(5),
  level: integer("level").default(1),
  xp: integer("xp").default(0),
  totalXp: integer("total_xp").default(0),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const shopItems = pgTable("shop_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'avatar', 'booster', 'theme', 'wellness', 'badge', 'social'
  price: integer("price").notNull(),
  currency: text("currency").notNull(), // 'eduCoins' or 'gems'
  itemData: json("item_data"), // Stores item-specific data
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userInventory = pgTable("user_inventory", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  shopItemId: integer("shop_item_id").notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow(),
  isActive: boolean("is_active").default(true), // For boosters with duration
  expiresAt: timestamp("expires_at"), // For temporary items
});

export const userAvatar = pgTable("user_avatar", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  avatarData: json("avatar_data").notNull(), // Stores equipped items, colors, etc.
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lessonContent = pgTable("lesson_content", {
  id: serial("id").primaryKey(),
  pathId: integer("path_id").notNull(),
  topic: text("topic").notNull(),
  subject: text("subject").notNull(),
  difficulty: integer("difficulty").default(1),
  content: json("content").notNull(), // Stores lesson structure, questions, etc.
  adaptiveElements: json("adaptive_elements"), // AI-driven adaptations
  estimatedDuration: integer("estimated_duration").default(15), // minutes
  requiredLevel: integer("required_level").default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relationship tables for linking users
export const studentParentRelationships = pgTable("student_parent_relationships", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  parentId: integer("parent_id").notNull(),
  relationshipType: text("relationship_type").default("primary"), // 'primary', 'secondary', 'guardian'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const studentTeacherRelationships = pgTable("student_teacher_relationships", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  subject: text("subject"), // Optional: specific subject taught
  gradeLevel: text("grade_level"), // Optional: specific grade level
  relationshipType: text("relationship_type").default("primary"), // 'primary', 'secondary', 'tutor'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const parentTeacherRelationships = pgTable("parent_teacher_relationships", {
  id: serial("id").primaryKey(),
  parentId: integer("parent_id").notNull(),
  teacherId: integer("teacher_id").notNull(),
  studentId: integer("student_id").notNull(), // The student connecting parent and teacher
  relationshipType: text("relationship_type").default("academic"), // 'academic', 'communication', 'conference'
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  teachingSubjects: true,
  assignedGrades: true,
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
  classCode: true,
  students: true,
  schedule: true,
  maxStudents: true,
  isActive: true,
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
  classId: true,
  subject: true,
  content: true,
  type: true,
});

export const insertAiInteractionSchema = createInsertSchema(aiInteractions).pick({
  studentId: true,
  question: true,
  response: true,
  subject: true,
});

export const insertGeneratedContentSchema = createInsertSchema(generatedContent).pick({
  teacherId: true,
  type: true,
  title: true,
  subject: true,
  gradeLevel: true,
  content: true,
});

export const insertClassEnrollmentSchema = createInsertSchema(classEnrollments).pick({
  classId: true,
  studentId: true,
});

export const insertUserCurrencySchema = createInsertSchema(userCurrency).pick({
  userId: true,
  eduCoins: true,
  gems: true,
  streak: true,
  hearts: true,
  level: true,
  xp: true,
  totalXp: true,
});

export const insertShopItemSchema = createInsertSchema(shopItems).pick({
  name: true,
  description: true,
  category: true,
  price: true,
  currency: true,
  itemData: true,
  isActive: true,
});

export const insertUserInventorySchema = createInsertSchema(userInventory).pick({
  userId: true,
  shopItemId: true,
  isActive: true,
  expiresAt: true,
});

export const insertUserAvatarSchema = createInsertSchema(userAvatar).pick({
  userId: true,
  avatarData: true,
});

export const insertLessonContentSchema = createInsertSchema(lessonContent).pick({
  pathId: true,
  topic: true,
  subject: true,
  difficulty: true,
  content: true,
  adaptiveElements: true,
  estimatedDuration: true,
  requiredLevel: true,
});

// Relationship insert schemas
export const insertStudentParentRelationshipSchema = createInsertSchema(studentParentRelationships).pick({
  studentId: true,
  parentId: true,
  relationshipType: true,
  isActive: true,
});

export const insertStudentTeacherRelationshipSchema = createInsertSchema(studentTeacherRelationships).pick({
  studentId: true,
  teacherId: true,
  subject: true,
  gradeLevel: true,
  relationshipType: true,
  isActive: true,
});

export const insertParentTeacherRelationshipSchema = createInsertSchema(parentTeacherRelationships).pick({
  parentId: true,
  teacherId: true,
  studentId: true,
  relationshipType: true,
  isActive: true,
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
export type InsertAiInteraction = z.infer<typeof insertAiInteractionSchema>;
export type AiInteraction = typeof aiInteractions.$inferSelect;
export type InsertGeneratedContent = z.infer<typeof insertGeneratedContentSchema>;
export type GeneratedContent = typeof generatedContent.$inferSelect;
export type InsertClassEnrollment = z.infer<typeof insertClassEnrollmentSchema>;
export type ClassEnrollment = typeof classEnrollments.$inferSelect;
export type InsertUserCurrency = z.infer<typeof insertUserCurrencySchema>;
export type UserCurrency = typeof userCurrency.$inferSelect;
export type InsertShopItem = z.infer<typeof insertShopItemSchema>;
export type ShopItem = typeof shopItems.$inferSelect;
export type InsertUserInventory = z.infer<typeof insertUserInventorySchema>;
export type UserInventory = typeof userInventory.$inferSelect;
export type InsertUserAvatar = z.infer<typeof insertUserAvatarSchema>;
export type UserAvatar = typeof userAvatar.$inferSelect;
export type InsertLessonContent = z.infer<typeof insertLessonContentSchema>;
export type LessonContent = typeof lessonContent.$inferSelect;

// Relationship types
export type InsertStudentParentRelationship = z.infer<typeof insertStudentParentRelationshipSchema>;
export type StudentParentRelationship = typeof studentParentRelationships.$inferSelect;
export type InsertStudentTeacherRelationship = z.infer<typeof insertStudentTeacherRelationshipSchema>;
export type StudentTeacherRelationship = typeof studentTeacherRelationships.$inferSelect;
export type InsertParentTeacherRelationship = z.infer<typeof insertParentTeacherRelationshipSchema>;
export type ParentTeacherRelationship = typeof parentTeacherRelationships.$inferSelect;
