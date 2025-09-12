FROM node:18-alpine

WORKDIR /app

# Install dependencies for native modules
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    musl-dev \
    giflib-dev \
    pixman-dev \
    pangomm-dev \
    libjpeg-turbo-dev \
    freetype-dev

# Copy package files
COPY apps/api/package*.json ./
COPY apps/api/prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/api/src ./src/
COPY apps/api/tsconfig.json ./
COPY apps/api/nest-cli.json ./

# Generate Prisma client
RUN npx prisma generate

# Build the application
RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "prod"]