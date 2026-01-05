# Use a Debian-based Node image
FROM node:20-slim

# Install system dependencies for Playwright
RUN apt-get update && apt-get install -y \
    wget \
    curl \
    bash \
    libnss3 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcups2 \
    libdrm2 \
    libxkbcommon0 \
    libxcomposite1 \
    libxdamage1 \
    libxrandr2 \
    libgbm1 \
    libasound2 \
    libpangocairo-1.0-0 \
    libpango-1.0-0 \
    libgtk-3-0 \
    libx11-xcb1 \
    xdg-utils \
    fonts-liberation \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --production

# Install Playwright browsers
RUN npx playwright install --with-deps

# Copy rest of the files
COPY . .

# Copy env and Prisma schema
COPY .env . 
COPY prisma ./prisma

# Prisma generate (migrate only during container start)
RUN npx prisma generate

# Build your Next.js app
RUN npm run build

# Clean up npm cache (optional)
RUN npm cache clean --force

# Expose the port (customize as needed)
EXPOSE 80

# Start the app with runtime migration and Next.js
CMD ["sh", "-c", "npx prisma migrate deploy && npx next start -p 80"]
