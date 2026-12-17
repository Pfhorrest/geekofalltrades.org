#!/usr/bin/env bash
# watch-photos.sh
#
# Watches photos/ and runs process_photos whenever something changes,
# waiting for a quiet period first so a whole batch export lands before
# anything runs, rather than reacting to the first file and generating
# a one-image gallery partway through a big export.
#
# Run via `npm run watch:photos`.

set -u
QUIET_PERIOD=10  # seconds of no further changes before processing

REPO_ROOT="$(git rev-parse --show-toplevel)"
PHOTO_ROOT="$REPO_ROOT/_site/photos"

cd "$REPO_ROOT"
. process_photos/.venv/bin/activate

last_event_file="$(mktemp)"
echo 0 > "$last_event_file"

cleanup() {
    kill $(jobs -p) 2>/dev/null
    rm -f "$last_event_file"
}
trap cleanup EXIT
trap 'cleanup; exit 130' INT TERM

watching_message() {
    echo "Watching photos/ (${QUIET_PERIOD}s quiet period) — Ctrl+C to stop."
}

watching_message

# Watch only original image files in the published photo directory.
# Ignore generated thumbnails and all other files.
fswatch "$PHOTO_ROOT" | while IFS= read -r changed_path; do
    filename="${changed_path##*/}"

    # Ignore generated thumbnails.
    case "$filename" in
        *-thumb.*) continue ;;
    esac

    # Only react to supported original image formats
    # and PHP files (which are used for the gallery pages).
    case "$filename" in
        *.[pP][hH][pP] | \
        *.[jJ][pP][gG] | \
        *.[jJ][pP][eE][gG] | \
        *.[pP][nN][gG] | \
        *.[gG][iI][fF] | \
        *.[bB][mM][pP] | \
        *.[wW][eE][bB][pP] | \
        *.[tT][iI][fF][fF])
            date +%s > "$last_event_file"
            ;;
    esac
done &

# Foreground: poll once a second for "has it been quiet long enough".
# This deliberately avoids read -t's exit status — only plain
# timestamps and arithmetic, which can't be ambiguous the way a
# timeout-vs-EOF exit code apparently can be here.
last_processed=0
while true; do
    sleep 1
    last_event="$(cat "$last_event_file" 2>/dev/null || echo 0)"
    if [[ "$last_event" == "0" || "$last_event" == "$last_processed" ]]; then
        continue
    fi
    now="$(date +%s)"
    if (( now - last_event >= QUIET_PERIOD )); then
        echo "Batch settled — running process_photos..."
        if python3 -m process_photos; then
            echo "Syncing processed photos to staging..."
            (cd "$REPO_ROOT" && npm run stage:photos) || echo "Sync to staging failed — will retry on the next batch." >&2
        else
            echo "process_photos exited with an error — skipping the staging sync, still watching for the next batch." >&2
        fi
        last_processed="$last_event"
        watching_message
    fi
done