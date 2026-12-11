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
  role VARCHAR(16) NOT NULL DEFAULT 'user',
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

CREATE TABLE IF NOT EXISTS media_asset (
  id BIGINT NOT NULL AUTO_INCREMENT,
  owner_id BIGINT NOT NULL,
  purpose VARCHAR(16) NOT NULL,
  resource_id BIGINT DEFAULT NULL,
  relative_path VARCHAR(255) NOT NULL,
  content_type VARCHAR(64) NOT NULL,
  original_name VARCHAR(255) DEFAULT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_media_owner (owner_id),
  KEY idx_media_resource (purpose, resource_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='受保护私密媒体元数据';

CREATE TABLE IF NOT EXISTS psych_assessment (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  scale_code VARCHAR(32) NOT NULL COMMENT '量表编码：SAS / SCL90',
  stage VARCHAR(32) NOT NULL DEFAULT 'routine' COMMENT '测评阶段：pre-前测 / post-后测 / routine-日常',
  answers_json TEXT NOT NULL COMMENT '原始作答数组 JSON',
  raw_score INT NOT NULL COMMENT '原始总分（仅后台可见）',
  standard_score DECIMAL(6,2) NOT NULL COMMENT '标准分或总均分（仅后台可见）',
  subscale_json TEXT DEFAULT NULL COMMENT '维度/因子分明细 JSON（仅后台可见）',
  risk_level VARCHAR(16) NOT NULL DEFAULT 'normal' COMMENT '风险分级：normal/mild/moderate/high（仅后台可见）',
  clinical_summary VARCHAR(512) NOT NULL COMMENT '科研评估参考结论（仅后台可见）',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_assessment_user (user_id, created_at),
  KEY idx_assessment_scale_risk (scale_code, risk_level, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='心理评估后台科研记录';

-- 普通用户测试账号：13800000000 / 123456
INSERT INTO `user` (openid, nickname, phone, password_hash, role)
VALUES ('demo-web-user', '时光旅人', '13800000000', '$2a$10$6IJs6Bj6hSYcdLHPSdt.EOFKY8XA/FFtLPI/rxqOafN2QBe2ptDhG', 'user')
ON DUPLICATE KEY UPDATE nickname = VALUES(nickname), password_hash = VALUES(password_hash), deleted = 0;

-- 课题组后台研究账号：13900000000 / 123456（可查看心理评估得分与结论）
INSERT INTO `user` (openid, nickname, phone, password_hash, role)
VALUES ('admin-researcher', '课题组研究员', '13900000000', '$2a$10$6IJs6Bj6hSYcdLHPSdt.EOFKY8XA/FFtLPI/rxqOafN2QBe2ptDhG', 'admin')
ON DUPLICATE KEY UPDATE nickname = VALUES(nickname), password_hash = VALUES(password_hash), role = 'admin', deleted = 0;
