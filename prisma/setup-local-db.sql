-- One-time local setup: run as MySQL root
--   mysql -u root -p < prisma/setup-local-db.sql
-- Matches DATABASE_URL in .env.example (mysql://brixel:brixel@localhost:3306/brixelhost)

CREATE DATABASE IF NOT EXISTS brixelhost CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'brixel'@'localhost' IDENTIFIED BY 'brixel';
ALTER USER 'brixel'@'localhost' IDENTIFIED BY 'brixel';
GRANT ALL PRIVILEGES ON brixelhost.* TO 'brixel'@'localhost';
-- Prisma needs to create a temporary "shadow" database for `prisma migrate dev`
GRANT CREATE, DROP ON *.* TO 'brixel'@'localhost';
FLUSH PRIVILEGES;
