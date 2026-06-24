# Use a stable Node.js Alpine image for a lightweight container
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy remaining application files
COPY . .

# Expose the configured application port
EXPOSE 3000

# Set environment defaults
ENV PORT=3000
ENV NODE_ENV=production

# Run the server
CMD ["node", "server.js"]
