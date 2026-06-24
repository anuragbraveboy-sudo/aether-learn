# Stage 1: Build the frontend React client
FROM node:20-alpine AS builder
WORKDIR /app

# Copy client manifests
COPY client_v2/package*.json ./client_v2/

# Install client dependencies (including devDependencies like Vite & TypeScript)
RUN cd client_v2 && npm ci

# Copy client source code
COPY client_v2/ ./client_v2/

# Build client. Output goes to client/dist (configured in client_v2/vite.config.ts)
RUN cd client_v2 && npm run build

# Stage 2: Serve the application
FROM node:20-alpine
WORKDIR /app

# Copy root dependency manifests
COPY package*.json ./

# Install production-only server dependencies
RUN npm ci --only=production

# Copy server code and public assets
COPY . .

# Overwrite client/dist with the newly compiled build from the builder stage
COPY --from=builder /app/client/dist ./client/dist

# Expose server port
EXPOSE 3000
ENV PORT=3000
ENV NODE_ENV=production

# Start the server
CMD ["node", "server.js"]
