# Geek Of All Trades

A modern take on web fundamentals, blending the best practices of the old web with contemporary technologies and standards.

## Philosophy

This website represents decades of evolution while maintaining core web principles. It strives to uphold the good aspects of the old web while embracing modern improvements:

### Structure
- Hand-written semantic polyglot (X)HTML5
- PrevHP system: Lightweight PHP framework inspired by NextJS concepts, adaptable to ancient xAMP-stack sites
- Fully searchable and accessible without additional effort
- Works perfectly fine with CSS or JS disabled

### Styles
- Fusion of modern flat design (default) and playful skeuomorphic design (on interaction)
- Mobile-first, responsive up to UHD displays
- Modular vanilla SCSS with progressive enhancement (compiled to CSS)
- Complete separation of presentation from structure
- No JavaScript required for styling (but progressive enhancements with it)

### Scripts
- Works completely without JavaScript (ensures searchability and accessibility)
- Progressive enhancement for enabled JavaScript users
- Modular vanilla TypeScript (compiled to ES6) - no heavy frameworks
- Snappy performance on client and server

## Features

- **Modular Gallery System**: PHP gallery module that generates HTML image galleries from arrays
- **Gallery Slideshows**: Thumbnails of subgalleries cycle between thumbnails of subgallery items
- **Lightbox Component**: Interactive image viewing with keyboard navigation
- **Collapsible Sections**: JavaScript-enhanced expandable/collapsible content sections
- **Color Scheme Switcher**: User-selectable color themes with localStorage persistence
- **Motion Preferences**: Respects and allows toggling of reduced and enhanced motion preferences
- **Lazy Loading**: Performance-optimized image loading
- **Scroll Animations**: Smooth reveal animations as content enters viewport
- **Breadcrumb Navigation**: Dynamic breadcrumb generation based on URL structure
- **Dropdown Menus**: Accessible navigation with keyboard support

## Tech Stack

- **Frontend**: HTML5, SCSS (compiled to CSS), TypeScript (compiled to ES6 JavaScript)
- **Backend**: PHP with custom routing (replicates `.htaccess` behavior locally)
- **Build Tools**: 
  - Sass compiler
  - TypeScript compiler (`tsc`)
  - Concurrently (for running multiple watch processes)
- **Deployment**: SSH, Git, rsync
- **Hosting**: Dreamhost

## Prerequisites

- Node.js and npm
- PHP (with CLI for local development)
- SSH access to deployment servers (for deployment scripts)
- Git

## Project Structure

```
geekofalltrades.org/
├── _site/                     # Public site document root
│   ├── ___structure/          # PHP structural components (PrevHP)
│   │   ├── html.php           # PrevHP core: cascading layout system
│   │   ├── http.php           # Development router
│   │   ├── config.php         # Site-wide configuration
│   │   └── modules/           # Reusable PHP modules
│   ├── __scripts/             # TypeScript/JavaScript source and output
│   │   ├── modules/           # Script modules and tests
│   │   └── scripts.js         # Compiled main script
│   ├── __styles/              # SCSS source and compiled CSS
│   │   ├── modules/           # Modular styles
│   │   └── styles.css         # Compiled main stylesheet
│   ├── _media/                # Media assets
│   ├── photos/                # Generated photo galleries
│   ├── [content-dirs]/        # Content directories
│   │   ├── __head.php
│   │   ├── __header.php
│   │   ├── __nav.php
│   │   ├── __main.php
│   │   ├── __footer.php
│   │   ├── __styles/
│   │   └── __scripts/
│   ├── __head.php
│   ├── __header.php
│   ├── __nav.php
│   ├── __main.php
│   └── __footer.php
├── process_photos/            # Photo gallery generation tool
│   ├── tests/
│   └── requirements.txt
├── scripts/                   # Development, deployment, and watch scripts
├── docs/                      # Generated documentation
├── .htaccess                  # Apache routing configuration
├── package.json
├── composer.json
├── tsconfig.json
├── phpunit.xml
├── vitest.config.js
└── README.md
```

## Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Pfhorrest/geekofalltrades.org.git
   cd geekofalltrades.org
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

   This concurrently runs eight processes with color-coded output, each watching for a different kind of change and reacting only to that:

   - **PHP** (white): PHP built-in server on `geekofalltrades.local:8000`
   - **NPM** (gray): Runs `npm update` at startup, then once a day for as long as `dev` keeps running
   - **CODE** (blue): Watches `site/___structure` and any `__scripts`/`__styles` folders (root-level or per-content-directory). Once things go quiet for a couple of seconds, runs whichever of `test:ts`/`test:php` apply to what changed; only if those pass, compiles whichever of TypeScript/Sass need it (single-pass, not watch mode); then checks the local home page
   - **PAGE** (cyan): Watches `__head.php`, `__main.php`, `__nav.php`, `__header.php`, and `__footer.php` anywhere on the site — these live outside CODE's folders, so the two never overlap. Health-checks the specific page that changed, using that page's own source file so a real PHP error can't be confused with ordinary page content, and validates its HTML with `vnu` if it's installed
   - **PPP** (green): Watches `process_photos`'s own source (not its venv, caches, or the photos themselves) and runs `test:py` after a couple of seconds of quiet
   - **DOCS** (yellow): Watches for new local commits and runs whichever of `document:ts`/`document:sass`/`document:php` match the file types that commit actually touched
   - **STAGE** (red): Watches for new pushes to `origin/main` and runs the full staging deploy automatically (see Deployment below)
   - **PHOTOS** (magenta): Watches `photos/` for new or changed images. Waits for a whole batch export to finish landing (a longer quiet period than CODE/PAGE/PPP, since exports can take a while), then runs the photo processor and syncs the result to staging

   Compilers no longer run in continuous watch mode — CODE triggers a single-pass compile only when something that actually needs it changed.

4. **Access the site**
   
   The dev script automatically opens `http://geekofalltrades.local:8000` in your browser.

## The PrevHP System

PrevHP is a component-based PHP system inspired by NextJS, but designed to work on traditional xAMP stacks without any build process. The name is a playful reversal of "Next" - going back to basics while borrowing modern concepts.

### How It Works

The core of PrevHP is `site/___structure/html.php`, which:

1. **Parses the URL** into segments (e.g., `/graphics/logo/` → `["graphics", "logos"]`)
2. **Builds breadcrumbs** for each level (e.g., `["/", "/graphics/", "/graphics/logos/"]`)
3. **Cascades through directories** from root to the requested page, loading at each level:
   - `__styles/styles.css` - Page-specific styles
   - `__scripts/scripts.js` - Page-specific scripts
   - `__head.php` - Metadata (title, description)
   - `__header.php` - Header content
   - `__nav.php` - Navigation menus
   - `__footer.php` - Footer content
4. **Renders the page structure**:
   - All `__header.php` files from deep to shallow
   - All `__nav.php` files cascaded into the navigation (hierarchical menus)
   - The `__main.php` from the requested directory (the actual page content)
   - All `__footer.php` files from shallow to deep
5. **Handles special cases**:
   - Lightbox display via `?display=image.jpg` parameter
   - Directory listings
   - Error pages (403, 404, 500)

### Navigation System

The navigation is automatically built from cascading `__nav.php` files:

**Structure:**
- Root `__nav.php` provides the main site navigation
- Each section can have its own `__nav.php` for subsection menus
- Menus are combined in the root header's `<nav>` element

**Behavior:**
- **Mobile (< 640px)**: Menu collapses; only current section's menu visible
- **Desktop (≥ 640px)**: 
  - Breadcrumbs show navigation path with fading opacity
  - Hovering a breadcrumb reveals its associated menu after delay
  - Menus slide smoothly with configurable transitions
  - Returns to deepest menu when not hovering any breadcrumb

### Example: Loading `/graphics/logos/`

```
Root (/)
├── __styles/styles.css            ← Loaded
├── __scripts/scripts.js           ← Loaded
├── __head.php                     ← Loaded (sets base title/description)
├── __header.php                   ← Loaded (site header)
├── __nav.php                      ← Loaded into site header (site navigation)
├── graphics/__nav.php             ← Loaded into site header (graphics section navigation)
├── graphics/logos/__nav.php       ← Loaded into site header (logos section navigation)
│
├── graphics/
│   ├── __styles/styles.css        ← Loaded (graphics section styles)
│   ├── __scripts/scripts.js       ← Loaded (graphics section scripts)
│   ├── __head.php                 ← Loaded (updates title/description)
│   ├── __header.php               ← Loaded (graphics section header)
│   │
│   ├── logos/
│   │   ├── __styles/styles.css   ← Loaded (logos section styles)
│   │   ├── __scripts/scripts.js  ← Loaded (logos section scripts)
│   │   ├── __head.php            ← Loaded (final title/description)
│   │   ├── __main.php            ← Rendered as main content
│   │   └── __footer.php          ← Loaded (logos section footer)
│   │
│   └── __footer.php              ← Loaded (graphics section header)
│
└── __footer.php                  ← Loaded (site footer)
```

