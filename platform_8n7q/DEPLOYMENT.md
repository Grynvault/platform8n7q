# Deployment Guide - Platform 8 & 7/4

This guide covers deploying Platform 8 & 7/4 to production environments.

## 🚀 Quick Production Deployment

### Prerequisites

1. **Server Requirements**
   - 4+ CPU cores
   - 8GB+ RAM  
   - 100GB+ SSD storage
   - Ubuntu 20.04+ or Docker support

2. **External Services**
   - Twitter/X API Developer Account
   - Bitcoin data provider API keys (Hiro, UniSat, etc.)
   - Domain name and SSL certificate
   - SMTP service for notifications (optional)

### Step 1: Clone and Configure

```bash
# Clone repository
git clone https://github.com/your-org/platform-8-7-quarters.git
cd platform-8-7-quarters

# Copy and configure environment
cp .env.example .env.production
nano .env.production
```

### Step 2: Environment Configuration

```bash
# .env.production
NODE_ENV=production

# Database Configuration
DATABASE_URL=postgresql://platform874:SECURE_PASSWORD@postgres:5432/platform874_db
REDIS_URL=redis://redis:6379

# Security
JWT_SECRET=SECURE_RANDOM_JWT_SECRET_256_BITS_MIN
ADMIN_PASSWORD=SECURE_ADMIN_PASSWORD

# Twitter/X API
TWITTER_CLIENT_ID=your_twitter_client_id
TWITTER_CLIENT_SECRET=your_twitter_client_secret
TWITTER_BEARER_TOKEN=your_twitter_bearer_token

# Bitcoin Data Providers
HIRO_API_KEY=your_hiro_api_key
UNISAT_API_KEY=your_unisat_api_key
ORDISCAN_API_KEY=your_ordiscan_api_key
MAGIC_EDEN_API_KEY=your_magic_eden_api_key

# Application URLs
WEB_URL=https://your-domain.com
API_URL=https://api.your-domain.com

# Monitoring (Optional)
SENTRY_DSN=your_sentry_dsn
GRAFANA_URL=your_grafana_url
```

### Step 3: SSL and Reverse Proxy

```nginx
# /etc/nginx/sites-available/platform874
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/key.pem;
    
    # Web App
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # API
    location /api/ {
        proxy_pass http://localhost:3001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 4: Production Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: timescale/timescaledb:latest-pg15
    container_name: platform874-postgres
    environment:
      POSTGRES_USER: platform874
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: platform874_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U platform874"]
      interval: 30s
      timeout: 10s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: platform874-redis
    volumes:
      - redis_data:/data
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 30s
      timeout: 10s
      retries: 5

  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile.prod
    container_name: platform874-api
    ports:
      - "3001:3001"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://platform874:${POSTGRES_PASSWORD}@postgres:5432/platform874_db
      REDIS_URL: redis://redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    restart: unless-stopped

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile.prod
    container_name: platform874-web
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      NEXT_PUBLIC_API_URL: https://api.your-domain.com
    depends_on:
      - api
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### Step 5: Deploy

```bash
# Build and start production services
docker-compose -f docker-compose.prod.yml up -d

# Run database migrations
docker-compose -f docker-compose.prod.yml exec api npm run migrate:prod

# Seed initial data
docker-compose -f docker-compose.prod.yml exec api npm run seed

# Check services
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f
```

## 🔧 Advanced Configuration

### Database Optimization

```sql
-- PostgreSQL production tuning
-- /etc/postgresql/15/main/postgresql.conf

# Memory
shared_buffers = 2GB
work_mem = 16MB  
maintenance_work_mem = 256MB

# Checkpoints  
checkpoint_completion_target = 0.7
wal_buffers = 16MB

# TimescaleDB
shared_preload_libraries = 'timescaledb'
timescaledb.max_background_workers = 8
```

### Redis Configuration

```conf
# /etc/redis/redis.conf
maxmemory 1gb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

### Monitoring Setup

```yaml
# docker-compose.monitoring.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml
    restart: unless-stopped

  grafana:
    image: grafana/grafana:latest
    container_name: grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana_data:/var/lib/grafana
      - ./monitoring/grafana-dashboards:/etc/grafana/provisioning/dashboards
    restart: unless-stopped

volumes:
  grafana_data:
```

## 🔒 Security Checklist

### Application Security

- [ ] JWT secret is cryptographically random (256+ bits)
- [ ] Database passwords are strong and unique
- [ ] API rate limits are configured
- [ ] CORS origins are restricted to your domain
- [ ] Input validation is enabled on all endpoints
- [ ] SQL injection protection via Prisma ORM
- [ ] XSS protection headers configured

### Infrastructure Security

- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] SSL certificates are valid and auto-renewing
- [ ] Database is not exposed to internet
- [ ] Redis is password protected or network-isolated
- [ ] Regular security updates scheduled
- [ ] Backup encryption enabled
- [ ] Log monitoring configured

