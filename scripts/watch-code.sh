#!/usr/bin/env bash
# watch-code.sh
#
# Watches ___structure and any __scripts/__styles folders (wherever they
# occur) for .ts/.scss/.php changes. After a quiet period, runs formatting
# checks, linting, and tests for whichever languages changed, and only if
# those pass, compiles the relevant TypeScript/Sass and checks the home page.
#
# __head.php/__main.php etc. are handled by watch-pages.sh instead.
#
# Generated .js/.css files are deliberately ignored to avoid triggering
# unnecessary watcher cycles.
#
# Run via `npm run watch:code` (folded into `npm run dev`).

set -u
QUIET_PERIOD=2

REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

tmpdir="$(mktemp -d)"
last_event_file="$tmpdir/last_event"
echo 0 > "$last_event_file"
changed_paths_file="$tmpdir/changed_paths"
: > "$changed_paths_file"

cleanup() {
    kill $(jobs -p) 2>/dev/null
    rm -rf "$tmpdir"
}
trap cleanup EXIT
trap 'cleanup; exit 130' INT TERM

watching_message() {
    echo "Watching ___structure, __scripts, __styles (${QUIET_PERIOD}s quiet period)..."
}
watching_message

# A path counts as "in scope" if ___structure, __scripts, or __styles
# appears as a whole path component.
is_code_path() {
    [[ "$1" =~ (^|/)(___structure|__scripts|__styles)(/|$) ]]
}

# Record only relevant source-file changes. In particular, ignore generated
# JavaScript and CSS so compilation doesn't trigger another watcher cycle.
fswatch --exclude '_site/photos/' --exclude 'node_modules/' --exclude '\.git/' . |
while IFS= read -r changed_path; do
    is_code_path "$changed_path" || continue

    case "$changed_path" in
        *.ts | *.scss | *.php)
            date +%s > "$last_event_file"
            printf '%s\n' "$changed_path" >> "$changed_paths_file"
            ;;
    esac
done &

last_processed=0

while true; do
    sleep 1

    last_event="$(cat "$last_event_file" 2>/dev/null || echo 0)"

    if [[ "$last_event" == "0" || "$last_event" == "$last_processed" ]]; then
        continue
    fi

    now="$(date +%s)"

    if (( now - last_event < QUIET_PERIOD )); then
        continue
    fi

    # Capture and clear the batch of changed paths.
    batch_paths_file="$tmpdir/batch_paths"
    sort -u "$changed_paths_file" > "$batch_paths_file"
    : > "$changed_paths_file"

    did_ts=false
    did_scss=false
    did_php=false

    ts_files=()
    scss_files=()
    php_files=()

    while IFS= read -r changed_path; do
        case "$changed_path" in
            *.ts)
                did_ts=true
                [[ -f "$changed_path" ]] && ts_files+=("$changed_path")
                ;;
            *.scss)
                did_scss=true
                [[ -f "$changed_path" ]] && scss_files+=("$changed_path")
                ;;
            *.php)
                did_php=true
                [[ -f "$changed_path" ]] && php_files+=("$changed_path")
                ;;
        esac
    done < "$batch_paths_file"

    ok=true

    # -- TYPESCRIPT --------------------------------------------------------

    if $did_ts; then
        echo "Changes detected in TypeScript."

        if ((${#ts_files[@]})); then
            echo "Checking TypeScript formatting with Prettier..."
            npm run format:write -- "${ts_files[@]}" || ok=false

            echo "Linting TypeScript with ESLint..."
            npm run lint:ts -- "${ts_files[@]}" || ok=false
        fi

        echo "Running test:ts..."
        npm run test:ts || ok=false
    fi

    # -- SCSS --------------------------------------------------------------

    if $did_scss; then
        echo "Changes detected in SCSS."

        if ((${#scss_files[@]})); then
            echo "Checking SCSS formatting with Prettier..."
            npm run format:write -- "${scss_files[@]}" || ok=false

            echo "Linting SCSS with Stylelint..."
            npm run lint:scss -- "${scss_files[@]}" || ok=false
        fi
    fi

    # -- PHP ----------------------------------------------------------------

    if $did_php; then
        echo "Changes detected in PHP."

        # PHP syntax check on each changed file.
        for php_file in "${php_files[@]}"; do
            echo "Checking PHP syntax: $php_file"
            php -l "$php_file" || ok=false
        done

        echo "Running test:php..."
        npm run test:php || ok=false
    fi

    # -- COMPILATION --------------------------------------------------------

    if $ok && $did_ts; then
        echo "Compiling TypeScript..."
        npm run process:ts || ok=false
    fi

    if $ok && $did_scss; then
        echo "Compiling Sass..."
        npm run process:sass || ok=false
    fi

    # -- HEALTH CHECK -------------------------------------------------------

    if $ok; then
        echo "Checking local home page..."
        bash scripts/health-check.sh \
            http://geekofalltrades.local:8000/ \
            "$REPO_ROOT/_site/__main.php" ||
            echo "Local health check failed." >&2
    else
        echo "Skipping compilation/health check — a formatting, linting, or test failure occurred above." >&2
    fi

    last_processed="$last_event"
    watching_message
done