### Routing

#### Production (Apache with .htaccess)
```apache
# Forward all non-file, non-__ requests to html.php
RewriteCond %{REQUEST_URI} !/__
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule .* site/___structure/html.php [L]

# Allow importing .js files without extension in __scripts
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^(__scripts/.+)$ $1.js [L]
```

#### Development (http.php router for PHP built-in server)
The `http.php` router replicates `.htaccess` behavior:
- Serves static files directly
- Adds trailing slashes to directories
- Routes `__scripts` imports to `.js` files
- Routes everything else through `html.php`

This ensures identical behavior between development and production.

### Key Conventions

- **`_` prefix**: Media and asset directories
- **`__` prefix**: Special files/directories used by the system
- **`___` prefix**: Internal system directories (the PrevHP core)
- **Each route has its own `__main.php`**: PrevHP expects content at `[url-path]/__main.php`

## Deployment

Staging deploys are entirely automatic once `npm run dev` (or just `npm run watch:stage` on its own) is running. Every new push to `origin/main` triggers `stage:code:safe`, which:

1. Health-checks the local dev server
2. Health-checks staging
3. Snapshots staging (hardlink-based — unchanged files cost no extra disk space)
4. Pulls the new code onto staging via git
5. Health-checks staging again
6. Either tidies up old snapshots (success) or restores staging from the snapshot (failure)

`npm test` is not part of this chain — `watch:code` and `watch:ppp` already run the relevant tests continuously while you work, so by the time something reaches a push it's expected to already have been exercised. Language types you haven't touched in the current `dev` session won't have been re-verified immediately before that particular push, which is worth keeping in mind.

Photos are handled separately and don't go through this chain: `npm run watch:photos` watches `photos/`, waits for a whole batch to finish landing, processes it, and syncs the result to staging itself.

### Deploy to Production

```bash
npm run deploy:safe
```

Production is never touched automatically — this is a deliberate, manual step, run once staging looks good. It health-checks staging and production, snapshots production, updates it from staging (core structure and everything else, as two separate rsync passes), health-checks again, and either tidies up on success or restores production from the snapshot on failure.

## Photo Processing System

The project includes an automated photo gallery generation system (`/process_photos/`) that creates galleries from folder hierarchies using EXIF data, geolocation APIs, and image recognition, output into `/photos/`.

### Features

**Automated Gallery Generation:**
- Recursively processes photo directories (deepest first)
- Generates appropriately-sized thumbnails (`-thumb` suffix)
- Creates `__head.php` and `__main.php` files for date-based folders
- Supports hierarchical date structure: `YYYY/`, `YYYY/MM/`, `YYYY/MM/DD/`

**Smart Image Handling:**
- Extracts EXIF metadata (timestamp, location, camera info)
- Uses HuggingFace image recognition models for auto-descriptions
- Queries OpenStreetMap API for location names
- Sorts images reverse-chronologically by EXIF timestamp, caching each image's resolved timestamp so unchanged photos skip re-extracting EXIF on later runs

**Gallery Organization:**
- Date-based galleries automatically titled (e.g., "15th of March 2024 Photography")
- Parent folders aggregate child galleries
- "More from [date]" links for galleries exceeding threshold
- Orphan thumbnail cleanup and validation

**Usage:**
```bash
cd process_photos
python -m process_photos
```
or for short
```bash
npm run process:photos
```

For automatic processing, `npm run watch:photos` (included in `npm run dev`) watches `photos/`, waits for a batch of changes to settle, runs the processor, and syncs the result to staging.

The script:
1. Creates thumbnails for all images (configurable size)
2. Extracts EXIF data and generates descriptions
3. Creates or updates `__main.php` with image arrays
4. Organizes galleries hierarchically with "more" links
5. Resorts existing galleries by timestamp, only writing back to a file when something actually changed, and never writing an array smaller than what's already on disk

