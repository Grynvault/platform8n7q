FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY apps/web/package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/web .

# Build the application
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]