DROP TABLE IF EXISTS f204_upload_cleanup_tasks CASCADE;
DROP TABLE IF EXISTS f204_upload_quotas CASCADE;
ALTER TABLE f202_upload_sessions DROP COLUMN IF EXISTS quota_released_at;
