-- WarmBye v1.3 安全加固与心理评估模块增量迁移脚本（只增不删，兼容已有生产数据）

-- 1. 用户表补充角色字段（普通用户 user / 课题组后台研究人员 admin）
SET @col_exists := (
  SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user' AND COLUMN_NAME = 'role'
);
SET @sql_add_role := IF(@col_exists = 0,
  'ALTER TABLE `user` ADD COLUMN `role` VARCHAR(16) NOT NULL DEFAULT ''user'' AFTER `password_hash`',
  'SELECT 1');
PREPARE stmt FROM @sql_add_role;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. 受保护私密媒体元数据表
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

-- 3. 心理评估记录表（得分与结论仅课题组后台管理员可读，绝不向普通用户前台返回）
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

-- 4. 初始化课题组后台研究测试账号：13900000000 / 123456（密码与体验账号一致，role=admin）
INSERT INTO `user` (openid, nickname, phone, password_hash, role)
VALUES ('admin-researcher', '课题组研究员', '13900000000', '$2a$10$6IJs6Bj6hSYcdLHPSdt.EOFKY8XA/FFtLPI/rxqOafN2QBe2ptDhG', 'admin')
ON DUPLICATE KEY UPDATE role = 'admin', deleted = 0;
