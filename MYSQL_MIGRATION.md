# MySQL branch

This branch converts the database from PostgreSQL to MySQL (Hostinger shared hosting).

Changes: prisma provider = mysql, `secondaryKeywords` String[] -> Json?, removed `mode: 'insensitive'` (MySQL is case-insensitive by default), removed old Postgres migrations.

Setup:
1. Create a MySQL database in hPanel and set `DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DBNAME` in `.env.local` (and on the host).
2. Create tables: `npx prisma migrate dev --name init` (local) then commit `prisma/migrations`, or `npx prisma db push` for a quick start.
3. Seed admin: `npm run db:seed`
4. `npm run build` && `npm start`
