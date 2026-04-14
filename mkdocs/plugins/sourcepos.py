"""
MkDocs plugin for accurate source position tracking using cmarkgfm.
This plugin replaces the default Python-Markdown processor with cmarkgfm
to get exact data-sourcepos attributes for line-accurate comment systems.

sourcepos.py is Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.

This file contains proprietary software owned by Scorchsoft Ltd and is protected 
by copyright law. This software is provided under license and may not be copied, 
modified, distributed, or used except as expressly permitted under the terms of 
the applicable license agreement.

CONFIDENTIAL AND PROPRIETARY: This file contains trade secrets and confidential 
information of Scorchsoft Ltd. Any unauthorized disclosure, reproduction, or use 
of this material is strictly prohibited.

LICENSE RESTRICTIONS: While portions of this codebase may be delivered to customers 
as part of their project, this specific file remains the exclusive intellectual 
property of Scorchsoft Ltd and is not transferable. Use is restricted to serving 
documentation for the customer's specific project only.

This file forms part of Scorchsoft-Owned Operational Content under the
Velocity-Sprints™ Agreement. It is not Project IP, Background IP, or a licensed
Scorchsoft Product. No rights are granted to copy, modify, distribute, or use
this material outside Scorchsoft’s own service delivery processes, except with
Scorchsoft’s prior written consent.
"""

from mkdocs.plugins import BasePlugin
from mkdocs.config import config_options
import re

try:
    from cmarkgfm import github_flavored_markdown_to_html
    from cmarkgfm.cmark import Options
    CMARKGFM_AVAILABLE = True
    CMARKGFM_ERROR = None
except ImportError as e:
    CMARKGFM_AVAILABLE = False
    CMARKGFM_ERROR = str(e)
except Exception as e:
    CMARKGFM_AVAILABLE = False
    CMARKGFM_ERROR = f"Unexpected error importing cmarkgfm: {str(e)}"


