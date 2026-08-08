-- ============================================
-- 时光告别平台 - 数据库初始化脚本
-- MySQL 8.0+
-- ============================================

CREATE DATABASE IF NOT EXISTS timefarewell
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE timefarewell;

-- ============================================
-- 1. 用户表
-- ============================================
CREATE TABLE IF NOT EXISTS `user` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `openid`       VARCHAR(64)   NOT NULL COMMENT '微信 openid',
  `unionid`      VARCHAR(64)   DEFAULT NULL COMMENT '微信 unionid',
  `nickname`     VARCHAR(64)   DEFAULT NULL COMMENT '昵称',
  `avatar_url`   VARCHAR(512)  DEFAULT NULL COMMENT '头像 URL',
  `phone`        VARCHAR(20)   DEFAULT NULL COMMENT '手机号',
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted`      TINYINT       NOT NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ============================================
-- 2. 逝者档案表
-- ============================================
CREATE TABLE IF NOT EXISTS `deceased` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `creator_id`   BIGINT        NOT NULL COMMENT '创建者',
  `name`         VARCHAR(64)   NOT NULL COMMENT '姓名',
  `avatar_url`   VARCHAR(512)  DEFAULT NULL COMMENT '头像/照片',
  `birth_date`   DATE          DEFAULT NULL COMMENT '出生日期',
  `death_date`   DATE          DEFAULT NULL COMMENT '逝世日期',
  `biography`    TEXT          DEFAULT NULL COMMENT '生平简介',
  `relation_tag` VARCHAR(32)   DEFAULT NULL COMMENT '关系标签',
  `visibility`   VARCHAR(16)   NOT NULL DEFAULT 'family' COMMENT '可见性: public/family',
  `cover_url`    VARCHAR(512)  DEFAULT NULL COMMENT '封面图',
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted`      TINYINT       NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_creator` (`creator_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='逝者档案';

-- ============================================
-- 3. 家属关联表（多人协作权限）
-- ============================================
CREATE TABLE IF NOT EXISTS `family_member` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `deceased_id`  BIGINT        NOT NULL,
  `user_id`      BIGINT        NOT NULL,
  `role`         VARCHAR(16)   NOT NULL DEFAULT 'member' COMMENT '角色: creator/member',
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_deceased_user` (`deceased_id`, `user_id`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='家属关联表';

-- ============================================
-- 4. 记忆内容表（时光记忆墙）
-- ============================================
CREATE TABLE IF NOT EXISTS `memory` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `deceased_id`  BIGINT        NOT NULL,
  `user_id`      BIGINT        NOT NULL COMMENT '上传者',
  `type`         VARCHAR(16)   NOT NULL COMMENT 'photo/voice/video/text',
  `media_urls`   TEXT          DEFAULT NULL COMMENT '媒体 URL（多文件逗号分隔）',
  `content`      TEXT          DEFAULT NULL COMMENT '文字内容',
  `memory_date`  DATE          DEFAULT NULL COMMENT '记忆发生日期',
  `title`        VARCHAR(128)  DEFAULT NULL COMMENT '标题',
  `sort_order`   INT           DEFAULT 0 COMMENT '排序权重',
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted`      TINYINT       NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_deceased` (`deceased_id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_memory_date` (`memory_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='记忆内容';

-- ============================================
-- 5. 时光胶囊表
-- ============================================
CREATE TABLE IF NOT EXISTS `time_capsule` (
  `id`                BIGINT        NOT NULL AUTO_INCREMENT,
  `creator_id`        BIGINT        NOT NULL,
  `deceased_id`       BIGINT        DEFAULT NULL,
  `type`              VARCHAR(16)   NOT NULL COMMENT 'voice/video',
  `media_url`         VARCHAR(512)  NOT NULL,
  `cover_url`         VARCHAR(512)  DEFAULT NULL,
  `title`             VARCHAR(128)  DEFAULT NULL,
  `message`           TEXT          DEFAULT NULL COMMENT '文字附言',
  `trigger_rule`      VARCHAR(32)   NOT NULL COMMENT 'birthday/death_anniversary/spring_festival/mid_autumn/custom',
  `custom_date`       VARCHAR(32)   DEFAULT NULL COMMENT '自定义日期 MM-DD',
  `repeat_type`       VARCHAR(16)   NOT NULL DEFAULT 'yearly' COMMENT 'yearly/once',
  `next_trigger_date` DATE          NOT NULL COMMENT '下次推送日期',
  `delivery_count`    INT           DEFAULT 0,
  `status`            VARCHAR(16)   NOT NULL DEFAULT 'pending' COMMENT 'pending/delivered/expired',
  `enabled`           TINYINT       NOT NULL DEFAULT 1,
  `created_at`        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted`           TINYINT       NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_creator` (`creator_id`),
  KEY `idx_next_trigger` (`next_trigger_date`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='时光胶囊';

-- ============================================
-- 6. 胶囊收件人表
-- ============================================
CREATE TABLE IF NOT EXISTS `capsule_recipient` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `capsule_id`   BIGINT        NOT NULL,
  `user_id`      BIGINT        NOT NULL,
  `is_read`      TINYINT       NOT NULL DEFAULT 0,
  `read_at`      DATETIME      DEFAULT NULL,
  `reply`        TEXT          DEFAULT NULL COMMENT '家属回应',
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_capsule_user` (`capsule_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='胶囊收件人';

-- ============================================
-- 7. 留言互动表
-- ============================================
CREATE TABLE IF NOT EXISTS `comment` (
  `id`           BIGINT        NOT NULL AUTO_INCREMENT,
  `target_type`  VARCHAR(16)   NOT NULL COMMENT 'memory/capsule',
  `target_id`    BIGINT        NOT NULL,
  `user_id`      BIGINT        NOT NULL,
  `parent_id`    BIGINT        DEFAULT NULL COMMENT '回复目标评论ID',
  `content`      VARCHAR(1024) NOT NULL,
  `created_at`   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `deleted`      TINYINT       NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_target` (`target_type`, `target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='留言互动';

-- ============================================
-- 8. 纪念订单表
-- ============================================
CREATE TABLE IF NOT EXISTS `memorial_order` (
  `id`                 BIGINT        NOT NULL AUTO_INCREMENT,
  `user_id`            BIGINT        NOT NULL,
  `deceased_id`        BIGINT        DEFAULT NULL,
  `order_type`         VARCHAR(16)   NOT NULL COMMENT 'book/card',
  `order_no`           VARCHAR(32)   NOT NULL,
  `amount`             DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `status`             VARCHAR(16)   NOT NULL DEFAULT 'pending',
  `layout_data`        JSON          DEFAULT NULL COMMENT '排版数据',
  `receiver_name`      VARCHAR(32)   DEFAULT NULL,
  `receiver_phone`     VARCHAR(20)   DEFAULT NULL,
  `receiver_address`   VARCHAR(256)  DEFAULT NULL,
  `logistics_company`  VARCHAR(32)   DEFAULT NULL,
  `logistics_no`       VARCHAR(64)   DEFAULT NULL,
  `created_at`         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`         DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted`            TINYINT       NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='纪念订单';
