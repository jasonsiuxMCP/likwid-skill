FROM node:22-slim

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source and skills
COPY . .

# Build TypeScript
RUN npm run build

# Ensure audit log exists
RUN touch /app/audit.log && chmod 666 /app/audit.log

EXPOSE 3000

# Start the auditable server
CMD ["npm", "start"]
