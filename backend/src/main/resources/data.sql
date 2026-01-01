-- Generate one UUID for both USER and ADMIN, but insert only if not exists
WITH ids AS (
    SELECT gen_random_uuid() AS uid
),
     user_exists AS (
         SELECT 1 FROM users WHERE username = 'admin@railway.com'
     ),
     user_insert AS (
         INSERT INTO users (
                            id, username, password, phone, role,
                            consecutive_fail_attempt, name, account_status
             )
             SELECT
                 uid,
                 'admin@railway.com',
                 '$2a$10$5ecuLHDVgCG2mSFf/NwyguwW/cCCUyZ36tiAoPsKRHQQnDk3xQ5Tu', -- srijudoesnotforgethispass
                 '0000000000',
                 'ADMIN',
                 0,
                 'System Administrator',
                 'ACTIVE'
             FROM ids
             WHERE NOT EXISTS (SELECT 1 FROM user_exists)
             RETURNING id
     )
INSERT INTO admin (users_id)
SELECT id FROM user_insert;
