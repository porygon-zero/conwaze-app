FROM mcr.microsoft.com/playwright:v1.56.1-noble@sha256:f1e7e01021efd65dd1a2c56064be399f3e4de00fd021ac561325f2bfbb2b837a

WORKDIR /work/e2e
COPY e2e/package.json e2e/package-lock.json ./
RUN npm ci
COPY e2e/ ./
COPY examples /work/examples
RUN chown -R pwuser:pwuser /work/e2e

USER pwuser
CMD ["npm", "test"]
