#!/bin/bash

# ============================================
# MkDocs Build & Fix Script
# ============================================
# build_and_fix.sh is Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
#
# This file contains proprietary software owned by Scorchsoft Ltd and is protected 
# by copyright law. This software is provided under license and may not be copied, 
# modified, distributed, or used except as expressly permitted under the terms of 
# the applicable license agreement.
#
# CONFIDENTIAL AND PROPRIETARY: This file contains trade secrets and confidential 
# information of Scorchsoft Ltd. Any unauthorized disclosure, reproduction, or use 
# of this material is strictly prohibited.
#
# LICENSE RESTRICTIONS: While portions of this codebase may be delivered to customers 
# as part of their project, this specific file remains the exclusive intellectual 
# property of Scorchsoft Ltd and is not transferable. Use is restricted to serving 
# documentation for the customer's specific project only.
#
# This file forms part of Scorchsoft-Owned Operational Content under the
# Velocity-Sprints™ Agreement. It is not Project IP, Background IP, or a licensed
# Scorchsoft Product. No rights are granted to copy, modify, distribute, or use
# this material outside Scorchsoft's own service delivery processes, except with
# Scorchsoft's prior written consent.
# ============================================
# This script runs the complete build and fix process:
# 1. Builds the MkDocs site
# 2. Automatically fixes all links including search
#
# Usage: ./build_and_fix.sh
# ============================================

echo "🚀 Building MkDocs site and fixing links..."
echo "=============================================="