**Configuration** (`config.py`):
- `THUMB_SIZE`: Thumbnail dimensions
- `subimage_threshold`: Minimum images before creating "more" links
- Image extensions and processing options

**Setup:**
It is recommended to use a venv to locally contain the exact Python version and dependences needed for the photo-processing script:

```bash
cd process_photos
rm -rf .venv # If a venv is already set up and may be broken
python3.11 -m venv .venv
. .venv/bin/activate
pip install --upgrade pip
pip install -r ./requirements.txt
```
or for short
```bash
npm run setup:photos
```

## Key Modules

### Gallery Module (`site/___structure/modules/gallery.php`)

A powerful image gallery generator with automatic discovery and nested gallery support.

**Usage:**
```php
<?php
// Option 1: Explicit array of images
echo render_gallery($images = [
    [
        'filename' => 'image.jpg',
        'title' => 'Image Title',
        'description' => 'Image description',
        'altlink' => 'external-url.com',   // Optional external link
        'morelink' => 'subfolder',         // Optional subgallery link
        'moretext' => 'Series Name',       // Optional link text
        'morecount' => 5,                  // Optional manual count
    ],
    // ... more images
]);

// Option 2: Automatic discovery (scans current directory)
echo render_gallery();
?>
```

**Key Features:**

1. **Automatic Image Discovery**: When called without arguments, scans the calling file's directory for images, automatically building the gallery array

2. **Nested Gallery Support**: Can create hierarchical galleries up to 3 levels deep
   - Finds images in subdirectories
   - Generates "X more from [folder]" links
   - Recursively counts images in nested galleries

3. **Smart Thumbnail Handling**: 
   - Automatically looks for `-thumb` versions of images
   - Falls back to full image if thumbnail doesn't exist
   - Searches both local directory and `_media/images/`

4. **Flexible File Paths**: 
   - First tries root of calling file's directory
   - Falls back to `_media/images/` if not in root

5. **Lightbox Integration**: 
   - Generates `?display=filename&title=...` URLs for lightbox viewing
   - Supports external links via `altlink` parameter

6. **Progressive Enhancement**:
   - Works as standard image grid without JavaScript
   - Enhanced with lightbox when JavaScript enabled

**Auto-Discovery Behavior:**
- Ignores files starting with `.` (hidden files)
- Ignores files starting with `_` (special directories)
- Skips `-thumb` files (to avoid duplicates)
- Processes images in reverse chronological order
- For directories, uses first found image as thumbnail
- Automatically counts nested images for "more" links

### Lightbox (`site/___structure/modules/views/partials/lightbox.php`)
Progressive enhancement: works as regular links without JavaScript, enhanced with overlay and keyboard navigation when JavaScript is enabled. Activated via `?display=filename.jpg` URL parameter.


### Color Scheme and Theme System

The site has two independent but complementary appearance systems:

- **Color scheme:** Controls light or dark presentation.
- **Theme:** Controls the palette of colors used throughout the site.

Both are progressively enhanced: the CSS provides the initial appearance, while JavaScript adds interactive controls and persistent preferences.

#### Color Schemes

The color scheme system supports:

- `light`: Forces the light color scheme.
- `dark`: Forces the dark color scheme.
- Automatic: Follows the operating system's `prefers-color-scheme` preference.

The color scheme can be changed independently of the selected theme. The automatic setting removes the explicit preference so the operating system preference takes effect again.

#### Built-in Themes

Five themes are available:

- `natural` (default): Green-based palette.
- `warmer`: Yellow-orange-based palette.
- `cooler`: Blue-based palette.
- `alien`: Magenta-based palette.
- `grays`: Desaturated palette.

The themes share a common system of CSS custom properties, with theme-specific endpoint values defined in SCSS.

#### Automatic Time-of-Day Cycling

The `Auto` theme mode selects a palette based on local time, gradually changing throughout the day:

| Time | Theme |
|---|---|
| Midnight–3 AM | Cooler |
| 3 AM–9 AM | Alien |
| 9 AM–Noon | Cooler |
| Noon–3 PM | Natural |
| 3 PM–9 PM | Warmer |
| 9 PM–Midnight | Natural |

Transitions are centered around six times of day:

