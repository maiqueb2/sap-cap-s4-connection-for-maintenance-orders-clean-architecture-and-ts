# mbrf-conecta

MBRF Conecta - SAP CAP MTA Project

## Project Structure

| Folder | Purpose |
|--------|---------|
| db/ | Database models (CDS) |
| app-service/ | app-service microservice |

## Development

```bash
# Install dependencies
yarn install

# Start development (app-service)
yarn dev

# Run tests
yarn test

# Lint
yarn lint

# Build MTAR
yarn build
```

## Architecture

This project uses **Clean Architecture** pattern.

## Services

- **rules-service**: /api/v1
