# Production image for the TechHQ API.
FROM node:22-alpine AS dependencies

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production \
    PORT=5000

RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    mkdir -p /app/uploads && \
    chown -R nodejs:nodejs /app

COPY --from=dependencies --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --chown=nodejs:nodejs . .

USER nodejs

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "const http=require('http'); const port=Number(process.env.PORT||5000); const req=http.get({host:'127.0.0.1',port,path:'/api/health/ready'}, res=>{res.resume(); process.exit(res.statusCode===200?0:1)}); req.setTimeout(4000,()=>{req.destroy();process.exit(1)}); req.on('error',()=>process.exit(1));"

STOPSIGNAL SIGTERM

CMD ["node", "server.js"]