- Midnight: Natural → Cooler
- 3:12 AM: Cooler → Alien
- 8:48 AM: Alien → Cooler
- Noon: Cooler → Natural
- 3:12 PM: Natural → Warmer
- 8:48 PM: Warmer → Natural

Each transition has a 48-minute window, centered on its transition time. During that window, the discrete theme is `grays`, while the underlying colors are interpolated between the two surrounding themes.

This creates a brief grayscale interval between palettes rather than an abrupt change from one fully saturated theme to another.

#### Continuous Theme Preview

The footer's time-of-day slider previews the theme at any time of day. It uses the same theme schedule and interpolation logic as automatic mode, but updates immediately as the slider moves.

Selecting a fixed theme disables automatic cycling. Selecting `Auto` synchronizes the theme with the current local time again.

#### CSS Custom Property Interpolation

The theme system uses CSS custom properties to separate theme endpoints from the values currently used by the page.

Properties following the `--property-theme` naming convention provide the endpoint values used by the TypeScript theme cycler. For example:

```scss
--ho-natural-theme: 0deg;
--ho-warmer-theme: -75deg;
--ho-cooler-theme: 75deg;
--ho-alien-theme: 180deg;
```

The cycler discovers these endpoint declarations from computed root styles and interpolates the corresponding underlying properties.

Registered CSS custom properties (`@property`) allow the browser to interpolate values that would otherwise be discrete:

- Angles are interpolated along the shortest path around the hue circle.
- Colors are mixed in Oklab.
- Compatible numeric CSS values are interpolated using `calc()`.
- Unsupported or incompatible values are left to their stylesheet-defined values.

Angle properties retain continuity across the 0°/360° boundary by choosing equivalent angles nearest to their previous values.

#### Header and Footer Gradients

The header and footer have additional theme-specific sea and sky palettes.

Their hue and saturation properties are independently registered and transitioned, allowing the gradients to animate smoothly along with the rest of the theme.

During transitions into grayscale, saturation is removed before the hue changes. During transitions out of grayscale, the hue changes first and saturation returns afterward. This avoids visible hue shifts while the colors are becoming or ceasing to be grayscale.

The theme cycler normally transitions automatic updates over one minute. If the page has been suspended or otherwise misses an update for longer than the transition interval, it synchronizes immediately to the current time rather than animating through a potentially large stale change.

#### SVG Theming

External SVGs used as CSS background, mask, and list-style images can be recolored to match the active theme.

The `themeCssSvg` module:

- Fetches and transforms external SVG source.
- Replaces eligible literal SVG colors with generated CSS custom properties.
- Preserves original SVG colors as defaults.
- Allows the consuming element's custom properties to override those defaults.
- Refreshes registered SVGs when the theme, color scheme, relevant styles, or viewport changes.
- Reuses fetched SVG source when the same asset is used by multiple targets.

Authored CSS image declarations are preferred when available, preserving `var()` references in other layers such as gradients. This allows ordinary CSS transitions to continue working even when an SVG layer is transformed into a data URL.

#### Preferences and Hydration

The footer's color controls are created by `hydrateColorSwitcher()` when a footer is present.

The user's selected color scheme and theme are persisted independently in `localStorage`. The theme cycler also reports time updates to the slider and its accompanying output label.

Without JavaScript, the CSS-defined default appearance remains available; the interactive controls and automatic time-based behavior are progressive enhancements.

## Design System

The site uses a configurable design system based on CSS custom properties and SCSS mixins.

### Spacing System (`__styles/modules/root/layout/spacing.scss`)

Responsive spacing that scales with viewport and font size:

```scss
--spacingFactor: 1;        // Multiplier for spacing
--spacingRel: clamp(       // Relative to local font size
  0.5rem, 
  calc(100vw / 60),
  calc(var(--spacingFactor) * 1em)
);
--spacingAbs: clamp(       // Relative to root font size
  0.5rem,
  calc(100vw / 60),
  calc(var(--spacingFactor) * 1rem)
);
```

### Rounding System (`__styles/modules/root/layout/rounding.scss`)

Border radius that coordinates with spacing:

```scss
--roundingFactor: 1;       // Multiplier for rounding
--rounding: calc(var(--spacing) * var(--roundingFactor));
```

### Breakpoints (`__styles/modules/root/layout/breakpoints.scss`)

Mobile-first breakpoint system:

