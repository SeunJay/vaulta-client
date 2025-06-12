FROM golang:1.23.7-alpine as builder


ARG PERSONAL_GITHUB_TOKEN=${PERSONAL_GITHUB_TOKEN}

ENV PERSONAL_GITHUB_TOKEN=${PERSONAL_GITHUB_TOKEN}

ENV GOPRIVATE=github.com/Vaulta-Inc/go-internals
ENV GIT_TERMINAL_PROMPT=0
RUN echo "machine github.com login morscino password $PERSONAL_GITHUB_TOKEN" > ~/.netrc

WORKDIR /app
RUN apk update && apk add --no-cache git ca-certificates && update-ca-certificates
COPY backend/app/go.mod backend/app/go.sum ./
RUN git config --global url."https://${PERSONAL_GITHUB_TOKEN}:x-oauth-basic@github.com/".insteadOf "https://github.com/" \
    && go mod download
#RUN go mod download

COPY backend/app/ .
RUN CGO_ENABLED=0 GOOS=linux go build -o main .

FROM alpine:latest
RUN apk --no-cache add ca-certificates curl
RUN apk add --no-cache tzdata
RUN adduser -D -g '' golang

WORKDIR /app


COPY --from=builder /app/main .
COPY --from=builder /app/templates ./templates
COPY backend/app/database/goose/migrations database/goose/migrations
COPY backend/app/docs/swagger.json docs/swagger.json

USER golang

ENV APP_ENV stg
ENV APP_HOST 0.0.0.0

EXPOSE 8080

CMD ["/app/main"]
