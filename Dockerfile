# MEDHIXA production container
# Build and run from the project root (the folder containing package.json).

FROM node:22-alpine

WORKDIR /app

# Install the exact dependencies recorded in package-lock.json.
COPY package*.json ./
RUN npm ci

# Copy the application source and build the Vite frontend.
COPY . .
RUN npm run build

# The Express server serves the built frontend in production.
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

# Verify that the backend health endpoint is responding.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# package.json in the fixed project defines start as: tsx server.ts
CMD ["npm", "start"]
