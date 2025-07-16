-- Enhanced Daily Challenge Database Migration
-- This script creates the necessary tables for the daily challenge feature with 10 specific challenge types

-- Table: daily_challenges (Enhanced)
CREATE TABLE IF NOT EXISTS daily_challenges (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(255) NOT NULL,
    challenge_id INTEGER NOT NULL,
    date DATE NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    edu_coins_earned INTEGER DEFAULT 0,
    subject VARCHAR(100) NOT NULL,
    challenge_type VARCHAR(50) NOT NULL CHECK (challenge_type IN (
        'math_equation_sprint',
        'science_experiment_quiz',
        'ela_story_builder',
        'social_studies_map_quest',
        'math_geometry_challenge',
        'science_hypothesis_tester',
        'ela_vocabulary_match',
        'social_studies_timeline_sort',
        'math_word_problem_solver',
        'science_lab_simulation'
    )),
    content JSONB NOT NULL,
    status VARCHAR(16) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired')),
    google_classroom_synced BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, date)
);

-- Table: challenge_completions (Enhanced)
CREATE TABLE IF NOT EXISTS challenge_completions (
    id SERIAL PRIMARY KEY,
    challenge_id INTEGER NOT NULL REFERENCES daily_challenges(id) ON DELETE CASCADE,
    student_id VARCHAR(255) NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
    reward_claimed BOOLEAN DEFAULT FALSE,
    edu_coins_earned INTEGER DEFAULT 0,
    answers JSONB,
    google_classroom_submission_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: educoins (Enhanced)
CREATE TABLE IF NOT EXISTS educoins (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(255) UNIQUE NOT NULL,
    balance INTEGER DEFAULT 0 CHECK (balance >= 0),
    total_earned INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: challenge_streaks (Enhanced)
CREATE TABLE IF NOT EXISTS challenge_streaks (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(255) UNIQUE NOT NULL,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_completion_date DATE,
    total_challenges_completed INTEGER DEFAULT 0,
    average_score DECIMAL(5,2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: student_challenge_preferences
CREATE TABLE IF NOT EXISTS student_challenge_preferences (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(255) UNIQUE NOT NULL,
    preferred_subjects TEXT[] DEFAULT '{}',
    preferred_difficulty VARCHAR(10) DEFAULT 'medium' CHECK (preferred_difficulty IN ('easy', 'medium', 'hard')),
    preferred_types TEXT[] DEFAULT '{}',
    recent_challenges INTEGER[] DEFAULT '{}',
    performance_by_subject JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: google_classroom_integration
CREATE TABLE IF NOT EXISTS google_classroom_integration (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(255) UNIQUE NOT NULL,
    google_classroom_id VARCHAR(255),
    access_token TEXT,
    refresh_token TEXT,
    connected BOOLEAN DEFAULT FALSE,
    last_sync_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_daily_challenges_student_date ON daily_challenges(student_id, date);
CREATE INDEX IF NOT EXISTS idx_daily_challenges_type ON daily_challenges(challenge_type);
CREATE INDEX IF NOT EXISTS idx_daily_challenges_subject ON daily_challenges(subject);
CREATE INDEX IF NOT EXISTS idx_challenge_completions_student ON challenge_completions(student_id);
CREATE INDEX IF NOT EXISTS idx_challenge_completions_challenge ON challenge_completions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_challenge_completions_date ON challenge_completions(completed_at);
CREATE INDEX IF NOT EXISTS idx_educoins_student ON educoins(student_id);
CREATE INDEX IF NOT EXISTS idx_challenge_streaks_student ON challenge_streaks(student_id);

-- Function to update challenge streak (Enhanced)
CREATE OR REPLACE FUNCTION update_challenge_streak()
RETURNS TRIGGER AS $$
DECLARE
    current_streak_val INTEGER;
    longest_streak_val INTEGER;
    total_completed INTEGER;
    avg_score DECIMAL(5,2);
BEGIN
    -- Get current streak info
    SELECT current_streak, longest_streak, total_challenges_completed, average_score
    INTO current_streak_val, longest_streak_val, total_completed, avg_score
    FROM challenge_streaks 
    WHERE student_id = NEW.student_id;
    
    -- Calculate new streak
    IF challenge_streaks.last_completion_date = NEW.completed_at::DATE - INTERVAL '1 day' THEN
        current_streak_val := current_streak_val + 1;
    ELSE
        current_streak_val := 1;
    END IF;
    
    -- Update longest streak
    longest_streak_val := GREATEST(longest_streak_val, current_streak_val);
    
    -- Update total completed and average score
    total_completed := total_completed + 1;
    avg_score := ((avg_score * (total_completed - 1)) + NEW.score) / total_completed;
    
    INSERT INTO challenge_streaks (student_id, current_streak, longest_streak, last_completion_date, total_challenges_completed, average_score)
    VALUES (NEW.student_id, current_streak_val, longest_streak_val, NEW.completed_at::DATE, total_completed, avg_score)
    ON CONFLICT (student_id) DO UPDATE SET
        current_streak = current_streak_val,
        longest_streak = longest_streak_val,
        last_completion_date = NEW.completed_at::DATE,
        total_challenges_completed = total_completed,
        average_score = avg_score,
        updated_at = CURRENT_TIMESTAMP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update streak when challenge is completed
CREATE TRIGGER trigger_update_challenge_streak
    AFTER INSERT ON challenge_completions
    FOR EACH ROW
    EXECUTE FUNCTION update_challenge_streak();

-- Function to award EduCoins (Enhanced)
CREATE OR REPLACE FUNCTION award_educoins(student_id_param VARCHAR(255), amount INTEGER)
RETURNS INTEGER AS $$
DECLARE
    new_balance INTEGER;
    new_total_earned INTEGER;
BEGIN
    INSERT INTO educoins (student_id, balance, total_earned)
    VALUES (student_id_param, amount, amount)
    ON CONFLICT (student_id) DO UPDATE SET
        balance = educoins.balance + amount,
        total_earned = educoins.total_earned + amount,
        updated_at = CURRENT_TIMESTAMP
    RETURNING balance, total_earned INTO new_balance, new_total_earned;
    
    RETURN new_balance;
END;
$$ LANGUAGE plpgsql;

-- Function to check challenge randomization (no repeats within 3 days)
CREATE OR REPLACE FUNCTION check_challenge_randomization(student_id_param VARCHAR(255), challenge_type_param VARCHAR(50))
RETURNS BOOLEAN AS $$
DECLARE
    recent_count INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO recent_count
    FROM daily_challenges
    WHERE student_id = student_id_param 
    AND challenge_type = challenge_type_param
    AND date >= CURRENT_DATE - INTERVAL '3 days';
    
    RETURN recent_count = 0;
END;
$$ LANGUAGE plpgsql;

-- Function to get student performance for AI generation
CREATE OR REPLACE FUNCTION get_student_performance(student_id_param VARCHAR(255))
RETURNS JSONB AS $$
DECLARE
    performance_data JSONB;
    streak_info RECORD;
    recent_scores INTEGER[];
    preferred_subjects TEXT[];
BEGIN
    -- Get streak information
    SELECT current_streak, longest_streak, average_score, total_challenges_completed
    INTO streak_info
    FROM challenge_streaks
    WHERE student_id = student_id_param;
    
    -- Get recent scores
    SELECT ARRAY_AGG(score ORDER BY completed_at DESC)
    INTO recent_scores
    FROM challenge_completions
    WHERE student_id = student_id_param
    AND completed_at >= CURRENT_DATE - INTERVAL '7 days';
    
    -- Get preferred subjects
    SELECT preferred_subjects
    INTO preferred_subjects
    FROM student_challenge_preferences
    WHERE student_id = student_id_param;
    
    performance_data := jsonb_build_object(
        'currentStreak', COALESCE(streak_info.current_streak, 0),
        'longestStreak', COALESCE(streak_info.longest_streak, 0),
        'averageScore', COALESCE(streak_info.average_score, 0),
        'totalChallenges', COALESCE(streak_info.total_challenges_completed, 0),
        'recentScores', COALESCE(recent_scores, '{}'),
        'preferredSubjects', COALESCE(preferred_subjects, '{}')
    );
    
    RETURN performance_data;
END;
$$ LANGUAGE plpgsql;

-- Sample data for testing
INSERT INTO educoins (student_id, balance, total_earned) VALUES ('1', 150, 200) ON CONFLICT DO NOTHING;
INSERT INTO challenge_streaks (student_id, current_streak, longest_streak, total_challenges_completed, average_score) 
VALUES ('1', 3, 5, 12, 85.5) ON CONFLICT DO NOTHING;
INSERT INTO student_challenge_preferences (student_id, preferred_subjects, preferred_difficulty, preferred_types) 
VALUES ('1', ARRAY['Mathematics', 'Science'], 'medium', ARRAY['math_equation_sprint', 'science_experiment_quiz']) ON CONFLICT DO NOTHING; 