#!/bin/bash

NAME=""

for arg in "$@"; do
  case $arg in
    --name=*)
      NAME="${arg#*=}"
      ;;
  esac
done

if [ -z "$NAME" ]; then
  echo "Error: Debes especificar un nombre con --name=NombreMigracion"
  echo "Ejemplo: pnpm migration:gen --name=CreateProductsTable"
  exit 1
fi

pnpm typeorm migration:generate "src/database/migrations/$NAME"
