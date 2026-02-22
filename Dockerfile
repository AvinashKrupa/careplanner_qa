# Step 1: Build the Vite application
FROM node:24-slim as build-stage

# Set the working directory
WORKDIR /app/client

# Copy in .npmrc from root to /app/client
COPY .npmrc .npmrc

# Copy package files and install dependencies
COPY client/package*.json ./
RUN npm ci

# Copy the client code
COPY client ./

# Build the React application using the environment
ARG NODE_ENV
ARG BUILD_MODE
RUN echo "STAGE-1: NODE_ENV=${NODE_ENV} BUILD_MODE=${BUILD_MODE}"
RUN npm run build -- --mode ${BUILD_MODE}

# Clean Up Secret
RUN rm -f .npmrc

# Step 2: Set up the production environment for Express server
FROM node:24-slim
WORKDIR /app

# Copy server package files and install dependencies
COPY server/package*.json ./server/
RUN npm ci --only=production --prefix server

# Copy server code
COPY server ./server

# Copy the built client code
COPY --from=build-stage /app/client/dist ./client/dist

# Expose the port
EXPOSE 3000

# Set environment variable
ARG NODE_ENV
ARG BUILD_MODE
RUN echo "STAGE-2: NODE_ENV=${NODE_ENV} BUILD_MODE=${BUILD_MODE}"

# Run the server
CMD [ "node", "./server/server.js", "${BUILD_MODE}" ]