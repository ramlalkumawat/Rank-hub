# Deployment & Operations Guide — RankHub

> **Cost & Approval Rule:** Do **not** provision paid cloud resources or deploy to production without **Ramlal's explicit approval**.

## 1. Local Development
```bash
docker compose up -d postgres redis minio
pnpm install
pnpm --filter @rankhub/api prisma:generate
pnpm --filter @rankhub/api prisma:migrate
pnpm --filter @rankhub/api prisma:seed
pnpm dev
```

## 2. Production Topology (Planned AWS + Cloudflare)
- **Edge:** Cloudflare DNS, CDN (public SSR/ISR + static assets only; bypass authenticated API/student HTML), WAF, DDoS protection.
- **Web (`apps/web`):** Containerized Next.js standalone server behind ALB/ECS or managed Node hosting.
- **API (`apps/api`):** Stateless NestJS container (`node dist/main.js`) horizontally scaled behind ALB with `/api/v1/health/live` and `/api/v1/health/ready`.
- **Workers (`apps/api`):** Dedicated BullMQ worker container (`node dist/worker.js`) from same Docker image.
- **Database:** AWS RDS PostgreSQL 16 (Multi-AZ for production, encrypted at rest, automated snapshots + PITR) behind RDS Proxy / PgBouncer.
- **Cache/Queues:** AWS ElastiCache Redis 7.
- **Storage:** AWS S3 private buckets + presigned URLs.
- **Observability:** Sentry + structured JSON logs (`pino`) + Prometheus/Grafana metrics.

## 3. Database Backup & Rollback Procedure
- **Migrations:** Versioned `prisma migrate deploy` only (never `db push` in production). Use expand-and-contract migrations for zero-downtime compatibility.
- **Backups:** Daily automated snapshots + WAL archiving (target RPO ≤ 5 min, RTO ≤ 60 min).
- **Restore Verification:** Perform periodic restore drill onto an isolated staging DB and verify schema, row counts, and sample attempt integrity.
- **Rollback:** Keep previous immutable Docker image tag ready; roll back ECS/service deployment on failed health gate. Only revert DB migrations using tested forward-fix scripts or snapshot restore.