class SourcePosPlugin(BasePlugin):
    """MkDocs plugin that adds accurate source position data to HTML elements."""
    
    config_scheme = (
        ('enabled', config_options.Type(bool, default=True)),
        ('convert_sourcepos_to_line', config_options.Type(bool, default=True)),
    )
    
    def on_config(self, config):
        """Check if cmarkgfm is available."""
        if self.config['enabled'] and not CMARKGFM_AVAILABLE:
            error_msg = (
                "cmarkgfm is required for the sourcepos plugin but could not be imported. "
                f"Error details: {CMARKGFM_ERROR or 'Unknown import error'}. "
                "Try: pip install cmarkgfm"
            )

            raise ImportError(error_msg)
        return config
    
    def on_page_markdown(self, markdown, page, config, files):
        """Store original markdown for later line number processing."""
        if not self.config['enabled']:
            return markdown
            
        # Store the original markdown for line counting
        page._original_markdown = markdown
        return markdown
    
    def on_page_content(self, html, page, config, files):
        """Add line numbers to the HTML content processed by MkDocs."""
        if not self.config['enabled']:
            return html
            
        # Try to get accurate source positions using cmarkgfm if available
        if CMARKGFM_AVAILABLE and hasattr(page, '_original_markdown'):
            try:
                # Generate source positions using cmarkgfm as reference
                source_html = self._generate_sourcepos_html(page._original_markdown)
                if 'data-sourcepos' in source_html or 'data-md-line' in source_html:
                    # Transfer source positions to the actual HTML
                    html = self._transfer_sourcepos_to_html(source_html, html)
                else:
                    # Fallback: add basic line numbers
                    html = self._add_basic_line_numbers(html, page._original_markdown)
            except Exception as e:
                # If anything fails, fall back to basic line numbers
                html = self._add_basic_line_numbers(html, page._original_markdown)
        elif hasattr(page, '_original_markdown'):
            # No cmarkgfm available, use basic line numbers
            html = self._add_basic_line_numbers(html, page._original_markdown)
            
        return html
    
    def _convert_sourcepos_to_line(self, html):
        """
        Convert data-sourcepos attributes to simpler data-md-line attributes.
        data-sourcepos format: "start_line:start_col-end_line:end_col"
        We extract just the start_line for data-md-line.
        """
        def extract_line_number(match):
            sourcepos = match.group(2)
            # Extract start line from "start_line:start_col-end_line:end_col"
            try:
                start_line = sourcepos.split(':')[0]
                tag = match.group(1)
                other_attrs = match.group(3) or ''
                
                # Replace data-sourcepos with data-md-line
                return f'<{tag} data-md-line="{start_line}"{other_attrs}>'
            except (IndexError, ValueError):
                # If parsing fails, keep original
                return match.group(0)
        
        # Pattern to match HTML tags with data-sourcepos
        pattern = r'<([^>]+?)\s+data-sourcepos="([^"]+)"([^>]*)>'
        result = re.sub(pattern, extract_line_number, html)
        
        return result

    
    def _add_basic_line_numbers(self, html, original_markdown):
        """Direct text matching to find actual line numbers in markdown."""
        markdown_lines = original_markdown.split('\n')
        
        def add_line_to_element(match):
            tag = match.group(1)
            attributes = match.group(2) or ''
            
            # Skip if already has line number
            if 'data-md-line=' in attributes:
                return match.group(0)
            
            # Extract text content from this HTML element
            full_match = match.group(0)
            # Look ahead in HTML to get content
            match_start = match.start()
            match_end = match.end()
            
            # Get a larger snippet around this element to extract text
            snippet_start = max(0, match_start - 50)
            snippet_end = min(len(html), match_end + 500)  # Increased for longer headings
            html_snippet = html[snippet_start:snippet_end]
            
            # Extract clean text content
            text_content = ""
            # Look for text after the opening tag
            after_tag = html_snippet[match_end - snippet_start:]
            
            # For headings, we need to extract all text before the headerlink anchor
            if tag.startswith('h'):
                # Look for heading content - may include nested tags like <strong>
                # First try to find content up to headerlink
                heading_match = re.search(r'>(.+?)(?:<a\s+class="headerlink"|$)', after_tag[:300], re.DOTALL)
                if heading_match:
                    # Extract all text, removing nested HTML tags
                    raw_content = heading_match.group(1)
                    text_content = re.sub(r'<[^>]+>', ' ', raw_content).strip()
                    # Clean up HTML entities and extra whitespace
                    text_content = re.sub(r'\s+', ' ', text_content)
                    text_content = text_content.replace('&nbsp;', ' ').replace('&amp;', '&')
                    # Also try extracting just alphabetic content for better matching
                    if not text_content or len(text_content.strip()) < 3:
                        # Fallback: extract any text between tags
                        text_matches = re.findall(r'>([^<]+)<', after_tag[:300])
                        if text_matches:
                            text_content = ' '.join(t.strip() for t in text_matches if t.strip())
                            text_content = re.sub(r'\s+', ' ', text_content)
            else:
                # For other elements, use the simpler approach
                text_match = re.search(r'>([^<]+)', after_tag)
                if text_match:
                    text_content = text_match.group(1).strip()
                    # Clean up HTML entities and extra whitespace
                    text_content = re.sub(r'\s+', ' ', text_content)
                    text_content = text_content.replace('&nbsp;', ' ').replace('&amp;', '&')
                
            # Find this text in the markdown
            found_line = None
            if text_content:  # Remove minimum length requirement for headings
                # For headings, try to match more aggressively
                if tag.startswith('h'):
                    # Remove emoji and extra spaces for matching
                    search_text = re.sub(r'[^\w\s-]', '', text_content).strip()
                    search_text = re.sub(r'\s+', ' ', search_text)
                else:
                    search_text = text_content[:50] if len(text_content) > 50 else text_content
                
                for line_num, line in enumerate(markdown_lines, 1):
                    line_content = line.strip()
                    if not line_content:
                        continue
                    
                    # Check if this is a heading line in markdown
                    is_heading = line_content.startswith('#')
                    
                    # Remove markdown formatting for comparison
                    clean_line = re.sub(r'^#+\s*', '', line_content)  # Remove headers
                    clean_line = re.sub(r'^\*\s*', '', clean_line)    # Remove bullets
                    clean_line = re.sub(r'^\d+\.\s*', '', clean_line) # Remove numbers
                    clean_line = re.sub(r'\*\*(.*?)\*\*', r'\1', clean_line)  # Remove bold
                    clean_line = re.sub(r'\*(.*?)\*', r'\1', clean_line)      # Remove italic
                    clean_line = re.sub(r'`(.*?)`', r'\1', clean_line)        # Remove code
                    clean_line = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', clean_line)  # Remove links
                    
                    # For headings, also remove emojis and normalize
                    if tag.startswith('h') and is_heading:
                        clean_line_normalized = re.sub(r'[^\w\s-]', '', clean_line).strip()
                        clean_line_normalized = re.sub(r'\s+', ' ', clean_line_normalized)
                        
                        # Direct match on normalized text
                        if search_text and clean_line_normalized:
                            if search_text.lower() == clean_line_normalized.lower():
                                found_line = line_num
                                break
                            # Also check if one contains the other
                            if search_text.lower() in clean_line_normalized.lower() or clean_line_normalized.lower() in search_text.lower():
                                found_line = line_num
                                break
                    
                    # Check if the HTML text appears in this markdown line
                    if search_text in clean_line or clean_line in search_text:
                        found_line = line_num
                        break
                    
                    # Fuzzy match for similar content
                    if len(clean_line) > 10 and len(search_text) > 10:
                        # Check word overlap
                        line_words = set(clean_line.lower().split())
                        text_words = set(search_text.lower().split())
                        if line_words and text_words:
                            overlap = len(line_words.intersection(text_words))
                            total = min(len(line_words), len(text_words))
                            if total > 0 and overlap / total > 0.5:  # 50% word overlap
                                found_line = line_num
                                break
            
            # Apply the line number if found
            if found_line:
                if attributes.strip():
                    attributes = f' data-md-line="{found_line}"{attributes}'
                else:
                    attributes = f' data-md-line="{found_line}"'
            
            return f'<{tag}{attributes}>'
        
        # Apply line numbers to major HTML elements
        # Fixed pattern: no space required between tag name and attributes
        elements_pattern = r'<(h[1-6]|p|li|blockquote|div|pre|table)(\s+[^<>]*)?>'
        return re.sub(elements_pattern, add_line_to_element, html)
    
    def _generate_sourcepos_html(self, markdown):
        """Generate HTML with source positions using cmarkgfm."""
        if not CMARKGFM_AVAILABLE:
            return ""
            
        try:
            # Try different ways to enable source positions in cmarkgfm
            if hasattr(Options, 'SOURCEPOS'):
                html = github_flavored_markdown_to_html(markdown, options=Options.SOURCEPOS)
            elif hasattr(Options, 'CMARK_OPT_SOURCEPOS'):
                html = github_flavored_markdown_to_html(markdown, options=Options.CMARK_OPT_SOURCEPOS)
            else:
                # Try the direct constant value (512 is SOURCEPOS in cmark)
                html = github_flavored_markdown_to_html(markdown, options=512)
            
            # Convert to data-md-line format
            if self.config['convert_sourcepos_to_line']:
                html = self._convert_sourcepos_to_line(html)
                
            return html
        except Exception:
            return ""
    
    def _transfer_sourcepos_to_html(self, source_html, target_html):
        """Transfer source position data from reference HTML to target HTML."""
        # Extract line mappings from source HTML
        line_mappings = {}
        
        # Find all elements with data-md-line in source
        source_pattern = r'<(h[1-6]|p|li|blockquote|div|pre|table)[^>]*data-md-line="(\d+)"[^>]*>'
        for match in re.finditer(source_pattern, source_html):
            tag = match.group(1)
            line_num = match.group(2)
            content_snippet = self._extract_content_snippet(match.group(0), source_html, match.start())
            if content_snippet:
                line_mappings[content_snippet] = line_num
        
        # Apply line numbers to similar elements in target HTML
        def add_line_number(match):
            tag = match.group(1)
            attributes = match.group(2) or ''
            
            # Skip if already has line number
            if 'data-md-line=' in attributes:
                return match.group(0)
            
            # Try to find matching content
            content_snippet = self._extract_content_snippet(match.group(0), target_html, match.start())
            if content_snippet and content_snippet in line_mappings:
                line_num = line_mappings[content_snippet]
                if attributes.strip():
                    attributes = f' data-md-line="{line_num}"{attributes}'
                else:
                    attributes = f' data-md-line="{line_num}"'
            
            return f'<{tag}{attributes}>'
        
        target_pattern = r'<(h[1-6]|p|li|blockquote|div|pre|table)(\s+[^<>]*)?>'
        return re.sub(target_pattern, add_line_number, target_html)
    
    def _extract_content_snippet(self, tag_html, full_html, tag_start):
        """Extract a content snippet for matching elements between HTML documents."""
        # Find the closing tag
        tag_name = re.match(r'<(\w+)', tag_html).group(1)
        
        # Look for content after the opening tag
        search_area_start = tag_start + len(tag_html)
        
        # Find the closing tag to define a search area.
        # This is naive for nested tags but might be enough here.
        end_tag_match = re.search(f'</{tag_name}>', full_html[search_area_start:])
        
        if end_tag_match:
            search_area = full_html[search_area_start : search_area_start + end_tag_match.start()]
        else:
            # If no closing tag, just take a reasonable snippet
            search_area = full_html[search_area_start : search_area_start + 200]

        # Extract text by removing all tags
        clean_content = re.sub('<[^>]+>', '', search_area)
        # Remove special marker characters like paragraph symbol used by headerlink anchor
        clean_content = clean_content.replace('¶', '').replace('&para;', '')
        # Remove HTML entities
        clean_content = clean_content.replace('&nbsp;', ' ').replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>')
        # Collapse whitespace and strip
        clean_content = re.sub(r'\s+', ' ', clean_content).strip()
        
        if clean_content:
            # Normalize to lowercase to ensure consistent matching
            clean_content_normalized = clean_content.lower()
            return clean_content_normalized[:30]
            
        return None