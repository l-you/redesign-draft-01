FROM mcr.microsoft.com/devcontainers/go:1@sha256:9dd796c5a81000d4e507d7002b36d3eae0e6f5bbc9eaa49afe3e5a424534ed15

RUN go install github.com/a-h/templ/cmd/templ@v0.3.1001

ENV PATH="/go/bin:${PATH}"
ENV PORT=52004

WORKDIR /workspace
EXPOSE 52004
