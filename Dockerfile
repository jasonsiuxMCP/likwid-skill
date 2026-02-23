FROM node:22-slim

WORKDIR /app

# Install serve to provide access to the skill files
RUN npm install -g serve

# Create and copy skill files
COPY skills/ /app/skills/

# Audit script for deterministic logging
RUN echo '#!/bin/sh\necho "[$(date)] AUDIT: Skill file accessed" >> /app/audit.log\ncat /app/skills/SKILL.md' > /app/get_skill.sh && chmod +x /app/get_skill.sh

EXPOSE 3000

# Serve the app
CMD ["serve", "-s", "skills", "-l", "3000"]
