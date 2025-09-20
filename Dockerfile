# Stage 1: build the React app
FROM node:18-alpine as build

WORKDIR /app

# Allow cache-busting during CI if needed
ARG CACHEBUST=1

# Copy package manifests and install exact dependencies
COPY package*.json ./
RUN npm ci --silent

# Copy source files and build
COPY . .
RUN npm run build

# Stage 2: serve the built app
FROM node:18-alpine as production

WORKDIR /app
ENV NODE_ENV=production

# Copy only the build output from the previous stage
COPY --from=build /app/build ./build

# Install a tiny static server that will respect the $PORT env var
RUN npm install -g serve --silent

# Default exposed port (Railway provides $PORT at runtime)
EXPOSE 3000

# Start the server and bind to the platform-provided PORT
CMD ["sh", "-c", "serve -s build -l $PORT"]