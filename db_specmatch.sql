ALTER TABLE inventaris_aset 
ADD COLUMN user_email VARCHAR(150) NOT NULL DEFAULT 'public@specmatch.id' AFTER id,
ADD COLUMN user_name VARCHAR(100) NULL AFTER user_email;

CREATE INDEX idx_inventaris_user_email ON inventaris_aset(user_email);