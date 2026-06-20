# Scalability Roadmap

This roadmap illustrates how the ZipLink architecture scales from a single server to a geo-distributed system capable of handling 10 million+ users and billions of link clicks.

---

## Stage 1: Single Node (Up to 1,000 DAU)
- **Architecture**: Single Virtual Private Server (VPS) running Docker.
- **Components**: PostgreSQL, Redis, Backend (Express), and Frontend (Next.js) hosted on the same virtual instance.
- **Redirection Latency**: ~30ms to ~80ms.
- **Bottlenecks**: Memory limits if Redis cache grows; CPU bottlenecks during concurrent write bursts.

---

## Stage 2: Decoupled Components (Up to 50,000 DAU)
- **Scaling Strategy**:
  - Separate database and cache onto managed cloud services (e.g. AWS RDS PostgreSQL, AWS ElastiCache Redis).
  - Host the stateless Express backend on an autoscale group behind a Load Balancer (Nginx or AWS ALB).
  - Deploy frontend static pages using CDN edge storage (Vercel or Cloudflare).
- **Data Strategy**: Setup database read replica to offload dashboard analytic queries from the primary transactional instance.
- **Redirection Latency**: ~15ms to ~45ms.

---

## Stage 3: High Availability Cluster (Up to 500,000 DAU)
- **Scaling Strategy**:
  - Multi-instance Express containers deployed across multiple availability zones (AZs).
  - Redis Cache Replication: Primary node handles writes; read replicas handle redirection lookups.
  - Rate limits partitioned by region or using a Redis cluster.
- **Data Strategy**: Daily database partitions on the `analytics` click tables based on timestamp, allowing rapid archiving of old data.

---

## Stage 4: Global Scale (10 Million+ DAU)
- **Scaling Strategy**:
  - **Database Sharding**: Partition the `urls` table across database shards. A hash of the `short_code` maps request redirection queries to a specific database shard.
  - **Message Queues**: Ingestion of click logs through high-throughput queues (e.g. Apache Kafka or RabbitMQ) replacing Redis lists, allowing logs to be consumed by multiple telemetry systems.
  - **Geo-Redirection**: Run backend instances at Edge Nodes closer to users. Edge Redis caches immediately return redirections, bypassing core server hops entirely.
- **Redirection Latency**: <10ms cache-hit globally.
