# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Scorchsoft MkDocs boilerplate for creating velocity planning documentation. The project provides a complete documentation framework with custom themes, plugins, and build processes designed for customer-facing project documentation.

## Common Commands

### Development
- **Install dependencies**: `pip install -r docs-requirements.txt`
- **Install custom plugins**: `pip install -e .`
- **Serve documentation locally**: `mkdocs serve`
- **Build for production**: `bash scripts/build_and_fix.sh` (recommended for portal deployment)
- **Basic build**: `mkdocs build`

### Testing
No specific test suite exists for this documentation project.

### Linting
No specific linting commands defined.

## Architecture & Structure

### Core Components

**Custom MkDocs Plugin** (`plugins/sourcepos.py`)
- Provides accurate line number tracking for the comment system
- Uses `cmarkgfm` to replace MkDocs' default markdown processor
- Adds `data-md-line` attributes to HTML elements for precise source mapping
- Critical for the portal's comment functionality

**Build System** (`scripts/build_and_fix.sh`)
- Builds MkDocs site with `mkdocs build`
- Fixes all relative links to include `index.html` for proper navigation
- Updates Scorchsoft logo URLs, navigation links, and search index
- Handles Mermaid diagrams safely during link fixing

**Theme Configuration** (`mkdocs.yml`)
- Material theme with Scorchsoft branding (orange primary color)
- Configured for both light and dark modes
- Includes comprehensive plugin setup for enhanced functionality
- Navigation structure for typical project documentation

### Documentation Structure
- `docs/index.md`: Main overview page
- `docs/specification/`: Technical specifications and requirements
- `docs/project/`: Sprint planning and quote information
- `docs/supporting-docs/`: Additional documentation
- `docs/assets/`: CSS, JavaScript, images, and templates

### Key Dependencies
- **MkDocs Material**: Core theme and functionality
- **cmarkgfm**: Source position tracking for comments
- **Various plugins**: Search, git revision dates, PDF generation, Mermaid diagrams

## Development Notes

### When Copying to New Projects
1. Copy required files: `docs/`, `plugins/`, `mkdocs.yml`, `docs-requirements.txt`, `setup.py`
2. Update `mkdocs.yml` with project-specific name and URLs
3. Customize branding in `docs/assets/` if needed
4. Always run `pip install -e .` after copying to install the custom sourcepos plugin

### Important Considerations
- The `sourcepos.py` plugin is Scorchsoft proprietary IP and should not be modified without permission
- Use `bash scripts/build_and_fix.sh` for portal deployments as it fixes navigation links
- Mermaid diagrams are handled specially during the build process to preserve their content
- Search functionality requires the link fixing process to work correctly

### Comment System Storage Architecture

**Project-Specific Storage** (Updated October 2025)

The comment system uses project-specific storage keys to prevent comment data leakage between different projects:

- **Storage Key Format**: `mkdocs-comments-p{projectId}`
- **Requirements**: Requires `window.customerPortalContext.projectId` from Laravel backend
- **Automatic Migration**: On first load, comments are automatically migrated from the old shared storage key (`mkdocs-comments`) to project-specific keys
- **URL Filtering**: During migration, comments are filtered by URL path pattern `/docs/{customerSlug}/{projectSlug}/` to ensure only relevant comments are migrated

**Implementation Details**:
- Primary implementation in `docs/assets/js/comment-engine.js`
- Backup version maintained in `docs/assets/js/comment-engine-backup.js`
- Modular version in `docs/assets/js/modules/comment-storage.js`
- Storage validation occurs in the `CommentEngine` constructor - the system will not initialize without a valid projectId

**Migration Process**:
When users first load a page after this update:
1. System checks for comments in project-specific key
2. If none found, checks old shared key `mkdocs-comments`
3. Filters comments by project URL path
4. Saves filtered comments to new project-specific key
5. Migration logs appear in browser console with 🔄 and ✅ prefixes

### Documentation Guidelines
**Source of Truth**: All documentation creation must follow `AGENTS-DOCS.md` which contains comprehensive guidelines for AI agents working on Scorchsoft documentation projects.

Key principles from `AGENTS-DOCS.md`:
- Use UK spelling and grammar conventions
- Write for both technical and non-technical audiences
- No emojis in documentation content
- Explain context before listing requirements
- Use Mermaid diagrams where they aid understanding
- AI is a drafter, not the author - all content requires human review
- Focus on lightweight but meaningful documentation
- Never generate "AI slop" or undeliverable promises

**Always consult `AGENTS-DOCS.md` for complete writing style rules, content creation guidelines, and document-type specific requirements before creating or editing any documentation.**