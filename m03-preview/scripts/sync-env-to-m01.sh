#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
M03_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
ROOT_DIR="$(cd "$M03_DIR/.." && pwd)"
M01_DIR="$ROOT_DIR/m01-preview"
M03_ENV="$M03_DIR/.env"
M01_ENV="$M01_DIR/.env.local"

USE_BRIDGE=0
if [[ "${1:-}" == "--bridge" ]]; then
  USE_BRIDGE=1
fi

if [[ ! -f "$M03_ENV" ]]; then
  echo "File $M03_ENV belum ditemukan."
  echo "Salin dulu dari .env.example lalu isi kredensial Supabase Anda:"
  echo "  cp $M03_DIR/.env.example $M03_ENV"
  exit 1
fi

# Baca variabel yang dibutuhkan tanpa mengekspos ke stdout
set -a
# shellcheck disable=SC1090
source "$M03_ENV"
set +a

if [[ -z "${NEXT_PUBLIC_SUPABASE_URL:-}" || -z "${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-}" || -z "${SUPABASE_SECRET_KEY:-}" ]]; then
  echo "Kredensial Supabase di $M03_ENV belum lengkap."
  echo "Pastikan NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, dan SUPABASE_SECRET_KEY sudah terisi."
  exit 1
fi

if [[ -f "$M01_ENV" ]]; then
  BACKUP="${M01_ENV}.bak.$(date +%Y%m%d%H%M%S)"
  cp "$M01_ENV" "$BACKUP"
  echo "Backup konfigurasi lama disimpan ke: $BACKUP"
fi

PUBLIC_API_ORIGIN=""
if [[ "$USE_BRIDGE" -eq 1 ]]; then
  PUBLIC_API_ORIGIN="http://${M03_HOST:-127.0.0.1}:${M03_PORT:-4003}"
fi

cat > "$M01_ENV" <<EOF
# Disinkronkan dari m03-preview/.env pada $(date -Iseconds)
NEXT_PUBLIC_BASE_PATH=${NEXT_PUBLIC_BASE_PATH:-}
TAPREVIEW_PUBLIC_API_ORIGIN=${PUBLIC_API_ORIGIN}
TAPREVIEW_MOCK=0
TAPREVIEW_SITE_URL=${TAPREVIEW_SITE_URL:-http://127.0.0.1:3000}
TAPREVIEW_SUBSCRIPTION_PREVIEW=${TAPREVIEW_SUBSCRIPTION_PREVIEW:-1}

NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}
SUPABASE_SECRET_KEY=${SUPABASE_SECRET_KEY}
EOF

echo "Berhasil menyinkronkan konfigurasi Supabase ke: $M01_ENV"
if [[ "$USE_BRIDGE" -eq 1 ]]; then
  echo "Mode Bridge aktif: endpoint publik m01-preview akan diteruskan ke $PUBLIC_API_ORIGIN"
else
  echo "Mode Direct aktif: m01-preview terhubung langsung ke project Supabase Anda."
fi
