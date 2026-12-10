USE tantu_tailoring;

SET @phone_column_exists = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'users'
    AND column_name = 'phone'
);
SET @add_phone_column = IF(
  @phone_column_exists = 0,
  'ALTER TABLE users ADD COLUMN phone VARCHAR(30) DEFAULT NULL AFTER email',
  'SELECT 1'
);
PREPARE add_phone_column_stmt FROM @add_phone_column;
EXECUTE add_phone_column_stmt;
DEALLOCATE PREPARE add_phone_column_stmt;
