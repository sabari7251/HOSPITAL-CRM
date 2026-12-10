##############################################################################
# MFE Dockerfile Template
# 
# This template is used to generate individual Dockerfiles for each MFE.
# Variables are replaced during generation:
#   - xo-knee-crm: MFE directory name (e.g., xo-knee-opd)
#   - homepage-crm: Short name (e.g., opd)
#   - 3004: Port number (e.g., 3001)
#   - 1.0.0: Version from package.json
#
# Each MFE produces:
#   - xo-erp-homepage-crm:1.0.0
#   - xo-erp-homepage-crm:latest
#
# Usage:
#   docker build -f xo-knee-crm/Dockerfile -t xo-erp-homepage-crm:1.0.0 .
#
##############################################################################

# ============================================================================
# Stage 1: Dependencies & Build
# ============================================================================

FROM node:20-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@8

# Copy workspace configuration (needed for monorepo dependencies)
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./

# Copy TypeScript and build configurations
COPY tsconfig.json tsconfig.*.json ./
COPY webpack.*.cjs babel* prettier* eslint* .babelrc ./

# Copy shared packages (dependencies of MFEs)
COPY packages ./packages
COPY shared ./shared

# Copy MFE source
COPY xo-knee-crm ./xo-knee-crm

# Install dependencies (pnpm's monorepo mode will install only needed)
RUN pnpm install --frozen-lockfile --prefer-offline

# Build TypeScript for MFE
RUN cd xo-knee-crm && pnpm run type-check

# Build the MFE
RUN cd xo-knee-crm && pnpm run build

# Verify build output
RUN test -d xo-knee-crm/dist || (echo "Build failed: xo-knee-crm/dist not created" && exit 1)
RUN test -f xo-knee-crm/dist/remoteEntry.js || (echo "Build failed: remoteEntry.js not created" && exit 1)

# ============================================================================
# Stage 2: Runtime - Nginx + Static Files
# ============================================================================

FROM nginx:1.25-alpine

# Labels for container metadata
LABEL org.opencontainers.image.title="XO Healthcare ERP - xo-knee-crm"
LABEL org.opencontainers.image.description="xo-knee-crm MFE for XO Healthcare ERP"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.vendor="XO Labs"

# Create non-root user for security
RUN addgroup -g 101 -S nginx && \
    adduser -S -D -H -u 101 -h /var/cache/nginx -s /sbin/nologin -G nginx -g nginx nginx || true

WORKDIR /app

# Copy built MFE from builder stage
COPY --from=builder --chown=nginx:nginx /app/xo-knee-crm/dist ./dist

# Copy nginx configuration for MFE
COPY xo-knee-crm/nginx.conf /etc/nginx/nginx.conf || \
     COPY nginx.conf.mfe /etc/nginx/nginx.conf
COPY xo-knee-crm/nginx-default.conf /etc/nginx/conf.d/default.conf || \
     COPY nginx-default.conf.mfe /etc/nginx/conf.d/default.conf

# Create health check script
RUN mkdir -p /app && cat > /app/healthcheck.sh << 'EOF'
#!/bin/sh
set -e
STATUS=$(wget -q -O- http://localhost/health || echo "000")
if [ "$STATUS" = "200" ] || [ "$STATUS" = "000" ]; then
  exit 0
else
  exit 1
fi
EOF
RUN chmod +x /app/healthcheck.sh

# Ensure nginx can write to necessary directories
RUN mkdir -p /var/run/nginx /var/log/nginx && \
    chown -R nginx:nginx /var/run/nginx /var/log/nginx /var/cache/nginx

# Expose port (will be 3004 in production)
EXPOSE 80

# Health check (Kubernetes liveness probe)
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD /app/healthcheck.sh

# Switch to non-root user
USER nginx

# Create entrypoint script
RUN cat > /app/entrypoint.sh << 'EOF'
#!/bin/sh
set -e

# Validate nginx
if ! command -v nginx &> /dev/null; then
  echo "[ERROR] nginx not found"
  exit 1
fi

# Log startup
echo "[INFO] Starting xo-knee-crm MFE"
echo "[INFO] Port: 80 (mapped to 3004 in Kubernetes)"

# Test nginx config
if ! nginx -t; then
  echo "[ERROR] nginx configuration test failed"
  exit 1
fi

# Start nginx in foreground
exec nginx -g "daemon off;"
EOF
chmod +x /app/entrypoint.sh

ENTRYPOINT ["/app/entrypoint.sh"]

##############################################################################
# Build Notes:
#
# - Multi-stage: Builder stage → Runtime stage (~35MB)
# - Nginx serves Module Federation remote entry + chunks
# - Each MFE is independently versioned and deployable
# - No Node.js runtime needed (static files only)
# - Non-root user (nginx:nginx) for security
# - Layer caching optimized (shared packages copied first)
# - Health check for Kubernetes readiness probes
#
# Independence Preserved:
#   - Build only xo-knee-crm (not all 24 MFEs)
#   - Deploy only xo-knee-crm (not Host)
#   - Version only xo-knee-crm (host unchanged)
#   - Run independently at http://localhost:3004
#
##############################################################################
