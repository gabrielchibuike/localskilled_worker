-- Enable spatial support (for geo queries)
-- For MySQL: Use POINT type with spatial index
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40101 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40101 SET TIME_ZONE='+00:00' */;
-- ========================================
-- 1. USERS (Base table for all users)
-- ========================================
CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    public_id CHAR(36) UNIQUE DEFAULT (UUID()),
    email VARCHAR(191) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('customer', 'worker', 'admin') NOT NULL DEFAULT 'customer',
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role (role)
); 
-- ========================================
-- 2. CUSTOMER PROFILES
-- ========================================
CREATE TABLE IF NOT EXISTS customer_profiles (
    user_id BIGINT PRIMARY KEY,
    full_name VARCHAR(255),
    avatar_url VARCHAR(512),
    location POINT NOT NULL, -- (lat, lng)
    address TEXT,
    preferred_categories JSON, -- e.g., ["plumbing", "electrical"]
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    SPATIAL INDEX idx_location (location)
);
-- ========================================
-- 3. WORKER PROFILES
-- ========================================
CREATE TABLE IF NOT EXISTS worker_profiles (
    user_id BIGINT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(512),
    bio TEXT,
    experience_years INT,
    hourly_rate DECIMAL(10,2),
    service_radius_km DECIMAL(5,2) DEFAULT 10.0,
    location POINT NOT NULL,
    address TEXT,
    verification_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    verified_at DATETIME NULL,
    is_featured BOOLEAN DEFAULT FALSE,
    featured_until DATETIME NULL,
    average_rating DECIMAL(3,2) DEFAULT 0.0,
    total_jobs_completed INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    SPATIAL INDEX idx_location (location),
    INDEX idx_rating (average_rating),
    INDEX idx_featured (is_featured)
);
-- ========================================
-- 4. SKILLS & CATEGORIES
-- ========================================
CREATE TABLE IF NOT EXISTS skill_categories (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) UNIQUE NOT NULL, -- e.g., "Plumbing", "Tailoring"
    icon_url VARCHAR(512),
    is_active BOOLEAN DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS worker_skills (
    worker_id BIGINT,
    skill_id BIGINT,
    price_per_hour DECIMAL(10,2),
    description TEXT,
    PRIMARY KEY (worker_id, skill_id),
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skill_categories(id) ON DELETE CASCADE
);
-- ========================================
-- 5. WORKER DOCUMENTS (Verification)
-- ========================================
CREATE TABLE IF NOT EXISTS worker_documents (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    worker_id BIGINT,
    type ENUM('id_card', 'certificate', 'license', 'photo') NOT NULL,
    file_url VARCHAR(512) NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    verified BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id) ON DELETE CASCADE
);
-- ========================================
-- 6. PORTFOLIO (Worker Past Work)
-- ========================================
CREATE TABLE IF NOT EXISTS worker_portfolio (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    worker_id BIGINT,
    title VARCHAR(255),
    description TEXT,
    image_url VARCHAR(512) NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id) ON DELETE CASCADE
);
-- ========================================
-- 7. JOBS
-- ========================================
CREATE TABLE IF NOT EXISTS jobs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customer_id BIGINT,
    skill_id BIGINT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    budget DECIMAL(10,2),
    location POINT NOT NULL,
    address TEXT,
    preferred_time DATETIME,
    status ENUM('open', 'assigned', 'in_progress', 'completed', 'cancelled') DEFAULT 'open',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME NULL,
    FOREIGN KEY (customer_id) REFERENCES customer_profiles(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skill_categories(id),
    SPATIAL INDEX idx_location (location),
    INDEX idx_status (status)
);
-- ========================================
-- 8. BOOKINGS (Confirmed Jobs)
-- ========================================
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    job_id BIGINT UNIQUE,
    worker_id BIGINT,
    scheduled_start DATETIME NOT NULL,
    scheduled_end DATETIME,
    final_amount DECIMAL(10,2),
    platform_commission DECIMAL(10,2) DEFAULT 0.0,
    worker_payout DECIMAL(10,2),
    status ENUM('confirmed', 'ongoing', 'completed', 'cancelled') DEFAULT 'confirmed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME NULL,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id),
    UNIQUE (job_id)
);
-- ========================================
-- 9. PAYMENTS
-- ========================================
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_id BIGINT,
    customer_id BIGINT,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'NGN',
    stripe_payment_intent_id VARCHAR(255),
    status ENUM('pending', 'succeeded', 'failed', 'refunded') DEFAULT 'pending',
    paid_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customer_profiles(user_id)
);
-- ========================================
-- 10. REVIEWS
-- ========================================
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_id BIGINT,
    reviewer_id BIGINT, -- customer
    worker_id BIGINT,
    rating_quality TINYINT CHECK (rating_quality BETWEEN 1 AND 5),
    rating_timeliness TINYINT CHECK (rating_timeliness BETWEEN 1 AND 5),
    rating_professionalism TINYINT CHECK (rating_professionalism BETWEEN 1 AND 5),
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    FOREIGN KEY (reviewer_id) REFERENCES customer_profiles(user_id),
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id),
    UNIQUE (booking_id) -- One review per booking
);
-- ========================================
-- 11. CHAT & MESSAGES
-- ========================================
CREATE TABLE IF NOT EXISTS conversations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    job_id BIGINT NULL,
    customer_id BIGINT,
    worker_id BIGINT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customer_profiles(user_id),
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id),
    UNIQUE (job_id)
);
CREATE TABLE IF NOT EXISTS messages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    conversation_id BIGINT,
    sender_id BIGINT,
    message_text TEXT,
    image_url VARCHAR(512),
    is_read BOOLEAN DEFAULT FALSE,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id)
);
-- ========================================
-- 12. SUBSCRIPTIONS & FEATURED
-- ========================================
CREATE TABLE IF NOT EXISTS subscription_plans (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100), -- e.g., "Verified Pro"
    price_monthly DECIMAL(10,2),
    price_yearly DECIMAL(10,2),
    benefits JSON
);
CREATE TABLE IF NOT EXISTS worker_subscriptions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    worker_id BIGINT,
    plan_id BIGINT,
    stripe_subscription_id VARCHAR(255),
    status ENUM('active', 'canceled', 'past_due') DEFAULT 'active',
    current_period_end DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id),
    FOREIGN KEY (plan_id) REFERENCES subscription_plans(id)
);
CREATE TABLE IF NOT EXISTS featured_listings (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    worker_id BIGINT,
    amount_paid DECIMAL(10,2),
    duration_days INT,
    starts_at DATETIME,
    ends_at DATETIME,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (worker_id) REFERENCES worker_profiles(user_id)
);
 