-- Generate one UUID for both USER and ADMIN
WITH ids AS (
    SELECT gen_random_uuid() AS uid
),
     user_insert AS (
INSERT INTO users (
    id, username, password, phone, role,
    consecutive_fail_attempt, name, account_status
)
SELECT
    uid,
    'admin@railway.com',
    '$2a$10$pdz5P4i06S/fLfF7jGYUNewb0pfm9N6VayVIW/KFoQaJO9i5/SQFC',  -- bcrypt(Admin@123)
    '0000000000',
    'ADMIN',
    0,
    'System Administrator',
    'ACTIVE'
FROM ids
         RETURNING id
)
INSERT INTO admins (id, user_id)
SELECT id, id
FROM user_insert;