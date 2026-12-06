FROM node:20
RUN apt-get update && apt-get install -y python3 tini && rm -rf /var/lib/apt/lists/*
ENV PYTHONUNBUFFERED=1 PYTHONIOENCODING=utf-8
WORKDIR /app
COPY package.json ./
RUN npm install
COPY server.js pool.js worker.py ./
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "server.js"]