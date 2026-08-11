ALTER TABLE deceased ADD COLUMN invite_code VARCHAR(16) DEFAULT NULL;
ALTER TABLE deceased ADD UNIQUE KEY uk_deceased_invite_code (invite_code);