```scss
$bp1: 20rem;   // 320px  - Small phones
$bp2: 40rem;   // 640px  - Large phones / small tablets
$bp3: 60rem;   // 960px  - Tablets / small laptops
$bp4: 80rem;   // 1280px - Desktops / large screens
```

Available as both SCSS variables and CSS custom properties for use in media queries and JavaScript.
- Respects `prefers-reduced-motion` media query
- Allows manual toggle via footer control
- Affects slide, fade, and scroll animations

## Development Principles

- **Progressive Enhancement**: Core functionality works without JavaScript or CSS
- **Semantic HTML**: Meaningful markup that works universally
- **Separation of Concerns**: Structure (HTML/PHP), presentation (CSS/SCSS), and behavior (JavaScript/TypeScript) remain independent
- **Performance First**: Vanilla technologies for lightweight, fast experiences
- **Accessibility**: Built-in support for screen readers and assistive technologies
- **No Framework Dependence**: Easy to understand and modify with just vanilla web tech knowledge
- **Cascading Architecture**: Each level of the URL hierarchy can add styles, scripts, and content

## Browser Support

- **Basic functionality**: All browsers (even with CSS/JS disabled)
- **Enhanced features**: Modern browsers with CSS3 and ES6 support
- **Optimal experience**: Latest browsers with full progressive enhancement features

## TypeScript & SCSS

The project uses TypeScript and SCSS for better development experience:

- **TypeScript**: Provides type safety and better IDE support, compiles to clean ES6 JavaScript modules
- **SCSS**: Enables variables, nesting, and mixins for maintainable styles, compiles to standard CSS

Both compiled outputs (`.js` and `.css` files) are committed to the repository for direct browser use and easier deployment.

## Documentation

All code is self-documenting using standard documentation formats:

- **PHP**: PHPDoc format with `@var`, `@param`, `@return`, `@uses`, etc.
- **SCSS**: SassDoc format with `@group`, `@type`, `@see`, `@require`, etc.
- **TypeScript**: TSDoc/JSDoc format with type annotations and descriptions

This ensures IDE autocomplete, hover documentation, and the ability to generate comprehensive API documentation.

### Generating Documentation

To generate HTML documentation from the inline comments:

**For PHP (using phpDocumentor):**
```bash
# phpDocumentor is already bundled locally

# Generate docs
npm run document:php
```

**For SCSS (using SassDoc):**
```bash
# SassDoc is run via npx; agree (y) to installing it when first running

# Generate docs
npm run document:sass
```

**For TypeScript (using TypeDoc):**
```bash
# TypeDoc is run via npx; agree (y) to installing it when first running

# Generate docs
npm run document:ts
```

**For all at once:**
```bash
# Generate all docs
npm run document
```

The generated documentation will be created in the `docs/` directory and can be viewed by opening the `index.html` file in each subdirectory.

`npm run watch:docs` (included in `npm run dev`) runs these automatically whenever you commit, scoped to whichever of PHP/SCSS/TypeScript that commit actually touched.


## Testing Setup

The project includes automated testing for **PHP**, **TypeScript/JavaScript**, and **Python**.

### PHP

- **Test runner:** PHPUnit
- **Test location:** `_site/___structure/tests/`

Run PHP tests:

```bash
npm run test:php
```

### JavaScript / TypeScript

- **Test runner:** Vitest
- **Test location:** `_site/__scripts/`
- **Test files:** `*.test.ts` and `*.test.js`

Run TypeScript tests:

```bash
npm run test:ts
```

This runs Vitest once, with V8 coverage reporting enabled. The report includes statement, branch, function, and line coverage.

DOM-dependent tests use jsdom where appropriate:

```typescript
// @vitest-environment jsdom
```

Tests should exercise behavior as well as pure helper functions where practical. For example, the color theme tests cover both the time-to-theme calculations and the browser-facing theme cycler, including its CSS custom property handling, transitions, timers, and cleanup.

### Python

- **Test runner:** `pytest`  
- **Test location:** `process_photos/tests/`  
- **Dummy test:** `test_dummy.py`

```python
import process_photos

def test_dummy():
    """Vacuous test to ensure pytest runs and exits cleanly."""
    assert True
```

Run Python tests:

```bash
npm run test:py
```

This ensures the test runner exits immediately, even without real tests.

