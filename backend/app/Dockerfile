FROM golang:1.23.7-alpine AS builder


ARG PERSONAL_GITHUB_TOKEN=${PERSONAL_GITHUB_TOKEN}
ENV PERSONAL_GITHUB_TOKEN=${PERSONAL_GITHUB_TOKEN}

ENV GOPRIVATE=github.com/Vaulta-Inc/go-internals
RUN echo "machine github.com login morscino password $PERSONAL_GITHUB_TOKEN" > ~/.netrc

WORKDIR /app
RUN apk update && apk add --no-cache git ca-certificates && update-ca-certificates
COPY backend/app/go.mod backend/app/go.sum ./
RUN echo "GITHUB_TOKEN : $PERSONAL_GITHUB_TOKEN"
RUN go mod download

COPY backend/app/ .
RUN CGO_ENABLED=0 GOOS=linux go build -o main .

FROM alpine:latest
RUN apk --no-cache add ca-certificates curl
RUN apk add --no-cache tzdata

# Install Chromium and necessary dependencies
RUN apk update && apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ttf-freefont \
    bash \
    fontconfig \
    dumb-init \
    fontconfig \
    alsa-lib \
    libstdc++ \
    && rm -rf /var/cache/apk/*

# Set Chrome as the default browser (optional)
ENV CHROME_BIN=/usr/bin/chromium-browser \
    CHROME_PATH=/usr/lib/chromium/ 

# Set environment variable for Puppeteer/go-rod if needed, to prevent
# automatic Chromium download and point to the installed binary.
# ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
# PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

RUN  ls -a
RUN  ls -a /usr

WORKDIR /app

RUN adduser -D -g '' golang && \
    chown -R golang:golang /app

# Disable Chrome sandbox (required in Docker)
ENV CHROMIUM_FLAGS="--no-sandbox --headless --disable-gpu --disable-dev-shm-usage --disable-namespace-sandbox"  

COPY --from=builder /app/main .
COPY --from=builder /app/templates ./templates
COPY backend/app/database/goose/migrations database/goose/migrations
COPY backend/app/docs/swagger.json docs/swagger.json

USER golang

ENV APP_ENV=stg
ENV APP_HOST=0.0.0.0

EXPOSE 8080

# CMD ["/app/main"]
ENTRYPOINT ["/bin/sh", "-c", "/app/main && chromium-browser --no-sandbox --headless --disable-gpu --disable-dev-shm-usage  --disable-namespace-sandbox"]
#ENTRYPOINT ["/usr/bin/dumb-init", "--"]
#CMD ["/app/main"]
