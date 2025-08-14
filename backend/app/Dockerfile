FROM golang:1.23.7-bookworm AS builder


ARG PERSONAL_GITHUB_TOKEN=${PERSONAL_GITHUB_TOKEN}
ENV PERSONAL_GITHUB_TOKEN=${PERSONAL_GITHUB_TOKEN}

ENV GOPRIVATE=github.com/Vaulta-Inc/go-internals
RUN echo "machine github.com login morscino password $PERSONAL_GITHUB_TOKEN" > ~/.netrc

WORKDIR /app
# RUN apt-get update && apt-get add --no-cache git ca-certificates && update-ca-certificates
COPY backend/app/go.mod backend/app/go.sum ./
RUN echo "GITHUB_TOKEN : $PERSONAL_GITHUB_TOKEN"
RUN go mod download

COPY backend/app/ .
RUN CGO_ENABLED=0 GOOS=linux go build -o main .

FROM debian:bookworm-slim
RUN set -x && \
    apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y ca-certificates wget && \
    wget -q https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb && \
    apt-get update && \
    apt-get install -y ./google-chrome-stable_current_amd64.deb || true && \
    apt-get -fy install && \
    rm -rf /var/lib/apt/lists/*

# Create user and directories
RUN useradd -ms /bin/bash golang \
 && mkdir -p /home/golang/.local/share/applications /tmp/crashpad \
 && chown -R golang:golang /home/golang /tmp/crashpad

# Set environment variables
ENV HOME=/home/golang

# Optionally give sudo privileges
RUN echo "golang ALL=(ALL) NOPASSWD:ALL" >> /etc/sudoers

WORKDIR /app

COPY --from=builder /app/main .
COPY --from=builder /app/templates ./templates
COPY backend/app/database/goose/migrations database/goose/migrations
COPY backend/app/docs/swagger.json docs/swagger.json

USER golang

ENV APP_ENV=stg
ENV APP_HOST=0.0.0.0

EXPOSE 8080

CMD ["/app/main"]