**Test isolation:** `process_photos/tests/conftest.py` defines an `autouse` fixture that patches `base_dir` to a fresh temporary directory for every test, automatically. This exists because a test that mocks part of the photo-processing pipeline but not all of it can end up running real logic against a real directory path — which, once, actually overwrote real gallery files with test data. Any new test that needs to hand a directory listing to a mocked `os.walk()` should build that listing from the fixture's own return value, not from `base_dir` imported directly at the top of the file — that import is bound before the fixture ever runs, so it still points at the real directory.

### How to Add New Tests

#### PHP

Add new classes extending `PHPUnit\Framework\TestCase` in `__structure/tests/`. Each test method should start with `test`. Example:

```php
class MyFeatureTest extends TestCase
{
    public function testSomething(): void
    {
        $this->assertEquals(42, my_function());
    }
}
```

#### JavaScript/TypeScript

Add new `.test.ts` or `.test.js` files in `__scripts/`. Use `describe` and `it` blocks:

```typescript
import { describe, it, expect } from 'vitest'

describe('my feature', () => {
  it('should do something', () => {
    expect(myFunction()).toBe(42)
  })
})
```

#### Python

Add new `.py` files in `process_photos/tests/`. Each file should contain functions starting with `test_`. Example:

```python
def test_my_function():
    result = my_function()
    assert result == expected_value
```


## npm Scripts Reference

```bash
npm run setup:photos                   # Sets up venv and dependencies for photo-processing script
npm run process:photos                 # Run photo-processing script in a venv in /photos
npm run watch:photos                   # Watch photos/, process new batches, sync the result to staging

npm run process:sass                   # One-shot compile SCSS to CSS
npm run process:ts                     # One-shot compile TypeScript to JavaScript
npm run serve:php                      # Start PHP development server only

npm run watch:code                     # Watch ___structure/__scripts/__styles: test, compile, local health check
npm run watch:pages                    # Watch page content files: health-check + HTML-validate the page that changed
npm run watch:ppp                      # Watch process_photos's own source, run test:py
npm run watch:docs                     # Watch for new commits, run autodoc for whatever supported file types changed
npm run watch:npm                      # Run npm update at startup and once a day thereafter
npm run watch:stage                    # Watch for new pushes to origin/main, run the safe staging deploy

npm run dev                            # Start all of the above watchers and php server concurrently


npm run test:php                       # Run PHP tests with PHPUnit
npm run test:ts                        # Run TypeScript tests with vitest
npm run test:py                        # Run Python tests with pytest

npm run test                           # Run all tests


npm run document:php                   # Generate PHP documentation
npm run document:sass                  # Generate SASS documentation
npm run document:ts                    # Generate TypeScript documentation

npm run document                       # Generate all documentation


npm run check:links                    # Recursively crawl the local site for broken links/images


npm run health:local                   # Check health of the local dev server
npm run health:stage                   # Check health of the staging deployment
npm run snapshot:stage                 # Create a snapshot of the staging deployment
npm run rollback:stage                 # Restore staging to its latest snapshot
npm run tidy:stage                     # Clean up old staging snapshots
npm run stage:code                     # Pull the latest code onto staging via git
npm run stage:photos                   # Sync photos to staging via rsync
npm run stage:code:safe                # Safely deploy code to staging, between health checks; roll back on failure


npm run health:prod                    # Check health of the production deployment
npm run snapshot:prod                  # Create snapshot of the production deployment
npm run rollback:prod                  # Restore production to its latest snapshot
npm run deploy:clean                   # Overwrite production deployment with staging
npm run deploy:update:structure        # Overwrite core structure of production from staging
npm run deploy:update:content          # Update non-core content of production deployment from staging
npm run deploy:update                  # Safely update production deployment from the previous two scripts
npm run deploy:legacy                  # Safely repopulate production deployment from legacy archive
npm run tidy:prod                      # Clean up old production snapshots

npm run deploy:safe                    # Safely deploy to production, between health checks; roll back on failure
```

## Contact

- **Email**: [forrest@geekofalltrades.org](mailto:forrest@geekofalltrades.org)
- **Website**: [geekofalltrades.org](https://geekofalltrades.org)
- **GitHub**: [github.com/Pfhorrest/geekofalltrades.org](https://github.com/Pfhorrest/geekofalltrades.org)

---

*A testament to the principle that modern web development doesn't require abandoning the fundamentals that made the web accessible and universal in the first place.*