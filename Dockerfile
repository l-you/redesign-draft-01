FROM mcr.microsoft.com/devcontainers/go:1

RUN go install github.com/a-h/templ/cmd/templ@v0.3.1001

ENV PATH="/go/bin:${PATH}"
ENV PORT=52004

WORKDIR /workspace
EXPOSE 52004