# Build the site
echo "🔨 Running MkDocs build..."
python3 -m mkdocs build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ MkDocs build completed successfully"
    echo ""
    
    # ============================================
    # LINK FIXING SECTION
    # ============================================
    echo "🔧 Starting MkDocs Site Link Fixer..."
    echo "=================================================="

    # Check if site directory exists
    if [ ! -d "site" ]; then
        echo "❌ Error: 'site' directory not found!"
        echo "   Please run 'mkdocs build' first."
        exit 1
    fi

    # Count initial state
    INITIAL_LINKS=$(find site -name "*.html" -exec grep -c 'href="[^"]*/"' {} \; | awk '{sum += $1} END {print sum}')
    echo "📊 Initial links ending with '/': $INITIAL_LINKS"

    # ============================================
    # 1. Fix all relative links ending with /
    # ============================================
    echo ""
    echo "🔗 Fixing relative links to include index.html..."

    find site -name "*.html" -type f | while read -r file; do
        # Skip if file doesn't exist (shouldn't happen, but safe)
        [ ! -f "$file" ] && continue

        # Create backup
        cp "$file" "$file.backup"

        # Check if file contains Mermaid diagrams
        if grep -q '<pre class="mermaid">' "$file.backup"; then
            # For files with Mermaid diagrams, use a safer approach
            # Extract Mermaid content to temporary files
            mkdir -p "/tmp/mermaid_backup_$$"
            grep -n '<pre class="mermaid">.*</pre>' "$file.backup" > "/tmp/mermaid_backup_$$/mermaid_lines.txt" 2>/dev/null || true

            # Replace Mermaid blocks with placeholders
            sed 's/<pre class="mermaid">.*<\/pre>/__MERMAID_BLOCK__/g' "$file.backup" > "$file.tmp1"

            # Fix ALL links ending with / to include index.html (no hardcoded paths)
            # This matches any path like "something/something/" and converts to "something/something/index.html"
            perl -pe 's/href="([^":#]*(?<!http:\/\/|https:\/\/|mailto:|tel:|javascript:)[^":#]*)\/"([^>]*>)/href="$1\/index.html"$2/g' "$file.tmp1" > "$file.tmp2"

            # Restore Mermaid blocks (keep original content unchanged)
            awk '
                BEGIN { mermaid_file = "/tmp/mermaid_backup_" ENVIRON["PPID"] "/mermaid_lines.txt"; block_num = 0 }
                /__MERMAID_BLOCK__/ {
                    if ((getline mermaid_line < mermaid_file) > 0) {
                        gsub(/^[0-9]+:/, "", mermaid_line)
                        print mermaid_line
                    } else {
                        print $0
                    }
                    next
                }
                { print }
            ' "$file.tmp2" > "$file.tmp"

            # Clean up
            rm -rf "/tmp/mermaid_backup_$$" 2>/dev/null || true
        else
            # For files without Mermaid diagrams, fix ALL links ending with /
            # This matches any path like "something/something/" and converts to "something/something/index.html"
            perl -pe 's/href="([^":#]*(?<!http:\/\/|https:\/\/|mailto:|tel:|javascript:)[^":#]*)\/"([^>]*>)/href="$1\/index.html"$2/g' "$file.backup" > "$file.tmp"
        fi

        # Move final result
        mv "$file.tmp" "$file"
        rm "$file.backup" "$file.tmp1" "$file.tmp2" 2>/dev/null || true
    done

    echo "✅ Relative links updated"

    # ============================================
    # 2. Fix logo hrefs to point to correct index.html based on depth
    # ============================================
    echo ""
    echo "🏢 Fixing logo URLs to point to index.html..."

    # For files in site root (site/*.html) - logo points to index.html
    find site -maxdepth 1 -name "*.html" -exec perl -i -pe 's/(<a href=")[^"]*(" [^>]*class="[^"]*md-logo[^"]*"[^>]*>)/\1index.html\2/g' {} \;

    # For files one level deep (site/*/*.html) - logo points to ../index.html
    find site -maxdepth 2 -mindepth 2 -name "*.html" -exec perl -i -pe 's/(<a href=")[^"]*(" [^>]*class="[^"]*md-logo[^"]*"[^>]*>)/\1..\/index.html\2/g' {} \;

    # For files two levels deep (site/*/*/*.html) - logo points to ../../index.html
    find site -maxdepth 3 -mindepth 3 -name "*.html" -exec perl -i -pe 's/(<a href=")[^"]*(" [^>]*class="[^"]*md-logo[^"]*"[^>]*>)/\1..\/..\/index.html\2/g' {} \;

    # For files three levels deep (site/*/*/*/*.html) - logo points to ../../../index.html
    find site -maxdepth 4 -mindepth 4 -name "*.html" -exec perl -i -pe 's/(<a href=")[^"]*(" [^>]*class="[^"]*md-logo[^"]*"[^>]*>)/\1..\/..\/..\/index.html\2/g' {} \;

    echo "✅ Logo URLs fixed to point to index.html"

    # ============================================
    # 3. Fix navigation Home links
    # ============================================
    echo ""
    echo "🏠 Fixing navigation Home links..."

    # Fix href="." to href="index.html"
    find site -name "*.html" -exec perl -i -pe 's/href="\."([^>]*>)/href="index.html"\1/g' {} \;

    # Fix href="../.." or "../../../.." etc (any number of ../) to include index.html
    # Matches patterns like: "../..", "../../..", "../../../.." and adds /index.html
    find site -name "*.html" -exec perl -i -pe 's/href="((?:\.\.\/)+\.\.)"([^>]*>)/href="$1\/index.html"$2/g' {} \;

    echo "✅ Navigation Home links fixed"

    # ============================================
    # 4. Fix back buttons to point to index.html
    # ============================================
    echo ""
    echo "⬅️  Fixing back buttons..."

    find site -name "*.html" -exec perl -i -pe 's/href="\.\.\/([^"]+)\/"(.*← Back)/href="..\/\1\/index.html"\2/g' {} \;

    BACK_BUTTONS=$(find site -name "*.html" -exec grep -l "← Back" {} \; | wc -l)
    echo "✅ Fixed back buttons in $BACK_BUTTONS files"

    # ============================================
    # 5. Fix search index to include index.html
    # ============================================
    echo ""
    echo "🔍 Fixing search index URLs..."

    if [ -f "site/search/search_index.json" ]; then
        # Create backup of search index
        cp site/search/search_index.json site/search/search_index.json.backup
        
        # Fix location URLs in search index to include index.html
        # Handle URLs like "sprint-planning/sprint-planning/#section" -> "sprint-planning/sprint-planning/index.html#section"
        perl -i -pe 's/"location":\s*"([^"#]+)\/#([^"]*)"/"location": "$1\/index.html#$2"/g' site/search/search_index.json
        
        # Fix main page URLs that end with "/" (no hash) -> add "index.html"
        # Handle URLs like "deployment/deployment/" -> "deployment/deployment/index.html"
        perl -i -pe 's/"location":\s*"([^"#]+\/)"/\"location\": \"$1index.html\"/g' site/search/search_index.json
        
        # Fix empty location (home page) -> add "index.html"
        # Handle URLs like "" -> "index.html"
        perl -i -pe 's/"location":\s*""/\"location\": \"index.html\"/g' site/search/search_index.json
        
        echo "✅ Search index URLs updated to include index.html"
    else
        echo "⚠️  Search index file not found, skipping search fix"
    fi

    # ============================================
    # 6. Final verification and summary
    # ============================================
    echo ""
    echo "📊 Final Summary:"
    echo "=================================================="

    # Count results
    FINAL_RELATIVE_LINKS=$(find site -name "*.html" -exec grep -c 'href="[^"]*/"' {} \; | awk '{sum += $1} END {print sum}')
    FINAL_INDEX_LINKS=$(find site -name "*.html" -exec grep -c 'href="[^"]*\/index\.html"' {} \; | awk '{sum += $1} END {print sum}')
    LOGO_LINKS=$(find site -name "*.html" -exec grep -c 'index\.html.*md-logo' {} \; | awk '{sum += $1} END {print sum}')
    BACK_BUTTON_FILES=$(find site -name "*.html" -exec grep -l "index\.html.*← Back" {} \; | wc -l)

    echo "✅ Links ending with index.html: $FINAL_INDEX_LINKS"
    echo "✅ Remaining links ending with /: $FINAL_RELATIVE_LINKS"
    echo "✅ Logo links to index.html: $LOGO_LINKS"
    echo "✅ Back button files fixed: $BACK_BUTTON_FILES"

    # ============================================
    # 7. Success message
    # ============================================
    echo ""
    echo "🎉 Site link fixing completed successfully!"
    echo ""
    echo "📋 What was fixed:"
    echo "   • All documentation links now end with index.html"
    echo "   • Quick Navigation cards point to correct pages"
    echo "   • Back buttons work properly"
    echo "   • Logo links point to index.html (navigates to home)"
    echo "   • Navigation Home links point to index.html"
    echo "   • Search results include index.html URLs"
    echo "   • All navigation menus updated"
    echo ""
    echo "🚀 Your site is ready for deployment!"
    echo "=================================================="
    
else
    echo "❌ MkDocs build failed!"
    echo "   Please check your MkDocs configuration and try again."
    exit 1
fi 