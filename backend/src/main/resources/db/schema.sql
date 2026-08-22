-- 时光告别后端初始化脚本（MySQL 8.0+）
-- 导入方式：mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS timefarewell DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE timefarewell;

CREATE TABLE IF NOT EXISTS `user` (
  id BIGINT NOT NULL AUTO_INCREMENT,
  openid VARCHAR(64) DEFAULT NULL,
  unionid VARCHAR(64) DEFAULT NULL,
  nickname VARCHAR(64) NOT NULL,
  avatar_url VARCHAR(512) DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  password_hash VARCHAR(100) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uk_openid (openid),
  UNIQUE KEY uk_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

CREATE TABLE IF NOT EXISTS deceased (
  id BIGINT NOT NULL AUTO_INCREMENT,
  creator_id BIGINT NOT NULL,
  name VARCHAR(64) NOT NULL,
  avatar_url VARCHAR(512) DEFAULT NULL,
  birth_date DATE DEFAULT NULL,
  death_date DATE DEFAULT NULL,
  biography TEXT DEFAULT NULL,
  relation_tag VARCHAR(32) DEFAULT NULL,
  visibility VARCHAR(16) NOT NULL DEFAULT 'family',
  cover_url VARCHAR(512) DEFAULT NULL,
  invite_code VARCHAR(16) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), UNIQUE KEY uk_deceased_invite_code (invite_code), KEY idx_deceased_creator (creator_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='纪念空间';

CREATE TABLE IF NOT EXISTS family_member (
  id BIGINT NOT NULL AUTO_INCREMENT,
  deceased_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  role VARCHAR(16) NOT NULL DEFAULT 'member',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uk_deceased_user (deceased_id, user_id), KEY idx_member_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='共忆空间成员';

CREATE TABLE IF NOT EXISTS memory (
  id BIGINT NOT NULL AUTO_INCREMENT,
  deceased_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  type VARCHAR(16) NOT NULL DEFAULT 'photo',
  media_urls TEXT DEFAULT NULL,
  content TEXT DEFAULT NULL,
  memory_date DATE DEFAULT NULL,
  title VARCHAR(128) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY idx_memory_deceased (deceased_id, memory_date), KEY idx_memory_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='记忆墙内容';

CREATE TABLE IF NOT EXISTS time_capsule (
  id BIGINT NOT NULL AUTO_INCREMENT,
  creator_id BIGINT NOT NULL,
  deceased_id BIGINT DEFAULT NULL,
  type VARCHAR(16) NOT NULL DEFAULT 'voice',
  media_url VARCHAR(512) DEFAULT NULL,
  cover_url VARCHAR(512) DEFAULT NULL,
  title VARCHAR(128) NOT NULL,
  message TEXT DEFAULT NULL,
  trigger_rule VARCHAR(32) NOT NULL DEFAULT 'custom',
  custom_date VARCHAR(32) DEFAULT NULL,
  repeat_type VARCHAR(16) NOT NULL DEFAULT 'once',
  next_trigger_date DATETIME NOT NULL,
  delivery_count INT NOT NULL DEFAULT 0,
  status VARCHAR(16) NOT NULL DEFAULT 'pending',
  enabled TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY idx_capsule_creator (creator_id), KEY idx_capsule_trigger (next_trigger_date, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='时光胶囊';

CREATE TABLE IF NOT EXISTS capsule_recipient (
  id BIGINT NOT NULL AUTO_INCREMENT,
  capsule_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  is_read TINYINT NOT NULL DEFAULT 0,
  read_at DATETIME DEFAULT NULL,
  reply TEXT DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), UNIQUE KEY uk_capsule_user (capsule_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='胶囊收件人';

CREATE TABLE IF NOT EXISTS comment (
  id BIGINT NOT NULL AUTO_INCREMENT,
  target_type VARCHAR(16) NOT NULL,
  target_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  parent_id BIGINT DEFAULT NULL,
  content VARCHAR(1024) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id), KEY idx_comment_target (target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='共忆留言';

-- 测试账号：13800000000 / 123456
-- BCrypt 哈希由 Spring Security BCryptPasswordEncoder 生成。
INSERT INTO `user` (openid, nickname, phone, password_hash)
VALUES ('demo-web-user', '时光旅人', '13800000000', '$2a$10$6IJs6Bj6hSYcdLHPSdt.EOFKY8XA/FFtLPI/rxqOafN2QBe2ptDhG')
ON DUPLICATE KEY UPDATE nickname = VALUES(nickname), password_hash = VALUES(password_hash), deleted = 0;