### Operational Security

- [ ] Admin passwords are strong and unique
- [ ] API keys are rotated regularly
- [ ] Access logs are monitored
- [ ] Failed login attempts are tracked
- [ ] Database backups are tested
- [ ] Disaster recovery plan documented

## 📊 Monitoring and Alerts

### Health Checks

```bash
# API health check
curl https://api.your-domain.com/health

# Database connection
curl https://api.your-domain.com/health/db

# Redis connection  
curl https://api.your-domain.com/health/cache

# Provider status
curl https://api.your-domain.com/health/providers
```

### Key Metrics to Monitor

- **Application Metrics**
  - Response time percentiles (P50, P95, P99)
  - Error rate by endpoint
  - Active user count
  - Aura computation lag

- **Infrastructure Metrics**
  - CPU and memory usage
  - Disk usage and I/O
  - Network throughput
  - Database connection pool

- **Business Metrics**
  - New wallet connections per day
  - Leaderboard API usage
  - Social sharing activity
  - House distribution balance

### Sample Prometheus Configuration

```yaml
# monitoring/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'platform874-api'
    static_configs:
      - targets: ['api:3001']
    metrics_path: /metrics
    
  - job_name: 'platform874-web'
    static_configs:
      - targets: ['web:3000']
    metrics_path: /metrics
```

## 🔄 Backup and Recovery

### Automated Backups

```bash
#!/bin/bash
# backup.sh - Daily backup script

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"

# Database backup
docker-compose exec -T postgres pg_dump -U platform874 platform874_db | \
  gzip > "$BACKUP_DIR/db_backup_$DATE.sql.gz"

# Redis backup  
docker-compose exec -T redis redis-cli --rdb - | \
  gzip > "$BACKUP_DIR/redis_backup_$DATE.rdb.gz"

# Configuration backup
tar -czf "$BACKUP_DIR/config_backup_$DATE.tar.gz" \
  .env.production docker-compose.prod.yml nginx/

# Cleanup old backups (keep 30 days)
find "$BACKUP_DIR" -name "*.gz" -mtime +30 -delete

# Upload to remote storage (optional)
# aws s3 sync "$BACKUP_DIR" s3://your-backup-bucket/platform874/
```

### Recovery Procedure

```bash
# 1. Stop services
docker-compose -f docker-compose.prod.yml down

# 2. Restore database
gunzip -c db_backup_YYYYMMDD_HHMMSS.sql.gz | \
  docker-compose exec -T postgres psql -U platform874 platform874_db

# 3. Restore Redis (optional, cache will rebuild)
gunzip -c redis_backup_YYYYMMDD_HHMMSS.rdb.gz | \
  docker-compose exec -T redis redis-cli --pipe

# 4. Restart services
docker-compose -f docker-compose.prod.yml up -d
```

## 🔄 Updates and Maintenance

### Zero-Downtime Updates

```bash
# 1. Pull latest code
git pull origin main

# 2. Build new images
docker-compose -f docker-compose.prod.yml build

# 3. Rolling update
docker-compose -f docker-compose.prod.yml up -d --no-deps api
docker-compose -f docker-compose.prod.yml up -d --no-deps web

# 4. Database migrations (if any)
docker-compose -f docker-compose.prod.yml exec api npm run migrate:prod

# 5. Verify deployment
curl https://api.your-domain.com/health
```

### Maintenance Schedule

- **Daily**: Automated backups, log rotation
- **Weekly**: Security updates, dependency updates
- **Monthly**: Performance review, capacity planning
- **Quarterly**: Security audit, disaster recovery test

## 🚨 Troubleshooting

### Common Issues

**API not responding**
```bash
# Check service status
docker-compose -f docker-compose.prod.yml ps

# Check logs
docker-compose -f docker-compose.prod.yml logs api

# Check database connectivity
docker-compose -f docker-compose.prod.yml exec api npm run db:test
```

**High memory usage**
```bash
# Check Redis memory usage
docker-compose -f docker-compose.prod.yml exec redis redis-cli info memory

# Clear caches if needed
docker-compose -f docker-compose.prod.yml exec redis redis-cli flushall
```

**Slow leaderboards**
```bash
# Check database performance
docker-compose -f docker-compose.prod.yml exec postgres psql -U platform874 -d platform874_db \
  -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"

# Rebuild indexes if needed
docker-compose -f docker-compose.prod.yml exec api npm run db:reindex
```

### Performance Tuning

- **Database**: Tune PostgreSQL settings for your hardware
- **Cache**: Increase Redis memory and configure eviction
- **CDN**: Use CloudFlare or AWS CloudFront for static assets
- **Scaling**: Add read replicas for database scaling
- **Load Balancing**: Use multiple API instances behind load balancer

---

For additional support, check the main [README.md](README.md) or open an issue on GitHub.