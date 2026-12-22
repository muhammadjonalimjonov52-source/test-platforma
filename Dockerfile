FROM node:22-slim

WORKDIR /app

# Install backend dependencies
COPY backend/package*.json ./backend/
RUN npm --prefix backend ci --omit=dev

# Install frontend dependencies
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend ci

# Copy application source
COPY package.json ./
COPY backend ./backend
COPY frontend ./frontend

# Build React frontend into frontend/dist
RUN npm --prefix frontend run build

# Ensure runtime directories exist
RUN mkdir -p /app/backend/data /app/backend/uploads/questions

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

CMD ["node", "backend/src/server.js"]
