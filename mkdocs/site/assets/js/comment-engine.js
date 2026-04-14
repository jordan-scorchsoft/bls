/**
 * MkDocs Comment System
 * Figma-style commenting for documentation pages
 * 
 * comment-engine.js is Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 * 
 * This file contains proprietary software owned by Scorchsoft Ltd and is protected 
 * by copyright law. This software is provided under license and may not be copied, 
 * modified, distributed, or used except as expressly permitted under the terms of 
 * the applicable license agreement.
 * 
 * CONFIDENTIAL AND PROPRIETARY: This file contains trade secrets and confidential 
 * information of Scorchsoft Ltd. Any unauthorized disclosure, reproduction, or use 
 * of this material is strictly prohibited.
 * 
 * LICENSE RESTRICTIONS: While portions of this codebase may be delivered to customers 
 * as part of their project, this specific file remains the exclusive intellectual 
 * property of Scorchsoft Ltd and is not transferable. Use is restricted to serving 
 * documentation for the customer's specific project only.
 * 
 * This file forms part of Scorchsoft-Owned Operational Content under the 
 * Velocity-Sprints™ Agreement. It is not Project IP, Background IP, or a licensed
 * Scorchsoft Product. No rights are granted to copy, modify, distribute, or use
 * this material outside Scorchsoft's own service delivery processes, except with
 * Scorchsoft's prior written consent.
 * 
 */

// Module imports - these will be loaded via script tags in the HTML
// The modules are available as separate files for better maintainability
// but this main file remains functional without them for backward compatibility

/**
 * IndexedDB Storage Manager
 * Provides a localStorage-like interface using IndexedDB for better storage capabilities
 */
class IndexedDBStorage {
  constructor(dbName = 'mkdocs-comments-db', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
    this.initPromise = this.initDB();
    
    // Fallback to localStorage if IndexedDB is not available
    this.useLocalStorage = false;
  }

  async initDB() {
    try {
      if (!window.indexedDB) {
        console.warn('IndexedDB not available, falling back to localStorage');
        this.useLocalStorage = true;
        return null;
      }

      return new Promise((resolve, reject) => {
        const request = indexedDB.open(this.dbName, this.version);
        
        request.onerror = () => {
          console.warn('IndexedDB failed to open, falling back to localStorage:', request.error);
          this.useLocalStorage = true;
          resolve(null);
        };
        
        request.onsuccess = () => {
          this.db = request.result;
          resolve(this.db);
        };
        
        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          
          // Create object store for key-value pairs
          if (!db.objectStoreNames.contains('storage')) {
            const store = db.createObjectStore('storage', { keyPath: 'key' });
            store.createIndex('key', 'key', { unique: true });
          }
        };
      });
    } catch (error) {
      console.warn('IndexedDB initialization failed, falling back to localStorage:', error);
      this.useLocalStorage = true;
      return null;
    }
  }

  async getItem(key) {
    if (this.useLocalStorage) {
      return localStorage.getItem(key);
    }

    try {
      await this.initPromise;
      if (!this.db) {
        return localStorage.getItem(key);
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['storage'], 'readonly');
        const store = transaction.objectStore('storage');
        const request = store.get(key);
        
        request.onsuccess = () => {
          resolve(request.result ? request.result.value : null);
        };
        
        request.onerror = () => {
          console.warn('IndexedDB getItem failed, trying localStorage:', request.error);
          resolve(localStorage.getItem(key));
        };
      });
    } catch (error) {
      console.warn('IndexedDB getItem error, falling back to localStorage:', error);
      return localStorage.getItem(key);
    }
  }

  async setItem(key, value) {
    if (this.useLocalStorage) {
      return localStorage.setItem(key, value);
    }

    try {
      await this.initPromise;
      if (!this.db) {
        return localStorage.setItem(key, value);
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['storage'], 'readwrite');
        const store = transaction.objectStore('storage');
        const request = store.put({ key, value });
        
        request.onsuccess = () => {
          resolve();
        };
        
        request.onerror = () => {
          console.warn('IndexedDB setItem failed, trying localStorage:', request.error);
          localStorage.setItem(key, value);
          resolve();
        };
      });
    } catch (error) {
      console.warn('IndexedDB setItem error, falling back to localStorage:', error);
      localStorage.setItem(key, value);
    }
  }

  async removeItem(key) {
    if (this.useLocalStorage) {
      return localStorage.removeItem(key);
    }

    try {
      await this.initPromise;
      if (!this.db) {
        return localStorage.removeItem(key);
      }

      return new Promise((resolve, reject) => {
        const transaction = this.db.transaction(['storage'], 'readwrite');
        const store = transaction.objectStore('storage');
        const request = store.delete(key);
        
        request.onsuccess = () => {
          resolve();
        };
        
        request.onerror = () => {
          console.warn('IndexedDB removeItem failed, trying localStorage:', request.error);
          localStorage.removeItem(key);
          resolve();
        };
      });
    } catch (error) {
      console.warn('IndexedDB removeItem error, falling back to localStorage:', error);
      localStorage.removeItem(key);
    }
  }

  // Migrate existing localStorage data to IndexedDB
  async migrateFromLocalStorage() {
    if (this.useLocalStorage) return;

    try {
      const keys = ['mkdocs-comments', 'mkdocs-comment-counter', 'mkdocs-highlights-always-on', 'mkdocs-comment-view-mode'];
      
      for (const key of keys) {
        const value = localStorage.getItem(key);
        if (value !== null) {
          await this.setItem(key, value);
          console.log(`Migrated ${key} to IndexedDB`);
        }
      }
    } catch (error) {
      console.warn('Migration from localStorage failed:', error);
    }
  }
}

// Create global storage instance
// If modules are loaded separately, they will override this
let storage;
if (typeof IndexedDBStorage !== 'undefined') {
  storage = new IndexedDBStorage();
} else {
  // Modules will be loaded separately, this is for standalone operation
  storage = new IndexedDBStorage();
}

class CommentEngine {
  constructor() {
    this.isCommentMode = false;
    this.comments = [];
    this.commentIdCounter = 1;
    this.selectedRange = null;
    this.mouseDownInfo = null;
    this.currentPage = this.getCurrentPagePath();
    this.activeMeatballButton = null;
    this.highlightsAlwaysOn = false;
    this.commentViewMode = 'condensed';
    this.initialized = false;

    // IMPORTANT: Project-specific storage key to prevent data leakage between projects
    if (!window.customerPortalContext?.projectId) {
      console.error('Project ID is required for comment storage - cannot initialize without it');
      this.storageKey = null; // Will prevent storage operations
    } else {
      this.storageKey = 'mkdocs-comments-p' + window.customerPortalContext.projectId;
      console.log('Comment storage key:', this.storageKey);
    }

    this.init();
  }

  async init() {
    // Initialize storage and load data
    await this.initializeStorage();
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.setupCommentSystem();
        this.checkForCommentHash();
      });
    } else {
      this.setupCommentSystem();
      this.checkForCommentHash();
    }

    // Handle MkDocs navigation
    this.setupNavigationHandlers();
  }

  async initializeStorage() {
    try {
      // Migrate existing localStorage data to IndexedDB
      await storage.migrateFromLocalStorage();
      
      // Load all data from storage
      this.comments = await this.loadComments();
      this.commentIdCounter = await this.getNextCommentId();
      this.highlightsAlwaysOn = await this.loadHighlightSetting();
      this.commentViewMode = await this.loadViewModeSetting();
      
      this.initialized = true;
      console.log('CommentEngine initialized with IndexedDB storage');
    } catch (error) {
      console.warn('Storage initialization failed:', error);
      // Fallback to default values
      this.comments = [];
      this.commentIdCounter = 1;
      this.highlightsAlwaysOn = false;
      this.commentViewMode = 'condensed';
      this.initialized = true;
    }
  }

  setupNavigationHandlers() {
    // Handle MkDocs Material instant navigation
    if (typeof app !== 'undefined' && app.location$) {
      app.location$.subscribe(() => {
        setTimeout(() => {
          const newPage = this.getCurrentPagePath();
          console.log('🔍 Navigation detected - current:', this.currentPage, 'new:', newPage);
          
          // Only restore comments if the actual page changed, not just the hash
          if (newPage !== this.currentPage) {
            console.log('📄 Page changed - restoring comments');
            this.currentPage = newPage;
            this.restoreComments();
            
            // Restore comment panel and mode state after navigation
            this.restoreCommentState();
            
            // Re-setup the highlight toggle after navigation
            const panel = document.getElementById('comment-panel');
            if (panel) {
              console.log('Re-setting up highlight toggle after navigation');
              this.setupHighlightToggle(panel);
            }
          } else {
            console.log('🔗 Hash-only change detected - skipping comment restore');
          }
          
          // Always check for comment hash (even on same page)
          this.checkForCommentHash();
        }, 100);
      });
    } else {
      // Fallback for navigation detection
      let currentPath = window.location.pathname;
      const observer = new MutationObserver(() => {
        if (window.location.pathname !== currentPath) {
          currentPath = window.location.pathname;
          setTimeout(() => {
            console.log('📄 Fallback navigation detected');
            this.currentPage = this.getCurrentPagePath();
            this.restoreComments();
            
            // Restore comment panel and mode state after navigation
            this.restoreCommentState();
            
            // Check for comment hash after navigation
            this.checkForCommentHash();
            
            // Re-setup the highlight toggle after navigation
            const panel = document.getElementById('comment-panel');
            if (panel) {
              console.log('Re-setting up highlight toggle after navigation (fallback)');
              this.setupHighlightToggle(panel);
            }
          }, 100);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  setupCommentSystem() {
    this.createCommentToggle();
    this.createCommentPanel();
    this.setupEventListeners();
    this.restoreComments();
    
    // Ensure highlight toggle is set up and visibility is updated
    setTimeout(() => {
      const panel = document.getElementById('comment-panel');
      if (panel) {
        console.log('Initial setup of highlight toggle');
        this.setupHighlightToggle(panel);
      }
      this.updateHighlightVisibility(); // Apply highlight setting on load
    }, 50);
  }

  createCommentToggle() {
    // Add comment toggle to header
    const header = document.querySelector('.md-header__inner');
    if (!header) return;

    const commentToggle = document.createElement('button');
    commentToggle.id = 'comment-toggle';
    commentToggle.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h11c.55 0 1-.45 1-1z"/>
      </svg>
    `;
    commentToggle.className = 'comment-toggle-btn';
    commentToggle.title = 'Toggle comment mode';
    
    // Insert before search if it exists, otherwise at the end
    const searchButton = header.querySelector('.md-header__button[data-md-component="search"]');
    if (searchButton) {
      header.insertBefore(commentToggle, searchButton);
    } else {
      header.appendChild(commentToggle);
    }

    commentToggle.addEventListener('click', () => this.toggleCommentMode());
  }

  createCommentPanel() {
    // Remove existing panel if it exists
    const existingPanel = document.getElementById('comment-panel');
    if (existingPanel) {
      console.log('Removing existing comment panel');
      existingPanel.remove();
    }

    const panel = document.createElement('div');
    panel.id = 'comment-panel';
    panel.className = 'comment-panel';
    panel.innerHTML = `
      <div class="comment-panel-header">
        <h3>Comments</h3>
        <div class="comment-panel-header-actions">
          <button class="comment-meatball-menu" title="Comment Options">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="12" cy="5" r="1"></circle>
              <circle cx="12" cy="19" r="1"></circle>
            </svg>
          </button>
          <div class="comment-meatball-dropdown" style="display: none;">
            <button class="comment-menu-item" data-action="export">Export JSON</button>
            <button class="comment-menu-item" data-action="import">Import JSON</button>
            <button class="comment-menu-item" data-action="export-md">Export Markdown</button>
            <button class="comment-menu-item" data-action="clear">Clear All Comments</button>
            <button class="comment-menu-item" data-action="help"><strong>How Commenting Works</strong></button>
          </div>
          <button class="comment-panel-close">&times;</button>
        </div>
      </div>
      <div class="comment-panel-tabs">
        <button class="comment-tab active" data-tab="current">This Page</button>
        <button class="comment-tab" data-tab="all">All Pages</button>
      </div>
      <div class="comment-panel-settings">
        <div class="comment-settings-row">
          <label class="comment-setting-toggle">
            <input type="checkbox" id="always-show-highlights" ${this.highlightsAlwaysOn ? 'checked' : ''}>
            <span class="comment-setting-label">Always show highlights</span>
          </label>
          <div class="comment-view-toggle">
            <div class="comment-view-switch">
              <input type="radio" id="view-condensed" name="comment-view" value="condensed" checked>
              <label for="view-condensed">Collapse</label>
              <input type="radio" id="view-full" name="comment-view" value="full">
              <label for="view-full">Expand</label>
              <div class="comment-view-slider"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="comment-panel-content">
        <div class="comment-list" id="comment-list-current"></div>
        <div class="comment-list" id="comment-list-all" style="display: none;"></div>
      </div>
    `;

    document.body.appendChild(panel);

    // Panel event listeners
    panel.querySelector('.comment-panel-close').addEventListener('click', () => {
      panel.classList.remove('open');
    });

    panel.querySelectorAll('.comment-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.switchCommentTab(e.target.dataset.tab);
      });
    });

    // Meatball menu event listeners
    this.setupMeatballMenu(panel);

    // Settings toggle handler - defer to allow DOM to settle
    setTimeout(() => {
      console.log('Setting up highlight toggle in createCommentPanel');
      this.setupHighlightToggle(panel);
      this.setupViewToggle(panel);
    }, 10);
  }

  setupMeatballMenu(panel) {
    const menuButton = panel.querySelector('.comment-meatball-menu');
    const dropdown = panel.querySelector('.comment-meatball-dropdown');
    const menuItems = panel.querySelectorAll('.comment-menu-item');

    console.log('Setting up meatball menu:', { menuButton, dropdown, menuItems: menuItems.length });

    if (!menuButton || !dropdown || menuItems.length === 0) {
      console.error('Meatball menu elements not found');
      return;
    }

    // Toggle dropdown on menu button click
    menuButton.addEventListener('click', (e) => {
      e.stopPropagation();
      console.log('Meatball menu button clicked');
      const isVisible = dropdown.style.display !== 'none';
      dropdown.style.display = isVisible ? 'none' : 'block';
    });

    // Hide dropdown when clicking outside
    document.addEventListener('click', (e) => {
      if (!menuButton.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.style.display = 'none';
      }
    });

    // Handle menu item clicks
    menuItems.forEach((item) => {
      const clickHandler = async (e) => {
        e.stopPropagation();
        // Get action from the button element, not the clicked element (which might be <strong>)
        const action = item.dataset.action;
        console.log('Menu item clicked:', action, 'target:', e.target);
        console.log('About to call handleMeatballMenuAction with:', action);
        console.log('this context:', this);
        dropdown.style.display = 'none'; // Hide dropdown
        
        try {
          // Test if this context is correct
          console.log('this.loadComments exists:', typeof this.loadComments === 'function');
          await this.handlePanelMenuAction(action);
          console.log('handleMeatballMenuAction completed successfully');
        } catch (error) {
          console.error('Error in handleMeatballMenuAction:', error);
        }
      };
      
      item.addEventListener('click', clickHandler);
    });
  }

  async handlePanelMenuAction(action) {
    console.log('handleMeatballMenuAction called with action:', action);
    switch (action) {
      case 'export':
        console.log('Executing export action');
        await this.exportCommentsToJSON();
        break;
      case 'export-md':
        console.log('Executing export-md action');
        await this.exportCommentsToMarkdown();
        break;
      case 'import':
        console.log('Executing import action');
        this.importCommentsFromJSON();
        break;
      case 'clear':
        console.log('Executing clear action');
        await this.confirmClearAllComments();
        break;
      case 'help':
        console.log('Executing help action');
        this.showCommentingHelp();
        break;
      default:
        console.warn('Unknown action:', action);
    }
  }

  async exportCommentsToJSON() {
    console.log('🔄 exportCommentsToJSON called');
    try {
      const comments = await this.loadComments();
      console.log('📄 Loaded comments for export:', comments.length, 'comments');
      
      const now = new Date();
      const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `comments-export-${timestamp}.json`;
      console.log('📁 Export filename:', filename);
      
      const exportData = {
        exportDate: now.toISOString(),
        version: '1.0',
        comments: comments
      };
      console.log('📦 Export data prepared:', exportData);

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      console.log('🎭 Blob created:', blob);
      
      const url = URL.createObjectURL(blob);
      console.log('🔗 URL created:', url);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      console.log('🔗 Download link element created:', a);
      
      document.body.appendChild(a);
      console.log('📎 Link added to DOM');
      
      a.click();
      console.log('👆 Link clicked programmatically');
      
      document.body.removeChild(a);
      console.log('🗑️ Link removed from DOM');
      
      URL.revokeObjectURL(url);
      console.log('🧹 URL revoked');

      console.log('✅ Comments exported successfully');
    } catch (error) {
      console.error('❌ Error exporting comments:', error);
      alert('Error exporting comments. Please try again.');
    }
  }

  async exportCommentsToMarkdown() {
    try {
      const comments = await this.loadComments();
      
      if (comments.length === 0) {
        alert('No comments to export.');
        return;
      }

      const now = new Date();
      const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `comments-export-${timestamp}.md`;
      
      // Group comments by page
      const commentsByPage = {};
      comments.forEach(comment => {
        const page = comment.page || 'Unknown Page';
        if (!commentsByPage[page]) {
          commentsByPage[page] = [];
        }
        commentsByPage[page].push(comment);
      });

      // Sort comments within each page by line number, then by timestamp
      Object.keys(commentsByPage).forEach(page => {
        commentsByPage[page].sort((a, b) => {
          const lineA = a.lineNumber || 0;
          const lineB = b.lineNumber || 0;
          if (lineA !== lineB) {
            return lineA - lineB;
          }
          return new Date(a.timestamp || 0) - new Date(b.timestamp || 0);
        });
      });

      // Generate markdown content
      let markdownContent = `# Comments Export\n\n`;
      markdownContent += `**Exported:** ${now.toLocaleDateString()} ${now.toLocaleTimeString()}\n`;
      markdownContent += `**Total Comments:** ${comments.length}\n\n`;
      markdownContent += `---\n\n`;

      // Sort pages alphabetically
      const sortedPages = Object.keys(commentsByPage).sort();

      var commentCount = 0;

      sortedPages.forEach((page, pageIndex) => {
        const pageComments = commentsByPage[page];
        
        // Add page header
        // Replace trailing slash with .md if it exists
        var displayPage = page.endsWith('/') ? page.slice(0, -1) + '.md' : page;

        markdownContent += `## File: \`${displayPage}\`\n\n`;
        markdownContent += `**${pageComments.length} comment${pageComments.length !== 1 ? 's' : ''} on this page**\n\n`;
        markdownContent += `---\n\n`;

        pageComments.forEach((comment, commentIndex) => {

          commentCount++;

          markdownContent += `### Comment #${commentCount}\n\n`;

          // Add line number if available
          if (comment.lineNumber) {
            markdownContent += `**MD Line:** ${comment.lineNumber}\n\n`;
          }
          // Add timestamp
          const date = comment.timestamp ? new Date(comment.timestamp) : null;
          if (date) {
            markdownContent += `**Date**: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}*\n\n`;
          }

          markdownContent += `**File:** \`${displayPage}\`\n\n`;

          // Add selected text if available
          if (comment.selectedText && comment.selectedText.trim()) {
            // Use indented code blocks to avoid issues with backticks in the selected text
            const indentedText = comment.selectedText.trim().split('\n').map(line => '    ' + line).join('\n');
            markdownContent += `**Selected text**:\n\n${indentedText}\n\n`;
          }

          // Add comment text
          markdownContent += `**Comment**:\n\n  \`\`\`\n${comment.text}\n\`\`\`\ \n\n`;



          // Add separator between comments (but not after the last comment)
          if (commentIndex < pageComments.length - 1) {
            markdownContent += `---\n\n`;
          }
        });

        // Add separator between pages (but not after the last page)
        if (pageIndex < sortedPages.length - 1) {
          markdownContent += `\n---\n\n`;
        }
      });

      // Create and download the markdown file
      const blob = new Blob([markdownContent], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      console.log('Comments exported to markdown successfully');
    } catch (error) {
      console.error('Error exporting comments to markdown:', error);
      alert('Error exporting comments to markdown. Please try again.');
    }
  }

  importCommentsFromJSON(jsonString = null) {
    // If JSON string is provided, process it directly
    if (jsonString !== null) {
      this.processImportData(jsonString);
      return;
    }

    // Otherwise, use file selection as before
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        this.processImportData(e.target.result);
      };
      
      reader.readAsText(file);
    });

    input.click();
  }

  async processImportData(jsonData) {
    try {
      const importData = JSON.parse(jsonData);
      
      // Validate import data structure
      if (!importData.comments || !Array.isArray(importData.comments)) {
        throw new Error('Invalid comment file format');
      }

      // Confirm import
      const currentComments = await this.loadComments();
      const importCount = importData.comments.length;
      const currentCount = currentComments.length;
      
      let message = `Import ${importCount} comments?`;
      if (currentCount > 0) {
        message += `\n\nThis will add to your existing ${currentCount} comments.`;
      }

      if (confirm(message)) {
        // Merge comments, avoiding duplicates by ID
        const existingIds = new Set(currentComments.map(c => c.id));
        const newComments = importData.comments.filter(c => !existingIds.has(c.id));
        
        this.comments = [...currentComments, ...newComments];
        await this.saveCommentsToStorage();
        this.restoreComments();
        this.updateCommentPanel();
        
        console.log(`Imported ${newComments.length} new comments`);
        alert(`Successfully imported ${newComments.length} new comments!`);
      }
    } catch (error) {
      console.error('Error importing comments:', error);
      alert('Error importing comments. Please check the file format and try again.');
    }
  }

  async confirmClearAllComments() {
    const comments = await this.loadComments();
    const commentCount = comments.length;
    
    if (commentCount === 0) {
      alert('No comments to clear.');
      return;
    }

    const message = `Are you sure you want to delete all ${commentCount} comments?\n\n` +
                   `This action cannot be undone. If you're unsure, consider exporting ` +
                   `your comments as JSON first.\n\nContinue with deletion?`;

    if (confirm(message)) {
      await this.clearAllComments();
    }
  }

  async clearAllComments() {
    // Clear from storage
    if (this.storageKey) {
      await storage.removeItem(this.storageKey);
    }

    // Clear from memory
    this.comments = [];
    this.commentIdCounter = 1;

    // Remove all highlights and markers from the page
    document.querySelectorAll('.comment-highlight, .comment-marker, .comment-highlight-container').forEach(el => {
      el.remove();
    });

    // Update the panel
    this.updateCommentPanel();

    console.log('All comments cleared');
    alert('All comments have been deleted.');
  }

  showCommentingHelp() {
    const helpModal = document.createElement('div');
    helpModal.className = 'comment-help-modal';
    helpModal.innerHTML = `
      <div class="comment-help-backdrop"></div>
      <div class="comment-help-content">
        <div class="comment-help-header">
          <h3>How Commenting Works</h3>
          <button class="comment-help-close">&times;</button>
        </div>
        <div class="comment-help-body">
          <h4>Getting Started</h4>
          <ol>
            <li><strong>Enable Comment Mode:</strong> Click the comment toggle button to enter comment mode</li>
            <li><strong>Select Text:</strong> Click and drag to select any text on the page</li>
            <li><strong>Add Comment:</strong> A comment form will appear - type your comment and click Save</li>
          </ol>
          
          <h4>Markdown Formatting</h4>
          <p>Comments support basic markdown formatting:</p>
          <ul>
            <li><strong>Bold text:</strong> <code>**bold**</code> or <code>__bold__</code></li>
            <li><strong>Links:</strong> <code>[link text](https://example.com)</code></li>
            <li><strong>Inline code:</strong> <code>\`code\`</code></li>
            <li><strong>Code blocks:</strong> <code>\`\`\`code block\`\`\`</code></li>
            <li><strong>Headers:</strong> <code># H1</code>, <code>## H2</code>, <code>### H3</code>, <code>#### H4</code></li>
            <li><strong>Lists:</strong> <code>- item</code> or <code>1. item</code></li>
          </ul>
          
          <h4>Managing Comments</h4>
          <ul>
            <li><strong>View Comments:</strong> Comments appear as numbered markers next to the text</li>
            <li><strong>Read Comments:</strong> Click any comment marker to view the full comment</li>
            <li><strong>Navigate:</strong> Use the comment panel to see all comments and jump between them</li>
            <li><strong>Highlights:</strong> Toggle "Always show highlights" to keep comment highlights visible</li>
          </ul>
          
          <h4>Comment Panel Features</h4>
          <ul>
            <li><strong>This Page:</strong> View comments for the current page only</li>
            <li><strong>All Pages:</strong> View comments from across the entire documentation</li>
            <li><strong>Export/Import:</strong> Backup and restore your comments as JSON files</li>
          </ul>
          
          <p><em>Comments are stored locally in your browser and persist across sessions.</em></p>
        </div>
      </div>
    `;
    
    document.body.appendChild(helpModal);
    
    // Event listeners for closing the modal
    const closeModal = () => {
      document.body.removeChild(helpModal);
    };
    
    helpModal.querySelector('.comment-help-close').addEventListener('click', closeModal);
    helpModal.querySelector('.comment-help-backdrop').addEventListener('click', closeModal);
    
    // Close on escape key
    const escapeHandler = (e) => {
      if (e.key === 'Escape') {
        closeModal();
        document.removeEventListener('keydown', escapeHandler);
      }
    };
    document.addEventListener('keydown', escapeHandler);
  }

  setupEventListeners() {
    document.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    document.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    document.addEventListener('keydown', (e) => this.handleKeydown(e));
    
    // Handle scroll and resize for overlay highlights
    window.addEventListener('scroll', () => this.throttledUpdateHighlights(), { passive: true });
    window.addEventListener('resize', () => this.throttledUpdateHighlights());
    
    // Setup throttled update function
    this.setupThrottledUpdate();
  }

  setupThrottledUpdate() {
    let updateTimeout = null;
    this.throttledUpdateHighlights = () => {
      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }
      updateTimeout = setTimeout(() => {
        this.updateHighlightPositions();
      }, 16); // ~60fps
    };
  }

  handleMouseDown(e) {
    if (!this.isCommentMode) return;

    // Don't track mousedown on UI elements
    if (e.target.closest('.comment-panel, .comment-toggle-btn, .comment-marker, .comment-marker-inline, .comment-marker-icon, .comment-form')) {
      return;
    }

    // Check if we're in content area
    const contentElement = e.target.closest('.md-typeset *');
    if (!contentElement) return;

    // Store mouse down information
    this.mouseDownInfo = {
      x: e.clientX,
      y: e.clientY,
      target: e.target,
      contentElement: contentElement,
      timestamp: Date.now()
    };

    console.log('Mouse down tracked in comment mode'); // Debug log
  }

  handleMouseUp(e) {
    if (!this.isCommentMode || !this.mouseDownInfo) return;

    // Don't trigger on UI elements
    if (e.target.closest('.comment-panel, .comment-toggle-btn, .comment-marker, .comment-marker-inline, .comment-marker-icon, .comment-form')) {
      this.mouseDownInfo = null;
      return;
    }

    console.log('Mouse up triggered, checking for selection...'); // Debug log

    // Get current selection
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();

    if (selectedText !== '' && selectedText.length > 0) {
      // User has selected text - show selection comment form
      console.log('Text selection detected:', selectedText.substring(0, 100)); // Debug log

      // Validate that we have a proper selection range
      if (selection.rangeCount === 0) {
        console.warn('No selection range available despite having selected text');
        this.mouseDownInfo = null;
        return;
      }

      const range = selection.getRangeAt(0);
      
      // Validate range boundaries
      if (!range || range.collapsed) {
        console.warn('Selection range is collapsed or invalid');
        this.mouseDownInfo = null;
        return;
      }

      // Check if selection is within content area
      const contentArea = document.querySelector('.md-typeset');
      if (!contentArea) {
        console.warn('No content area found for selection');
        this.mouseDownInfo = null;
        return;
      }

      // Verify selection is within content area
      const startInContent = contentArea.contains(range.startContainer.nodeType === Node.TEXT_NODE ? 
        range.startContainer.parentNode : range.startContainer);
      const endInContent = contentArea.contains(range.endContainer.nodeType === Node.TEXT_NODE ? 
        range.endContainer.parentNode : range.endContainer);

      if (!startInContent || !endInContent) {
        console.warn('Selection spans outside content area');
        this.mouseDownInfo = null;
        return;
      }

      const rect = range.getBoundingClientRect();
      
      // Validate rect dimensions
      if (rect.width === 0 && rect.height === 0) {
        console.warn('Selection has zero dimensions, using fallback positioning');
        // Use mouse position as fallback
        rect.right = e.clientX;
        rect.top = e.clientY;
      }
      
      console.log('Selection range details:', {
        text: selectedText.substring(0, 50),
        rect: rect,
        startContainer: range.startContainer.nodeType === Node.TEXT_NODE ? 
          range.startContainer.parentNode.tagName : range.startContainer.tagName,
        endContainer: range.endContainer.nodeType === Node.TEXT_NODE ? 
          range.endContainer.parentNode.tagName : range.endContainer.tagName,
        startOffset: range.startOffset,
        endOffset: range.endOffset
      });

      // For multi-element selections, use the range itself as the target
      // Store the selection with the range as the primary reference
      this.selectedRange = {
        text: selectedText,
        range: range.cloneRange(),
        element: null // Will be determined during marker placement
      };

      console.log('Stored selection range for highlighting'); // Debug log

      // Show comment form for selection
      this.showCommentForm(rect.right + 10, rect.top, {
        type: 'selection',
        selectedText: selectedText,
        element: null, // Will be set during save
        range: range.cloneRange()
      });

    } else {
      // No text selection - check if this was a simple click
      const timeDiff = Date.now() - this.mouseDownInfo.timestamp;
      const distance = Math.abs(e.clientX - this.mouseDownInfo.x) + Math.abs(e.clientY - this.mouseDownInfo.y);

      // If it was a quick click (not a drag), show click comment form
      if (timeDiff < 500 && distance < 5) {
        console.log('Click comment detected'); // Debug log

        const contentElement = this.mouseDownInfo.contentElement;
        
        e.preventDefault();
        e.stopPropagation();

        // Clear any existing selection
        window.getSelection().removeAllRanges();

        this.showCommentForm(e.clientX, e.clientY, {
          type: 'click',
          element: contentElement
        });
      } else {
        console.log('Mouse up without selection or click - movement too large or too slow');
      }
    }

    // Clear mouse down info
    this.mouseDownInfo = null;
  }

  handleKeydown(e) {
    // ESC to exit comment mode
    if (e.key === 'Escape') {
      if (this.isCommentMode) {
        this.toggleCommentMode();
      }
      this.hideCommentForm();
    }
  }

  showCommentForm(x, y, commentData) {
    this.hideCommentForm(); // Hide any existing form

    console.log('showCommentForm called with:', commentData); // Debug log

    const form = document.createElement('div');
    form.className = 'comment-form';
    
    const selectedTextDisplay = commentData.type === 'selection' && commentData.selectedText ? 
      `<div class="selected-text">"${commentData.selectedText.substring(0, 100)}${commentData.selectedText.length > 100 ? '...' : ''}"</div>` : 
      '<div class="comment-location">Add comment</div>';

    form.innerHTML = `
      <div class="comment-form-header">
        ${selectedTextDisplay}
      </div>
      <textarea placeholder="Leave a comment..." rows="3"></textarea>
      <div class="comment-form-help">
        <small><a href="https://www.markdownguide.org/cheat-sheet/" target="_blank">Basic Markdown supported</a>: <strong>**bold**</strong>, <em>[links](url)</em>, <code>\`code\`</code>, # headers, lists</small>
      </div>
      <div class="comment-form-actions">
        <button class="comment-btn-cancel">Cancel</button>
        <button class="comment-btn-save">Save Comment</button>
      </div>
    `;

    // Position the form
    form.style.position = 'fixed';
    form.style.left = Math.min(x, window.innerWidth - 320) + 'px';
    form.style.top = Math.min(y, window.innerHeight - 200) + 'px';
    form.style.zIndex = '9999';

    document.body.appendChild(form);

    // Focus the textarea
    const textarea = form.querySelector('textarea');
    textarea.focus();

    // Event listeners
    form.querySelector('.comment-btn-cancel').addEventListener('click', () => {
      this.hideCommentForm();
    });

    form.querySelector('.comment-btn-save').addEventListener('click', async () => {
      const commentText = textarea.value.trim();
      if (commentText) {
        await this.saveComment(commentData, commentText);
      }
      this.hideCommentForm();
    });

    // Save on Ctrl+Enter
    textarea.addEventListener('keydown', async (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        const commentText = textarea.value.trim();
        if (commentText) {
          await this.saveComment(commentData, commentText);
        }
        this.hideCommentForm();
      }
    });
  }

  hideCommentForm() {
    const existingForm = document.querySelector('.comment-form');
    if (existingForm) {
      existingForm.remove();
    }
    
    // Clear selection
    if (this.selectedRange) {
      window.getSelection().removeAllRanges();
      this.selectedRange = null;
    }
    
    // Clear mouse tracking
    this.mouseDownInfo = null;
  }

  async saveComment(commentData, commentText) {
    let targetElement = commentData.element;
    let lineNumber = 1;
    let rangeData = null; // Store serialized range data for precise restoration
    
    if (commentData.type === 'selection' && commentData.range) {
      console.log('💾 Saving selection comment with range data');
      
      // Serialize the range for precise restoration later
      rangeData = this.serializeRange(commentData.range);
      console.log('Serialized range data:', rangeData);
      
      // Find the target element for positioning the marker
      try {
        const startContainer = commentData.range.startContainer;
        const startElement = startContainer.nodeType === Node.TEXT_NODE 
          ? startContainer.parentElement 
          : startContainer;
        
        // First try to find the most specific parent element (like the exact li, p, etc.)
        // that contains the selection start, rather than just looking for data-md-line
        targetElement = startElement.closest('li, p, h1, h2, h3, h4, h5, h6, blockquote, pre, td, th') || 
                       startElement.closest('[data-md-line]') ||
                       startElement;
        
        console.log('Target element for marker:', targetElement.tagName, targetElement.className);
        
      } catch (error) {
        console.warn('Could not determine target element:', error);
        targetElement = document.querySelector('.md-typeset') || document.body;
      }
    }
    
    // Ensure we have a valid target element
    if (!targetElement || targetElement === document.body) {
      const contentArea = document.querySelector('.md-typeset');
      if (contentArea) {
        const contentElements = contentArea.querySelectorAll('[data-md-line]');
        targetElement = contentElements.length > 0 ? contentElements[0] : contentArea;
      } else {
        targetElement = document.body;
      }
    }
    
    if (targetElement) {
      lineNumber = this.getLineNumber(targetElement);
    }

    const comment = {
      id: this.commentIdCounter++,
      page: this.currentPage,
      type: commentData.type,
      text: commentText,
      selectedText: commentData.selectedText || null,
      rangeData: rangeData,  // Store serialized range for precise restoration
      lineNumber: lineNumber,
      elementSelector: this.getElementSelector(targetElement),
      timestamp: new Date().toISOString()
    };

    console.log('💾 Saving comment with range data:', {
      id: comment.id,
      type: comment.type,
      lineNumber: comment.lineNumber,
      hasSelectedText: !!comment.selectedText,
      hasRangeData: !!comment.rangeData,
      elementSelector: comment.elementSelector?.substring(0, 50) + '...'
    });

    this.comments.push(comment);
    await this.saveCommentsToStorage();
    this.addCommentMarker(comment);
    this.updateCommentPanel();
    
    // Clear the stored selection range after creating the comment
    this.selectedRange = null;
  }

  serializeRange(range) {
    // Serialize a Range object for precise restoration later
    try {
      const serialized = {
        startContainerPath: this.getNodePath(range.startContainer),
        startOffset: range.startOffset,
        endContainerPath: this.getNodePath(range.endContainer),
        endOffset: range.endOffset,
        selectedText: range.toString(),
        commonAncestorPath: this.getNodePath(range.commonAncestorContainer),
        boundingRect: range.getBoundingClientRect()
      };
      
      console.log('Serialized range:', serialized);
      return serialized;
    } catch (error) {
      console.warn('Error serializing range:', error);
      return null;
    }
  }

  getNodePath(node) {
    // Create a path to find this node later
    const path = [];
    let current = node;
    
    while (current && current !== document) {
      if (current.nodeType === Node.TEXT_NODE) {
        // For text nodes, store index among text node siblings (excluding comment-related nodes)
        const textNodes = Array.from(current.parentNode.childNodes).filter(n => {
          return n.nodeType === Node.TEXT_NODE && 
                 !this.isCommentRelatedNode(n);
        });
        const textIndex = textNodes.indexOf(current);
        path.unshift({ type: 'text', index: textIndex });
        current = current.parentNode;
      } else if (current.nodeType === Node.ELEMENT_NODE) {
        // Skip if this is a comment-related element
        if (this.isCommentRelatedElement(current)) {
          current = current.parentNode;
          continue;
        }
        
        // For elements, store tag name and index among same-tag siblings (excluding comment-related elements)
        const parent = current.parentNode;
        if (!parent) break;
        
        const siblings = Array.from(parent.children).filter(child => 
          child.tagName === current.tagName && !this.isCommentRelatedElement(child)
        );
        const index = siblings.indexOf(current);
        
        path.unshift({
          type: 'element',
          tagName: current.tagName.toLowerCase(),
          index: index,
          id: current.id || null,
          className: current.className || null,
          dataAttributes: this.getRelevantDataAttributes(current)
        });
        
        current = parent;
      } else {
        break;
      }
      
      // Stop at content area to avoid going too high
      if (current && current.classList && current.classList.contains('md-typeset')) {
        path.unshift({
          type: 'element',
          tagName: current.tagName.toLowerCase(),
          index: 0,
          className: current.className,
          isContentRoot: true
        });
        break;
      }
    }
    
    return path;
  }

  isCommentRelatedNode(node) {
    // Check if a node is related to the comment system
    if (node.nodeType === Node.TEXT_NODE) {
      // Check if the text node's parent is a comment element
      return this.isCommentRelatedElement(node.parentElement);
    }
    return false;
  }

  isCommentRelatedElement(element) {
    // Check if an element is part of the comment system
    if (!element) return false;
    
    // Check class names
    const classList = element.classList;
    if (classList.contains('comment-marker') ||
        classList.contains('comment-marker-inline') ||
        classList.contains('comment-marker-icon') ||
        classList.contains('comment-marker-preview') ||
        classList.contains('comment-highlight') ||
        classList.contains('comment-highlight-container') ||
        classList.contains('comment-highlight-overlay') ||
        classList.contains('comment-form') ||
        classList.contains('comment-panel') ||
        classList.contains('comment-detail-popup') ||
        classList.contains('comment-info-popup')) {
      return true;
    }
    
    // Check data attributes
    if (element.hasAttribute('data-comment-id')) {
      return true;
    }
    
    // Check if parent is comment-related (up to 3 levels)
    let parent = element.parentElement;
    let depth = 0;
    while (parent && depth < 3) {
      if (parent.classList.contains('comment-marker-inline') ||
          parent.classList.contains('comment-marker') ||
          parent.classList.contains('comment-highlight-container') ||
          parent.hasAttribute('data-comment-id')) {
        return true;
      }
      parent = parent.parentElement;
      depth++;
    }
    
    return false;
  }

  getRelevantDataAttributes(element) {
    // Extract relevant data attributes for element identification
    const relevantAttrs = {};
    
    if (element.hasAttribute('data-md-line')) {
      relevantAttrs['data-md-line'] = element.getAttribute('data-md-line');
    }
    
    if (element.hasAttribute('id')) {
      relevantAttrs['id'] = element.getAttribute('id');
    }
    
    return Object.keys(relevantAttrs).length > 0 ? relevantAttrs : null;
  }

  deserializeRange(rangeData) {
    // Restore a Range object from serialized data
    try {
      if (!rangeData) return null;
      
      const startContainer = this.findNodeByPath(rangeData.startContainerPath);
      const endContainer = this.findNodeByPath(rangeData.endContainerPath);
      
      if (!startContainer || !endContainer) {
        console.warn('Could not find start or end container from paths');
        return null;
      }
      
      const range = document.createRange();
      range.setStart(startContainer, rangeData.startOffset);
      range.setEnd(endContainer, rangeData.endOffset);
      
      // Validate the range produces the expected text
      const restoredText = range.toString();
      if (restoredText !== rangeData.selectedText) {
        console.warn('Restored range text does not match original:', {
          expected: rangeData.selectedText,
          actual: restoredText
        });
        // Still return the range but mark as potentially inaccurate
        range._maybeInaccurate = true;
      }
      
      console.log('Successfully restored range for text:', restoredText.substring(0, 50));
      return range;
    } catch (error) {
      console.warn('Error deserializing range:', error);
      return null;
    }
  }

  findNodeByPath(path) {
    // Find a node using the stored path
    try {
      if (!path || path.length === 0) return null;
      
      let current = document;
      
      for (const step of path) {
        if (step.type === 'element') {
          if (step.isContentRoot) {
            current = document.querySelector('.md-typeset');
            if (!current) return null;
            continue;
          }
          
          // Try to find by ID first (most reliable)
          if (step.dataAttributes && step.dataAttributes.id) {
            const byId = document.getElementById(step.dataAttributes.id);
            if (byId && byId.parentNode === current && !this.isCommentRelatedElement(byId)) {
              current = byId;
              continue;
            }
          }
          
          // Try to find by data-md-line (very reliable for content)
          if (step.dataAttributes && step.dataAttributes['data-md-line']) {
            const lineNum = step.dataAttributes['data-md-line'];
            const byLine = current.querySelector(`[data-md-line="${lineNum}"]`);
            if (byLine && !this.isCommentRelatedElement(byLine)) {
              current = byLine;
              continue;
            }
          }
          
          // Fallback to tag name and index (excluding comment-related elements)
          const candidates = Array.from(current.children).filter(child => 
            child.tagName.toLowerCase() === step.tagName && !this.isCommentRelatedElement(child)
          );
          
          if (step.index < candidates.length) {
            current = candidates[step.index];
          } else {
            console.warn('Could not find element by index:', step);
            return null;
          }
        } else if (step.type === 'text') {
          // Find text node by index (excluding comment-related text nodes)
          const textNodes = Array.from(current.childNodes).filter(n => 
            n.nodeType === Node.TEXT_NODE && !this.isCommentRelatedNode(n)
          );
          if (step.index < textNodes.length) {
            current = textNodes[step.index];
          } else {
            console.warn('Could not find text node by index:', step);
            return null;
          }
        }
      }
      
      return current;
    } catch (error) {
      console.warn('Error finding node by path:', error);
      return null;
    }
  }

  getContextWords(textNode, startPos, wordCount) {
    try {
      const text = textNode.textContent;
      let contextText = '';
      
      if (wordCount < 0) {
        // Get words before the position
        const beforeText = text.substring(0, Math.max(0, startPos));
        const words = beforeText.split(/\s+/).filter(w => w.trim());
        contextText = words.slice(Math.max(0, words.length + wordCount)).join(' ');
      } else {
        // Get words after the position
        const afterText = text.substring(Math.min(text.length, startPos), Math.min(text.length, startPos + 200));
        const words = afterText.split(/\s+/).filter(w => w.trim());
        contextText = words.slice(0, wordCount).join(' ');
      }
      
      return contextText;
    } catch (error) {
      return '';
    }
  }

  findElementAtPoint(x, y) {
    // Convert screen coordinates to find element
    const element = document.elementFromPoint(x - window.scrollX, y - window.scrollY);
    if (element && element.closest('.md-typeset')) {
      return element.closest('p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, td, th') || element;
    }
    return document.querySelector('.md-typeset') || document.body;
  }

  getLineNumber(element) {
    console.log('Getting line number for element:', element?.tagName, element?.textContent?.substring(0, 50));
    
    if (!element) return 1;
    
    // Walk up the DOM tree to find the nearest element with accurate data-md-line
    let current = element;
    let attempts = 0;
    const maxAttempts = 20;
    
    while (current && attempts < maxAttempts) {
      console.log(`  Checking element: ${current.tagName}${current.className ? '.' + Array.from(current.classList).join('.') : ''} (attempt ${attempts + 1})`);
      
      // Check if current element has data-md-line (provided by sourcepos plugin)
      if (current.hasAttribute && current.hasAttribute('data-md-line')) {
        const lineNumber = parseInt(current.getAttribute('data-md-line')) || 1;
        console.log(`  ✓ Found accurate line number: ${lineNumber} on element:`, current.tagName, current.className);
        return lineNumber;
      }
      
      // Move to parent
      current = current.parentElement;
      attempts++;
      
      // Stop if we've reached the content container or body
      if (!current || current === document.body || (current.classList && current.classList.contains('md-typeset'))) {
        console.log('  Reached container boundary, breaking');
        break;
      }
    }
    
    // Fallback: find closest element with data-md-line within content area
    console.log('  No parent with line number found, searching for closest element in content');
    
    const contentArea = document.querySelector('.md-typeset');
    if (!contentArea) {
      console.warn('  Could not find content area, returning default line number');
      return 1;
    }
    
    const allElementsWithLines = contentArea.querySelectorAll('[data-md-line]');
    let bestLineNumber = 1;
    let targetRect = element.getBoundingClientRect();
    
    // Find the closest preceding element with accurate line numbers
    for (let i = 0; i < allElementsWithLines.length; i++) {
      const lineElement = allElementsWithLines[i];
      
      // Check if our target element is contained within this line element
      if (lineElement.contains(element)) {
        const lineNum = parseInt(lineElement.getAttribute('data-md-line')) || 1;
        console.log(`    ✓ Found containing element at line ${lineNum}:`, lineElement.tagName);
        return lineNum;
      }
      
      // Check for preceding elements (for fallback positioning)
      const lineRect = lineElement.getBoundingClientRect();
      if (lineRect.top <= targetRect.top + 10) {
        const lineNum = parseInt(lineElement.getAttribute('data-md-line')) || 1;
        if (lineNum >= bestLineNumber) {
          bestLineNumber = lineNum;
        }
      }
    }
    
    console.log(`  Using closest line number: ${bestLineNumber}`);
    return bestLineNumber;
  }

  getElementSelector(element) {
    // Create a specific selector path for the element
    if (!element || element === document.body) {
      return '.md-typeset'; // Default to content area instead of body
    }
    
    const path = [];
    let current = element;
    
    // Ensure we're starting with a valid element within content
    if (!current.closest('.md-typeset')) {
      const contentArea = document.querySelector('.md-typeset');
      if (contentArea) {
        return '.md-typeset'; // Fallback to content area
      }
      return 'body'; // Last resort
    }
    
    console.log('Building selector for element:', current.tagName, current.className, current.textContent.substring(0, 30));
    
    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();
      
      if (current.id) {
        selector += `#${current.id}`;
        path.unshift(selector);
        break;
      } else if (current.className) {
        const classes = Array.from(current.classList).filter(c => 
          !c.startsWith('highlight-') && 
          !c.startsWith('comment-') &&
          !c.startsWith('md-') && // Filter out mkdocs-material classes that might change
          c.length > 0
        );
        if (classes.length > 0 && classes.length <= 2) { // Limit number of classes
          selector += `.${classes.slice(0, 2).join('.')}`;
        }
      }
      
      // Add data-md-line attribute if present, but don't stop here if there might be duplicates
      if (current.hasAttribute('data-md-line')) {
        const lineNumber = current.getAttribute('data-md-line');
        selector += `[data-md-line="${lineNumber}"]`;
        
        // Check if this data-md-line value is unique in the document
        const elementsWithSameLine = document.querySelectorAll(`[data-md-line="${lineNumber}"]`);
        if (elementsWithSameLine.length === 1) {
          // Line number is unique, we can stop here
          path.unshift(selector);
          console.log('Added unique line-specific selector:', selector);
          break;
        } else {
          // Multiple elements with same line number, need more specificity
          console.log('Multiple elements with line', lineNumber, '- need more specificity');
          // Continue building the path for more specificity
        }
      }
      
      // Add nth-child for specificity when needed and safe to do so
      const needsNthChild = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'blockquote', 'pre', 'td', 'th', 'span', 'div'].includes(selector.split('.')[0].split('[')[0]);
      if (needsNthChild && current.parentElement) {
        const siblings = Array.from(current.parentElement.children).filter(
          child => child.tagName === current.tagName && !this.isCommentRelatedElement(child)
        );
        
        // Only add nth-child positioning if it would be useful
        if (siblings.length > 1) {
          const index = siblings.indexOf(current);
          if (index !== -1) {
            // Use nth-child instead of nth-of-type for more precision when dealing with mixed content
            const allSiblings = Array.from(current.parentElement.children).filter(
              child => !this.isCommentRelatedElement(child)
            );
            const actualIndex = allSiblings.indexOf(current);
            if (actualIndex !== -1) {
              selector += `:nth-child(${actualIndex + 1})`;
            }
          }
        }
      }
      
      path.unshift(selector);
      current = current.parentElement;
      
      // Stop at content container
      if (current && current.classList.contains('md-typeset')) {
        path.unshift('.md-typeset');
        break;
      }
      
      // Limit path depth to avoid overly complex selectors
      if (path.length >= 4) {
        break;
      }
    }
    
    // Ensure we have at least some specificity
    if (path.length === 0) {
      return '.md-typeset';
    }
    
    const finalSelector = path.join(' > ');
    
    console.log('Generated element selector:', finalSelector);
    
    // Test the selector to make sure it's valid and specific
    try {
      const testElements = document.querySelectorAll(finalSelector);
      console.log('Selector matches', testElements.length, 'elements');
      
      if (testElements.length === 0) {
        console.warn('Generated selector matches no elements, using fallback');
        return '.md-typeset';
      }
      
      if (testElements.length > 3) {
        console.warn('Generated selector is too generic (matches', testElements.length, 'elements)');
        // Try to make it more specific by adding text content hint as comment
        return finalSelector;
      }
    } catch (error) {
      console.warn('Invalid selector generated:', finalSelector, error);
      return '.md-typeset';
    }
    
    return finalSelector;
  }

  addCommentMarker(comment) {
    try {
      console.log('Adding comment marker for:', comment.id, 'selector:', comment.elementSelector);
      
      const element = document.querySelector(comment.elementSelector);
      if (!element) {
        console.warn('Element not found for selector:', comment.elementSelector);
        return;
      }

      console.log('Element found:', element.tagName, element.textContent.substring(0, 50));

      // Remove any existing marker for this comment
      const existingMarkers = document.querySelectorAll(`[data-comment-id="${comment.id}"]`);
      console.log('Removing', existingMarkers.length, 'existing markers');
      existingMarkers.forEach(marker => marker.remove());

      if (comment.type === 'selection') {
        console.log('🎯 Adding selection comment for comment ID:', comment.id);
        
        // Use new range-based highlighting if available
        if (comment.rangeData) {
          console.log('✅ Using range-based highlighting');
          this.addRangeHighlight(comment);
        } else if (comment.textSelections && comment.textSelections.length > 0) {
          console.log('⚠️ Falling back to legacy text selection highlighting');
          const successCount = this.highlightMultipleTextSelections(comment.textSelections, comment.id);
          console.log(`Legacy highlighting result: ${successCount}/${comment.textSelections.length} successful`);
        } else if (comment.selectedText) {
          console.log('⚠️ Falling back to basic text highlighting');
          this.highlightText(element, comment.selectedText, comment.id);
        } else {
          console.warn('❌ No highlighting data found for selection comment:', comment.id);
        }
        
        // Add a position marker for easy navigation
        this.addPositionMarker(comment, element);
      } else {
        console.log('📍 Adding click comment');
        this.addPositionMarker(comment, element);
      }
    } catch (error) {
      console.warn('Could not add comment marker:', error);
    }
  }

  addRangeHighlight(comment) {
    // Add highlighting using range data with overlay approach
    try {
      const range = this.deserializeRange(comment.rangeData);
            if (!range) {
        console.warn('Could not restore range for comment:', comment.id, '- falling back to robust highlighting');
        this.fallbackToRobustHighlighting(comment);
        return;
      }
      
      console.log('Creating overlay highlight for range:', range.toString().substring(0, 50));
      
      // Validate that the range produces valid client rects
      const rects = range.getClientRects();
      if (rects.length === 0) {
        console.warn('Range has no client rects, falling back to robust highlighting for comment:', comment.id);
        this.fallbackToRobustHighlighting(comment);
        return;
      }
       
      // Create non-destructive overlay highlights
      this.createOverlayHighlight(range, comment.id);
        
      } catch (error) {
       console.warn('Error adding range highlight:', error, '- falling back to robust highlighting');
       this.fallbackToRobustHighlighting(comment);
      }
    }

   fallbackToRobustHighlighting(comment) {
     console.log('🔄 Using robust highlighting fallback for comment:', comment.id);
     
     try {
       // First try to find the target element
       const element = document.querySelector(comment.elementSelector);
       if (!element) {
         console.warn('Element not found for robust highlighting fallback:', comment.elementSelector);
         return;
       }
       
       // Use the original selected text from the comment
       const selectedText = comment.rangeData?.selectedText || comment.selectedText;
       if (!selectedText || selectedText.trim().length === 0) {
         console.warn('No selected text available for robust highlighting');
         return;
       }
       
       console.log('Attempting robust highlighting with text:', selectedText.substring(0, 50));
       
       // Try to find the optimal container for highlighting
       const container = this.findRobustHighlightContainer(element);
       if (!container) {
         console.warn('No suitable container found for robust highlighting');
         return;
       }
       
       // Use our robust highlighting method
       const success = this.highlightTextRobust(container, selectedText, comment.id);
       
       if (!success) {
         console.warn('Robust highlighting also failed, trying legacy fallback');
         // Last resort: try legacy highlighting methods
         if (comment.textSelections && comment.textSelections.length > 0) {
           this.highlightMultipleTextSelections(comment.textSelections, comment.id);
         } else {
           this.highlightText(element, selectedText, comment.id);
         }
       } else {
         console.log('✅ Successfully highlighted using robust fallback method');
       }
       
     } catch (error) {
       console.error('Robust highlighting fallback failed:', error);
     }
   }

   findRobustHighlightContainer(element) {
     // Find the best container for robust highlighting
     let container = element;
     
     // Walk up the DOM to find a good container
     while (container && container !== document.body) {
       const containerText = container.textContent || '';
       
       // Check if this is a good container
       if (this.isGoodHighlightContainer(container, containerText.length)) {
         return container;
       }
       
       container = container.parentElement;
     }
     
     // Fallback to the original element if no good container found
     return element;
   }

  createOverlayHighlight(range, commentId) {
    // Create visual highlights using absolutely positioned overlays
    try {
      const rects = range.getClientRects();
      
      if (rects.length === 0) {
        console.warn('No client rects for range, cannot create overlay');
        return;
      }
      
      console.log(`Creating ${rects.length} overlay highlights for comment ${commentId}`);
      
      // Create a container for all highlights of this comment
      const highlightContainer = document.createElement('div');
      highlightContainer.className = 'comment-highlight-container';
      highlightContainer.setAttribute('data-comment-id', commentId);
      highlightContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        pointer-events: none;
        z-index: 10;
      `;
      
      // Add individual highlight rectangles
      Array.from(rects).forEach((rect, index) => {
        const highlight = document.createElement('div');
        highlight.className = 'comment-highlight-overlay';
        highlight.style.cssText = `
          position: absolute;
          left: ${rect.left + window.scrollX}px;
          top: ${rect.top + window.scrollY}px;
          width: ${rect.width}px;
          height: ${rect.height}px;
          background-color: rgba(255, 235, 59, 0.3);
          border: 1px solid rgba(255, 193, 7, 0.6);
          pointer-events: auto;
          cursor: pointer;
          transition: background-color 0.2s ease;
        `;
        
        // Add hover effect
        highlight.addEventListener('mouseenter', () => {
          highlight.style.backgroundColor = 'rgba(255, 235, 59, 0.5)';
        });
        
        highlight.addEventListener('mouseleave', () => {
          highlight.style.backgroundColor = 'rgba(255, 235, 59, 0.3)';
        });
        
        // Add click handler
        highlight.addEventListener('click', (e) => {
          e.stopPropagation();
          const comment = this.comments.find(c => c.id == commentId);
          if (comment) {
            this.showCommentDetails(comment);
          }
        });
        
        highlightContainer.appendChild(highlight);
      });
      
      document.body.appendChild(highlightContainer);
      
      console.log(`✅ Created overlay highlight with ${rects.length} rectangles`);
      
      // Update highlight positions on scroll and resize
      this.updateHighlightPositions();
      
    } catch (error) {
      console.warn('Error creating overlay highlight:', error);
    }
  }

  updateHighlightPositions() {
    // Update overlay positions when page scrolls or resizes
    const containers = document.querySelectorAll('.comment-highlight-container');
    
    containers.forEach(container => {
      const commentId = container.getAttribute('data-comment-id');
      const comment = this.comments.find(c => c.id == commentId);
      
      if (comment && comment.rangeData) {
        try {
          const range = this.deserializeRange(comment.rangeData);
          if (range) {
            const rects = range.getClientRects();
            const overlays = container.querySelectorAll('.comment-highlight-overlay');
            
            Array.from(rects).forEach((rect, index) => {
              if (overlays[index]) {
                overlays[index].style.left = `${rect.left + window.scrollX}px`;
                overlays[index].style.top = `${rect.top + window.scrollY}px`;
                overlays[index].style.width = `${rect.width}px`;
                overlays[index].style.height = `${rect.height}px`;
              }
            });
          }
        } catch (error) {
          console.warn('Error updating highlight positions:', error);
        }
      }
    });
  }

  highlightMultipleTextSelections(textSelections, commentId) {
    console.log('🎯 Highlighting', textSelections.length, 'text selections for comment:', commentId);
    
    let successCount = 0;
    
    textSelections.forEach((selection, index) => {
      console.log(`Processing selection ${index + 1}/${textSelections.length}:`, {
        text: selection.text.substring(0, 50) + '...',
        lineNumber: selection.lineNumber,
        parentTag: selection.parentTagName
      });
      
      try {
        // Always search within content area to avoid navigation elements
        const contentArea = document.querySelector('.md-typeset');
        if (!contentArea) {
          console.warn('❌ Could not find content area for text selection');
          return;
        }
        
        // Strategy 1: Find using element selector first (most precise)
        let parentElement = null;
        
        if (selection.elementSelector) {
          try {
            // Try to find the exact element selector within content area
            const exactElement = contentArea.querySelector(selection.elementSelector);
            if (exactElement) {
              // Validate this element actually contains our text
              if (exactElement.textContent.includes(selection.text)) {
                parentElement = exactElement;
                console.log('✓ Found exact parent element using element selector');
              } else {
                console.log('⚠️ Element selector found but doesn\'t contain expected text');
              }
            }
          } catch (e) {
            console.warn('Element selector failed:', selection.elementSelector, e);
          }
        }
        
        // Strategy 2: Find using line selector within content area (for precise line matching)
        if (!parentElement && selection.lineSelector && selection.lineNumber) {
          try {
            const lineElement = contentArea.querySelector(selection.lineSelector);
            if (lineElement) {
              console.log('✓ Found line element in content:', lineElement.tagName, 'for line', selection.lineNumber);
              
              // First, validate this line element contains our text
              if (!lineElement.textContent.includes(selection.text)) {
                console.log('⚠️ Line element doesn\'t contain expected text, skipping');
              } else {
              // Look for the specific parent tag within the line element
              if (selection.parentTagName) {
                const candidates = lineElement.querySelectorAll(selection.parentTagName);
                if (candidates.length === 1) {
                  parentElement = candidates[0];
                  console.log('✓ Found unique parent element by tag within line');
                } else if (candidates.length > 1) {
                    // Multiple candidates - use precise text matching
                  for (const candidate of candidates) {
                      // Check if this candidate contains the exact text with proper context
                      if (this.validateTextInElement(candidate, selection)) {
                      parentElement = candidate;
                        console.log('✓ Found parent element by precise text validation within line');
                      break;
                    }
                  }
                }
              }
              
                // Fallback: use line element if it contains our text
              if (!parentElement) {
                parentElement = lineElement;
                  console.log('Using validated line element directly as parent');
                }
              }
            }
          } catch (e) {
            console.warn('Line selector failed:', selection.lineSelector, e);
          }
        }
        
        // Strategy 3: Search by line number with strict validation
        if (!parentElement && selection.lineNumber) {
          const lineElement = contentArea.querySelector(`[data-md-line="${selection.lineNumber}"]`);
          if (lineElement && lineElement.textContent.includes(selection.text)) {
            // Additional validation: make sure this is the right type of element
            if (selection.parentTagName) {
              const specificElement = lineElement.querySelector(selection.parentTagName);
              if (specificElement && this.validateTextInElement(specificElement, selection)) {
                parentElement = specificElement;
                console.log('✓ Found validated element by line number and tag');
              }
            }
            
            if (!parentElement) {
            parentElement = lineElement;
              console.log('✓ Using validated line element by line number');
            }
          }
        }
        
        if (!parentElement) {
          console.warn('❌ Could not find parent element for selection:', selection.text.substring(0, 30));
          return;
        }
        
        // Final validation: ensure this is the right element by checking line number context
        if (selection.lineNumber && parentElement.closest('[data-md-line]')) {
          const elementLineNumber = parseInt(parentElement.closest('[data-md-line]').getAttribute('data-md-line'));
          if (elementLineNumber !== selection.lineNumber) {
            console.warn(`⚠️ Line number mismatch: expected ${selection.lineNumber}, found ${elementLineNumber}. Skipping this selection.`);
            return;
          }
        }
        
        // Additional validation: if this is a title element (h1-h6) but our text is supposed to be in paragraph text
        if (selection.parentTagName === 'p' && /^h[1-6]$/.test(parentElement.tagName.toLowerCase())) {
          console.warn('⚠️ Text selection marked as paragraph but found in heading. Skipping to avoid incorrect highlight.');
          return;
        }
        
        // Conversely, if selection was from heading but we found paragraph
        if (/^h[1-6]$/.test(selection.parentTagName) && parentElement.tagName.toLowerCase() === 'p') {
          console.warn('⚠️ Text selection marked as heading but found in paragraph. Skipping to avoid incorrect highlight.');
          return;
        }
        
        // Now find and highlight the text within the parent element
        const highlighted = this.highlightTextInElement(parentElement, selection, commentId);
        if (highlighted) {
          successCount++;
          console.log(`✅ Successfully highlighted selection ${index + 1}`);
        } else {
          console.warn(`❌ Failed to highlight selection ${index + 1}`);
        }
        
      } catch (error) {
        console.warn('Error highlighting text selection:', error, selection);
      }
    });
    
    console.log(`🎯 Highlighting complete: ${successCount}/${textSelections.length} selections highlighted`);
    return successCount;
  }

  highlightTextInElement(parentElement, selection, commentId) {
    console.log('Searching for text in element:', parentElement.tagName, parentElement.className);
    console.log('Selection details:', {
      text: selection.text.substring(0, 50),
      fullText: selection.fullText?.substring(0, 50),
      startOffset: selection.startOffset,
      endOffset: selection.endOffset,
      textBefore: selection.textBefore?.substring(0, 20),
      textAfter: selection.textAfter?.substring(0, 20)
    });
    
    // Find text nodes within the parent element
    const walker = document.createTreeWalker(
      parentElement,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Skip already highlighted nodes
          if (node.parentElement.classList.contains('comment-highlight')) {
            return NodeFilter.FILTER_REJECT;
          }
          // Skip comment-related nodes
          if (this.isCommentRelatedNode && this.isCommentRelatedNode(node)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }.bind(this)
      },
      false
    );

    let node;
    while (node = walker.nextNode()) {
      const nodeText = node.textContent;
      
      // Try multiple matching strategies, prioritizing exact matches
      let startIndex = -1, endIndex = -1;
      let strategy = '';
      
      console.log('Checking text node:', nodeText.substring(0, 50));
      
      // Strategy 1: Exact match with full text and stored offsets (most reliable)
      if (selection.fullText && nodeText === selection.fullText && 
          selection.startOffset !== undefined && selection.endOffset !== undefined &&
          selection.startOffset >= 0 && selection.endOffset <= nodeText.length &&
          selection.startOffset < selection.endOffset) {
        startIndex = selection.startOffset;
        endIndex = selection.endOffset;
        strategy = 'exact-fulltext-match';
      }
      // Strategy 2: Context-based matching (very reliable for partial selections)
      else if (selection.textBefore !== undefined && selection.textAfter !== undefined) {
        const expectedText = selection.textBefore + selection.text + selection.textAfter;
        if (nodeText === expectedText) {
          startIndex = selection.textBefore.length;
          endIndex = startIndex + selection.text.length;
          strategy = 'context-match';
        }
      }
      // Strategy 3: Exact text search with context validation (good fallback)
      else if (nodeText.includes(selection.text)) {
        // Find all possible matches
        const allMatches = [];
        let searchStart = 0;
        let foundIndex;
        
        while ((foundIndex = nodeText.indexOf(selection.text, searchStart)) !== -1) {
          allMatches.push(foundIndex);
          searchStart = foundIndex + 1;
        }
        
        if (allMatches.length > 0) {
          let bestMatch = -1;
          let bestScore = -1;
          
          // Score each match based on context similarity and word boundaries
          for (const matchIndex of allMatches) {
            let score = 0;
            
            // Check context similarity if we have textBefore/textAfter
            if (selection.textBefore !== undefined && selection.textAfter !== undefined) {
              const beforeStart = Math.max(0, matchIndex - selection.textBefore.length);
              const actualBefore = nodeText.substring(beforeStart, matchIndex);
              const actualAfter = nodeText.substring(matchIndex + selection.text.length, 
                matchIndex + selection.text.length + selection.textAfter.length);
              
              const beforeSimilarity = selection.textBefore.length === 0 ? 1 : 
                this.calculateTextSimilarity(selection.textBefore, actualBefore);
              const afterSimilarity = selection.textAfter.length === 0 ? 1 : 
                this.calculateTextSimilarity(selection.textAfter, actualAfter);
              
              score += (beforeSimilarity + afterSimilarity) * 50; // High weight for context
            }
            
            // Prefer word boundary matches
            const charBefore = matchIndex > 0 ? nodeText[matchIndex - 1] : ' ';
            const charAfter = matchIndex + selection.text.length < nodeText.length ? 
              nodeText[matchIndex + selection.text.length] : ' ';
            
            if (/\s/.test(charBefore) || /\s/.test(charAfter)) {
              score += 10; // Bonus for word boundaries
            }
            
            // Prefer matches that don't break words unless intended
            if (!/\w/.test(charBefore) && !/\w/.test(charAfter)) {
              score += 5; // Bonus for complete word matches
            }
            
            if (score > bestScore) {
              bestScore = score;
              bestMatch = matchIndex;
            }
          }
          
          if (bestMatch !== -1) {
            startIndex = bestMatch;
        endIndex = startIndex + selection.text.length;
            strategy = `exact-text-search-scored(${bestScore})`;
          }
        }
      }
      // Strategy 4: Partial word matching (for cases like "deploy t" -> "l Deploy")
      else if (selection.text.length >= 3) {
        // Try to find a match where the selection text might be split across word boundaries
        const selectionWords = selection.text.trim().split(/\s+/);
        
        if (selectionWords.length > 0) {
          const firstWord = selectionWords[0];
          const lastWord = selectionWords[selectionWords.length - 1];
          
          // Look for partial matches of first and last words
          for (let i = 0; i <= nodeText.length - selection.text.length; i++) {
            const candidate = nodeText.substring(i, i + selection.text.length);
            
            // Check for similarity using character overlap
            const similarity = this.calculateTextSimilarity(selection.text, candidate);
            if (similarity > 0.7) { // 70% similarity threshold
              startIndex = i;
              endIndex = i + selection.text.length;
              strategy = 'similarity-match';
              break;
            }
          }
          
          // If no similarity match, try partial word matching
          if (startIndex === -1) {
            const firstWordIndex = nodeText.indexOf(firstWord);
            const lastWordIndex = nodeText.lastIndexOf(lastWord);
            
            if (firstWordIndex !== -1 && lastWordIndex !== -1 && lastWordIndex >= firstWordIndex) {
              // Check if the text between first and last word is reasonable
              const betweenText = nodeText.substring(firstWordIndex, lastWordIndex + lastWord.length);
              if (betweenText.length <= selection.text.length * 1.5) { // Allow some flexibility
                startIndex = firstWordIndex;
                endIndex = lastWordIndex + lastWord.length;
                strategy = 'partial-word-match';
              }
            }
          }
        }
      }
      // Strategy 5: Normalized text search (handles whitespace differences)
      else {
        const normalizedNodeText = nodeText.replace(/\s+/g, ' ').trim();
        const normalizedSelectionText = selection.text.replace(/\s+/g, ' ').trim();
        
        if (normalizedNodeText.includes(normalizedSelectionText)) {
          // Map normalized position back to original text
          const normalizedIndex = normalizedNodeText.indexOf(normalizedSelectionText);
          const beforeNormalized = normalizedNodeText.substring(0, normalizedIndex);
          
          // Count characters in original text up to this point
          let originalIndex = 0;
          let normalizedCount = 0;
          
          while (normalizedCount < beforeNormalized.length && originalIndex < nodeText.length) {
            if (!/\s/.test(nodeText[originalIndex]) || normalizedCount === 0 || 
                (normalizedCount > 0 && beforeNormalized[normalizedCount - 1] === ' ')) {
              normalizedCount++;
            }
            originalIndex++;
          }
          
          startIndex = originalIndex;
          endIndex = Math.min(nodeText.length, startIndex + selection.text.length);
          strategy = 'normalized-search';
        }
      }
      
      // Validate and highlight
      if (startIndex >= 0 && endIndex > startIndex && endIndex <= nodeText.length) {
        const actualText = nodeText.substring(startIndex, endIndex);
        console.log(`✓ Found text using ${strategy}:`, actualText.substring(0, 30));
        
        this.highlightTextInNode(node, startIndex, endIndex, commentId);
        return true; // Success
      }
    }
    
    console.warn('❌ Could not find text to highlight:', selection.text.substring(0, 30));
    return false; // Failed
  }

  calculateTextSimilarity(text1, text2) {
    // Simple character-based similarity calculation
    if (text1.length === 0 && text2.length === 0) return 1;
    if (text1.length === 0 || text2.length === 0) return 0;
    
    const maxLength = Math.max(text1.length, text2.length);
    let matches = 0;
    
    for (let i = 0; i < Math.min(text1.length, text2.length); i++) {
      if (text1[i].toLowerCase() === text2[i].toLowerCase()) {
        matches++;
      }
    }
    
    return matches / maxLength;
  }

  validateTextInElement(element, selection) {
    // Validate that an element contains the expected text with proper context
    const elementText = element.textContent;
    
    // Basic check: element must contain the selected text
    if (!elementText.includes(selection.text)) {
      return false;
    }
    
    // If we have context information, use it for more precise validation
    if (selection.textBefore !== undefined && selection.textAfter !== undefined) {
      const expectedFullText = selection.textBefore + selection.text + selection.textAfter;
      
      // Check if the element contains the full context
      if (elementText.includes(expectedFullText)) {
        console.log('✓ Element validated with full context match');
        return true;
      }
      
      // Check if the element at least has the right before/after context patterns
      const textIndex = elementText.indexOf(selection.text);
      if (textIndex !== -1) {
        const actualBefore = elementText.substring(Math.max(0, textIndex - selection.textBefore.length), textIndex);
        const actualAfter = elementText.substring(textIndex + selection.text.length, textIndex + selection.text.length + selection.textAfter.length);
        
        // Allow some flexibility in context matching (75% similarity)
        const beforeMatch = selection.textBefore.length === 0 || this.calculateTextSimilarity(selection.textBefore, actualBefore) > 0.75;
        const afterMatch = selection.textAfter.length === 0 || this.calculateTextSimilarity(selection.textAfter, actualAfter) > 0.75;
        
        if (beforeMatch && afterMatch) {
          console.log('✓ Element validated with context similarity match');
          return true;
        }
      }
    }
    
    // If we have full text context, check for exact match
    if (selection.fullText && elementText.includes(selection.fullText)) {
      console.log('✓ Element validated with full text match');
      return true;
    }
    
    // For cases without context, we need to be more careful about which occurrence we match
    // Count occurrences and prefer elements with fewer matches (more specific)
    const occurrences = (elementText.match(new RegExp(selection.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    
    if (occurrences === 1) {
      console.log('✓ Element validated with unique text occurrence');
      return true;
    }
    
    // If multiple occurrences, prefer if this element's tag matches the expected parent tag
    if (selection.parentTagName && element.tagName.toLowerCase() === selection.parentTagName) {
      console.log('✓ Element validated with matching tag name');
      return true;
    }
    
    console.log('⚠️ Element validation failed - ambiguous text match');
    return false;
  }

  highlightTextInNode(textNode, startOffset, endOffset, commentId) {
    try {
      const parent = textNode.parentNode;
      const text = textNode.textContent;
      
      // Split the text into three parts
      const beforeText = text.substring(0, startOffset);
      const highlightText = text.substring(startOffset, endOffset);
      const afterText = text.substring(endOffset);
      
      // Create the highlight span
      const highlight = document.createElement('span');
      highlight.className = 'comment-highlight';
      highlight.setAttribute('data-comment-id', commentId);
      highlight.textContent = highlightText;
      highlight.title = 'Comment selection';
      
      // Add click handler
      highlight.addEventListener('click', (e) => {
        e.stopPropagation();
        const comment = this.comments.find(c => c.id == commentId);
        if (comment) {
          this.showCommentDetails(comment);
        }
      });
      
      // Replace the original text node with the split version
      parent.removeChild(textNode);
      
      if (beforeText) {
        parent.appendChild(document.createTextNode(beforeText));
      }
      parent.appendChild(highlight);
      if (afterText) {
        parent.appendChild(document.createTextNode(afterText));
      }
      
      console.log('Successfully highlighted text in node:', highlightText);
      
    } catch (error) {
      console.warn('Error highlighting text in node:', error);
    }
  }

  addPositionMarker(comment, element) {
    console.log('🎯 Adding position marker for comment:', comment.id, 'line:', comment.lineNumber);
    
    // Find the target line element where we'll insert the marker
    const lineElement = this.findLineElementForComment(comment);
    if (!lineElement) {
      console.warn('❌ Could not find line element for comment:', comment.id);
      return;
    }
    
    console.log('✓ Found line element:', lineElement.tagName, 'for comment', comment.id);
    
    // Create the marker element
    const marker = document.createElement('div');
    marker.className = 'comment-marker-inline';
    marker.setAttribute('data-comment-id', comment.id);
    marker.innerHTML = `
      <div class="comment-marker-icon">
        <svg xmlns="http://www.w3.org/2000/svg" height="16px" viewBox="0 -960 960 960" width="16px" fill="currentColor">
          <path d="M160-400v-80h280v80H160Zm0-160v-80h440v80H160Zm0-160v-80h440v80H160Zm360 560v-123l221-220q9-9 20-13t22-4q12 0 23 4.5t20 13.5l37 37q8 9 12.5 20t4.5 22q0 11-4 22.5T863-380L643-160H520Zm300-263-37-37 37 37ZM580-220h38l121-122-18-19-19-18-122 121v38Zm141-141-19-18 37 37-18-19Z"/>
        </svg>
        <div class="comment-marker-preview">${comment.text.substring(0, 100)}${comment.text.length > 100 ? '...' : ''}</div>
      </div>
    `;
    
    // Make the line element relatively positioned if it isn't already
    const computedStyle = window.getComputedStyle(lineElement);
    if (computedStyle.position === 'static') {
      lineElement.style.position = 'relative';
    }
    
    // Insert the marker into the line element
    lineElement.appendChild(marker);
    
    console.log('✅ Marker inserted into line element for comment:', comment.id);

    // Click to view/edit comment
    marker.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showCommentDetails(comment);
    });
  }

  findLineElementForComment(comment) {
    // Always search within the content area to avoid navigation elements
    const contentArea = document.querySelector('.md-typeset');
    if (!contentArea) {
      console.warn('❌ Could not find content area (.md-typeset)');
      return null;
    }
    
    // Strategy 1: Try to find element using selector first (most specific)
    if (comment.elementSelector && comment.elementSelector !== 'body') {
      try {
        const element = contentArea.querySelector(comment.elementSelector);
        if (element) {
          console.log('✓ Found element using selector:', element.tagName);
          return element;
        }
      } catch (error) {
        console.warn('Element selector failed:', comment.elementSelector, error);
      }
    }
    
    // Strategy 2: Find exact line element within content area (but be careful with duplicates)
    if (comment.lineNumber) {
      const lineElements = contentArea.querySelectorAll(`[data-md-line="${comment.lineNumber}"]`);
      if (lineElements.length === 1) {
        // If there's only one element with this line number, use it
        console.log('✓ Found unique line element in content:', lineElements[0].tagName, 'line', comment.lineNumber);
        return lineElements[0];
      } else if (lineElements.length > 1) {
        // Multiple elements with same line number - try to find the most appropriate one
        console.log('⚠️ Multiple elements found with line number', comment.lineNumber, '- attempting to find best match');
        
        // If we have selected text, try to find the element that contains it
        if (comment.selectedText && comment.selectedText.length > 0) {
          for (const element of lineElements) {
            if (element.textContent.includes(comment.selectedText)) {
              console.log('✓ Found line element containing selected text:', element.tagName);
              return element;
            }
          }
        }
        
        // If we have range data, try to use it to find the right element
        if (comment.rangeData) {
          try {
            const range = this.deserializeRange(comment.rangeData);
            if (range) {
              const startContainer = range.startContainer;
              const startElement = startContainer.nodeType === Node.TEXT_NODE 
                ? startContainer.parentElement 
                : startContainer;
              
              // Find which line element contains the start of our range
              for (const element of lineElements) {
                if (element.contains(startElement)) {
                  console.log('✓ Found line element containing range start:', element.tagName);
                  return element;
                }
              }
            }
          } catch (error) {
            console.warn('Could not use range data to find line element:', error);
          }
        }
        
        // Fallback: use the first element
        console.log('⚠️ Using first line element as fallback');
        return lineElements[0];
      }
    }
    
    // Strategy 2: Find closest preceding line element within content area
    if (comment.lineNumber) {
      const allLines = contentArea.querySelectorAll('[data-md-line]');
      let bestMatch = null;
      let bestLineNum = 0;
      
      for (const lineEl of allLines) {
        const lineNum = parseInt(lineEl.getAttribute('data-md-line'));
        if (lineNum <= comment.lineNumber && lineNum > bestLineNum) {
          bestMatch = lineEl;
          bestLineNum = lineNum;
        }
      }
      
      if (bestMatch) {
        console.log('✓ Found closest preceding line element in content:', bestMatch.tagName, 'line', bestLineNum);
        return bestMatch;
      }
    }
    
    // Strategy 3: Use element selector as fallback (but ensure it's in content area)
    if (comment.elementSelector && comment.elementSelector !== 'body') {
      try {
        const element = contentArea.querySelector(comment.elementSelector);
        if (element) {
          // Find the closest parent with data-md-line within content area
          const lineElement = element.closest('[data-md-line]');
          if (lineElement && contentArea.contains(lineElement)) {
            console.log('✓ Found line element via element selector in content:', lineElement.tagName);
            return lineElement;
          }
          
          // If no parent has data-md-line, use the element itself if it's suitable
          if (element.tagName && !['BODY', 'HTML'].includes(element.tagName)) {
            console.log('✓ Using element selector result as line element in content:', element.tagName);
            return element;
          }
        }
      } catch (error) {
        console.warn('Element selector failed:', comment.elementSelector, error);
      }
    }
    
    // Strategy 4: Last resort - use first content element
    const firstLineElement = contentArea.querySelector('[data-md-line]');
    if (firstLineElement) {
      console.warn('⚠️ Using first line element as fallback in content area');
      return firstLineElement;
    }
    
    console.warn('❌ Could not find any suitable line element for comment in content area');
    return null;
  }



  findCommentTargetElement(comment) {
    // Always search within content area to avoid navigation elements
    const contentArea = document.querySelector('.md-typeset');
    if (!contentArea) {
      console.warn('❌ Could not find content area (.md-typeset)');
      return document.body;
    }
    
    // First try to find by line number using data-md-line attribute within content
    if (comment.lineNumber && comment.lineNumber > 1) {
      const lineElement = contentArea.querySelector(`[data-md-line="${comment.lineNumber}"]`);
      if (lineElement) {
        console.log('✓ Found element by line number in content:', comment.lineNumber);
        return lineElement;
      }
      
      // If exact line not found, find closest preceding line within content
      const allLines = contentArea.querySelectorAll('[data-md-line]');
      let bestMatch = null;
      let bestLineNum = 0;
      
      for (const lineEl of allLines) {
        const lineNum = parseInt(lineEl.getAttribute('data-md-line'));
        if (lineNum <= comment.lineNumber && lineNum > bestLineNum) {
          bestMatch = lineEl;
          bestLineNum = lineNum;
        }
      }
      
      if (bestMatch) {
        console.log('✓ Found closest line element in content:', bestLineNum, 'for target line:', comment.lineNumber);
        return bestMatch;
      }
    }
    
    // Fallback: try to find by element selector within content
    if (comment.elementSelector && comment.elementSelector !== 'body') {
      try {
        const element = contentArea.querySelector(comment.elementSelector);
        if (element) {
          console.log('✓ Found element by selector in content:', comment.elementSelector);
          return element;
        }
      } catch (error) {
        console.warn('Invalid selector:', comment.elementSelector);
      }
    }
    
    // Last resort: use content container
    console.log('✅ Using content container as fallback');
    return contentArea;
  }



  findTextInElement(element, searchText) {
    if (!searchText || searchText.length < 3) return null;
    
    // Create a range to search for the text
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Skip comment-related nodes
          if (this.isCommentRelatedNode && this.isCommentRelatedNode(node)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }.bind(this)
      },
      false
    );
    
    const searchWords = searchText.toLowerCase().split(/\s+/).slice(0, 3); // First 3 words
    let node;
    
    while (node = walker.nextNode()) {
      const text = node.textContent.toLowerCase();
      
      // Check if this text node contains the beginning of our search text
      if (searchWords.every(word => text.includes(word))) {
        try {
          // Create a range for this text
          const range = document.createRange();
          range.setStart(node, 0);
          range.setEnd(node, Math.min(searchText.length, node.textContent.length));
          
          const rect = range.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            console.log('Found text position in element');
            return rect;
          }
        } catch (error) {
          console.warn('Error creating range for text:', error);
        }
      }
    }
    
    return null; // Text not found, use element positioning
  }

  highlightText(element, selectedText, commentId) {
    console.log('Highlighting text:', selectedText.substring(0, 50), 'in element:', element?.tagName); // Debug log
    
    // Try to use the stored selection range if available
    if (this.selectedRange && this.selectedRange.range) {
      console.log('Using stored selection range for highlighting'); // Debug log
      this.highlightFromRange(this.selectedRange.range, commentId);
      return;
    }
    
    // Fallback to element-based highlighting
    const searchContainer = element?.closest('.md-typeset') || document.querySelector('.md-typeset');
    if (!searchContainer) {
      console.warn('No search container found'); // Debug log
      return;
    }
    
    // Use a more robust search that can handle multi-line selections
    const walker = document.createTreeWalker(
      searchContainer,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Skip already highlighted nodes
          if (node.parentElement.classList.contains('comment-highlight')) {
            return NodeFilter.FILTER_REJECT;
          }
          // Skip comment-related nodes
          if (this.isCommentRelatedNode && this.isCommentRelatedNode(node)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }.bind(this)
      },
      false
    );

    const textNodes = [];
    let node;
    while (node = walker.nextNode()) {
      textNodes.push(node);
    }

    // Create a normalized version of the selected text for matching
    const normalizedSelected = selectedText.replace(/\s+/g, ' ').trim();
    
    // Find the text across multiple text nodes
    let found = false;
    for (let i = 0; i < textNodes.length && !found; i++) {
      const startNode = textNodes[i];
      let combinedText = '';
      let endNodeIndex = i;
      
      // Combine text from consecutive nodes until we have enough text
      while (endNodeIndex < textNodes.length && combinedText.length < normalizedSelected.length + 100) {
        combinedText += textNodes[endNodeIndex].textContent;
        endNodeIndex++;
      }
      
      // Normalize the combined text
      const normalizedCombined = combinedText.replace(/\s+/g, ' ').trim();
      const matchIndex = normalizedCombined.indexOf(normalizedSelected);
      
      if (matchIndex !== -1) {
        // Found a match, now map back to original text positions
        this.highlightTextRange(textNodes.slice(i, endNodeIndex), selectedText, commentId, matchIndex);
        found = true;
        break;
      }
    }
    
    if (!found) {
      // Fallback: try exact string search in innerHTML
      this.highlightTextFallback(element, selectedText, commentId);
    }
  }

  highlightFromRange(range, commentId) {
    console.log('🎯 Highlighting from range for comment:', commentId);
    
    try {
      // Clone the range to avoid modifying the original
      const rangeClone = range.cloneRange();
      
      const selectedText = rangeClone.toString().trim();
      if (selectedText.length === 0) {
        console.warn('⚠️ No text content in range');
        return;
      }
      
      // Check if this is a multi-element range (spans multiple nodes)
      const startContainer = rangeClone.startContainer;
      const endContainer = rangeClone.endContainer;
      
      if (startContainer === endContainer && startContainer.nodeType === Node.TEXT_NODE) {
        // Simple case: selection within a single text node
        console.log('✓ Single text node range detected');
        this.highlightSingleTextNode(rangeClone, commentId);
      } else {
        // Complex case: multi-element selection - use robust highlighting
        console.log('✓ Multi-element range detected, using robust highlighting');
        
        // Try the robust highlighting first
        const container = this.findOptimalContainer(rangeClone);
        if (container) {
          const success = this.highlightTextRobust(container, selectedText, commentId);
          if (success) {
            console.log('✓ Successfully highlighted using robust method');
            return;
          }
        }
        
        // Fallback to original multi-element method
        console.log('⚠️ Robust method failed, using fallback multi-element highlighting');
        this.highlightMultiElementRange(rangeClone, commentId);
      }
      
    } catch (error) {
      console.warn('❌ Range-based highlighting failed:', error);
      
      // Final fallback: try to highlight just the first few words
      try {
        const selectedText = range.toString().trim();
        if (selectedText.length > 0) {
          console.log('⚠️ Using final fallback: first word highlighting');
          this.highlightFirstWordOnly(selectedText, commentId);
        }
      } catch (fallbackError) {
        console.error('❌ Even fallback highlighting failed:', fallbackError);
      }
    }
  }

  highlightSingleTextNode(range, commentId) {
    try {
      // Create a highlight span
      const highlight = document.createElement('span');
      highlight.className = 'comment-highlight';
      highlight.setAttribute('data-comment-id', commentId);
      highlight.title = 'Comment selection';
      
      // For single text node, surroundContents should work reliably
      range.surroundContents(highlight);
      
      // Add click handler
      highlight.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showCommentDetails(this.comments.find(c => c.id == commentId));
      });
      
      console.log('Successfully highlighted single text node'); // Debug log
      
    } catch (error) {
      console.warn('Single text node highlighting failed:', error);
    }
  }

  highlightMultiElementRange(range, commentId) {
    try {
      // For multi-element ranges, use the robust highlighting approach
      const selectedText = range.toString().trim();
      
      if (selectedText.length < 3) {
        console.log('Selected text too short for multi-element highlighting'); // Debug log
        return;
      }
      
      console.log('Multi-element selection text:', selectedText.substring(0, 100)); // Debug log
      
      // Get the most appropriate container
      const searchContainer = this.findOptimalContainer(range);
      
      if (!searchContainer) {
        console.log('No suitable container found, using safe first-word highlighting only'); // Debug log
        this.highlightFirstWordOnly(selectedText, commentId);
        return;
      }
      
      console.log('Highlighting multi-element range in container:', searchContainer.tagName, searchContainer.className); // Debug log
      
      // Use the improved robust text highlighting method
      const success = this.highlightTextRobust(searchContainer, selectedText, commentId);
      
      if (!success) {
        console.log('Robust highlighting failed, trying fallback approach'); // Debug log
        // Fallback to original method for edge cases
        this.highlightTextInContainer(searchContainer, selectedText, commentId);
      }
      
    } catch (error) {
      console.warn('Multi-element range highlighting failed:', error);
    }
  }

  findOptimalContainer(range) {
    const commonAncestor = range.commonAncestorContainer;
    let searchContainer;
    
    if (commonAncestor.nodeType === Node.TEXT_NODE) {
      searchContainer = commonAncestor.parentElement;
    } else {
      searchContainer = commonAncestor;
    }
    
    // Walk up the DOM tree to find a good container that's not too large
    while (searchContainer && searchContainer !== document.body) {
      const containerTag = searchContainer.tagName?.toLowerCase();
      const containerText = searchContainer.textContent || '';
      
      // Check if this container is suitable
      if (this.isGoodHighlightContainer(searchContainer, containerText.length)) {
        return searchContainer;
      }
      
      // If container is too large but has a reasonable parent, try going up
      searchContainer = searchContainer.parentElement;
    }
    
    // If no good container found, use the common ancestor if it's reasonable
    const originalContainer = commonAncestor.nodeType === Node.TEXT_NODE ? 
      commonAncestor.parentElement : commonAncestor;
    
    const originalText = originalContainer.textContent || '';
    if (this.isGoodHighlightContainer(originalContainer, originalText.length)) {
      return originalContainer;
    }
    
    return null;
  }

  isGoodHighlightContainer(container, textLength) {
    const containerTag = container.tagName?.toLowerCase();
    
    // Exclude containers that are too large or too generic
    if (containerTag === 'body' || containerTag === 'html' || 
        container.classList.contains('md-typeset') ||
        container.classList.contains('md-content')) {
      return false;
    }
    
    // Exclude containers with too much text
    if (textLength > 2000) {
      return false;
    }
    
    // Prefer semantic containers
    const goodContainers = ['article', 'section', 'div', 'p', 'li', 'ul', 'ol', 'blockquote', 'pre', 'code', 'table', 'tr', 'td', 'th'];
    if (!goodContainers.includes(containerTag)) {
      return false;
    }
    
    return true;
  }

  highlightTextInContainer(container, selectedText, commentId) {
    // Safety check: don't highlight in containers that are too large
    const containerText = container.textContent || '';
    if (containerText.length > 2000) {
      console.warn('Container too large for safe highlighting, skipping'); // Debug log
      return;
    }
    
    // Limit to only short selections to avoid whole-page highlighting
    if (selectedText.length > 500) {
      console.warn('Selected text too long for safe highlighting, skipping'); // Debug log
      return;
    }
    
    console.log('Safe highlighting in container:', container.tagName, 'text length:', containerText.length); // Debug log
    
    // Use the improved robust text highlighting
    return this.highlightTextRobust(container, selectedText, commentId);
  }

  highlightTextRobust(container, selectedText, commentId) {
    // Create a more comprehensive text node mapping that preserves structure
    const textNodeInfo = this.buildTextNodeMap(container);
    
    if (textNodeInfo.textNodes.length === 0) {
      console.warn('No text nodes found in container');
      return false;
    }
    
    // Safety check: don't process too many text nodes
    if (textNodeInfo.textNodes.length > 50) {
      console.warn('Too many text nodes for safe highlighting, skipping'); // Debug log
      return false;
    }
    
    // Try multiple strategies to find the text
    const matchResult = this.findTextInNodeMap(textNodeInfo, selectedText);
    
    if (!matchResult) {
      console.warn('Could not find selected text in container'); // Debug log
      return false;
    }
    
    // Highlight the found text across the identified nodes
    return this.highlightAcrossNodes(matchResult, commentId);
  }

  buildTextNodeMap(container) {
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Skip already highlighted nodes
          if (node.parentElement.classList.contains('comment-highlight')) {
            return NodeFilter.FILTER_REJECT;
          }
          // Skip comment-related nodes
          if (this.isCommentRelatedNode && this.isCommentRelatedNode(node)) {
            return NodeFilter.FILTER_REJECT;
          }
          // Skip empty or whitespace-only nodes unless they have meaningful whitespace
          const text = node.textContent;
          if (text.trim() === '' && text.length > 10) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }.bind(this)
      },
      false
    );

    const textNodes = [];
    const nodeMap = [];
    let combinedText = '';
    let combinedTextNormalized = '';
    
    let node;
    while (node = walker.nextNode()) {
      const nodeText = node.textContent;
      const normalizedNodeText = nodeText.replace(/\s+/g, ' ');
      
      const nodeInfo = {
        node: node,
        text: nodeText,
        normalizedText: normalizedNodeText,
        startIndex: combinedText.length,
        endIndex: combinedText.length + nodeText.length,
        startIndexNormalized: combinedTextNormalized.length,
        endIndexNormalized: combinedTextNormalized.length + normalizedNodeText.length,
        parentElement: node.parentElement,
        elementPath: this.getElementPath(node.parentElement)
      };
      
      textNodes.push(node);
      nodeMap.push(nodeInfo);
      combinedText += nodeText;
      combinedTextNormalized += normalizedNodeText;
    }
    
    return {
      textNodes,
      nodeMap,
      combinedText,
      combinedTextNormalized
    };
  }

  getElementPath(element) {
    const path = [];
    let current = element;
    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();
      if (current.id) {
        selector += '#' + current.id;
      }
      if (current.className) {
        selector += '.' + current.className.split(' ').join('.');
      }
      path.unshift(selector);
      current = current.parentElement;
    }
    return path.join(' > ');
  }

  findTextInNodeMap(textNodeInfo, selectedText) {
    const { nodeMap, combinedText, combinedTextNormalized } = textNodeInfo;
    const normalizedSelected = selectedText.replace(/\s+/g, ' ').trim();
    
    // Strategy 1: Direct match in combined text
    let matchIndex = combinedText.indexOf(selectedText);
    if (matchIndex !== -1) {
      return this.mapTextPositionToNodes(nodeMap, matchIndex, matchIndex + selectedText.length, 'direct');
    }
    
    // Strategy 2: Normalized text match
    const normalizedMatchIndex = combinedTextNormalized.indexOf(normalizedSelected);
    if (normalizedMatchIndex !== -1) {
      // Map normalized position back to original text position
      const originalPosition = this.mapNormalizedToOriginalPosition(
        nodeMap, normalizedMatchIndex, normalizedMatchIndex + normalizedSelected.length
      );
      if (originalPosition) {
        return this.mapTextPositionToNodes(nodeMap, originalPosition.start, originalPosition.end, 'normalized');
      }
    }
    
    // Strategy 3: Fuzzy matching with word boundaries
    const words = normalizedSelected.split(/\s+/).filter(word => word.length > 0);
    if (words.length > 1) {
      const fuzzyMatch = this.findFuzzyTextMatch(nodeMap, words, combinedTextNormalized);
      if (fuzzyMatch) {
        return fuzzyMatch;
      }
    }
    
    // Strategy 4: Partial matching across elements
    const partialMatch = this.findPartialTextMatch(nodeMap, selectedText, combinedText);
    if (partialMatch) {
      return partialMatch;
    }
    
    return null;
  }

  mapNormalizedToOriginalPosition(nodeMap, normalizedStart, normalizedEnd) {
    let originalStart = -1;
    let originalEnd = -1;
    
    for (const nodeInfo of nodeMap) {
      // Check if this node contains the start position
      if (originalStart === -1 && 
          normalizedStart >= nodeInfo.startIndexNormalized && 
          normalizedStart < nodeInfo.endIndexNormalized) {
        const offsetInNode = normalizedStart - nodeInfo.startIndexNormalized;
        originalStart = nodeInfo.startIndex + this.mapNormalizedOffsetToOriginal(nodeInfo.text, offsetInNode);
      }
      
      // Check if this node contains the end position
      if (originalEnd === -1 && 
          normalizedEnd >= nodeInfo.startIndexNormalized && 
          normalizedEnd <= nodeInfo.endIndexNormalized) {
        const offsetInNode = normalizedEnd - nodeInfo.startIndexNormalized;
        originalEnd = nodeInfo.startIndex + this.mapNormalizedOffsetToOriginal(nodeInfo.text, offsetInNode);
      }
      
      if (originalStart !== -1 && originalEnd !== -1) {
        break;
      }
    }
    
    return (originalStart !== -1 && originalEnd !== -1) ? { start: originalStart, end: originalEnd } : null;
  }

  mapNormalizedOffsetToOriginal(text, normalizedOffset) {
    let originalPos = 0;
    let normalizedPos = 0;
    
    while (originalPos < text.length && normalizedPos < normalizedOffset) {
      if (/\s/.test(text[originalPos])) {
        // Skip multiple whitespace characters in original, count as one in normalized
        while (originalPos < text.length && /\s/.test(text[originalPos])) {
          originalPos++;
        }
        normalizedPos++;
      } else {
        originalPos++;
        normalizedPos++;
      }
    }
    
    return originalPos;
  }

  findFuzzyTextMatch(nodeMap, words, combinedTextNormalized) {
    const firstWord = words[0];
    const lastWord = words[words.length - 1];
    
    // Find all possible positions for first and last words
    const firstWordPositions = [];
    const lastWordPositions = [];
    
    let searchPos = 0;
    while (true) {
      const pos = combinedTextNormalized.indexOf(firstWord, searchPos);
      if (pos === -1) break;
      firstWordPositions.push(pos);
      searchPos = pos + 1;
    }
    
    searchPos = 0;
    while (true) {
      const pos = combinedTextNormalized.indexOf(lastWord, searchPos);
      if (pos === -1) break;
      lastWordPositions.push(pos);
      searchPos = pos + 1;
    }
    
    // Find the best combination of first and last word positions
    let bestMatch = null;
    let bestScore = -1;
    
    for (const firstPos of firstWordPositions) {
      for (const lastPos of lastWordPositions) {
        if (lastPos >= firstPos) {
          const matchText = combinedTextNormalized.substring(firstPos, lastPos + lastWord.length);
          const expectedLength = words.join(' ').length;
          
          // Score this match
          let score = 0;
          
          // Prefer shorter matches (less extra text)
          const lengthRatio = expectedLength / matchText.length;
          score += lengthRatio * 100;
          
          // Prefer matches where words appear in order
          let wordsInOrder = true;
          let lastFoundPos = firstPos;
          for (let i = 1; i < words.length - 1; i++) {
            const wordPos = matchText.indexOf(words[i], lastFoundPos - firstPos);
            if (wordPos === -1) {
              wordsInOrder = false;
              break;
            }
            lastFoundPos = firstPos + wordPos;
          }
          
          if (wordsInOrder) {
            score += 50; // Bonus for words in order
          }
          
          // Check if this is a reasonable match (not too much extra text)
          if (matchText.length <= expectedLength * 1.5 && score > bestScore) {
            bestScore = score;
            bestMatch = { firstPos, lastPos: lastPos + lastWord.length, matchText };
          }
        }
      }
    }
    
    if (bestMatch) {
      return this.mapTextPositionToNodes(nodeMap, bestMatch.firstPos, bestMatch.lastPos, 'fuzzy');
    }
    
    return null;
  }

  findPartialTextMatch(nodeMap, selectedText, combinedText) {
    // Try to match parts of the selected text across nodes
    const threshold = Math.min(selectedText.length * 0.7, selectedText.length - 5);
    
    for (let start = 0; start <= combinedText.length - threshold; start++) {
      for (let length = threshold; length <= selectedText.length && start + length <= combinedText.length; length++) {
        const candidate = combinedText.substring(start, start + length);
        const similarity = this.calculateTextSimilarity(selectedText, candidate);
        
        if (similarity > 0.8) {
          return this.mapTextPositionToNodes(nodeMap, start, start + length, 'partial');
        }
      }
    }
    
    return null;
  }

  mapTextPositionToNodes(nodeMap, startPos, endPos, strategy) {
    const affectedNodes = [];
    
    for (const nodeInfo of nodeMap) {
      // Check if this node overlaps with the text position
      if (nodeInfo.startIndex < endPos && nodeInfo.endIndex > startPos) {
        const nodeStart = Math.max(0, startPos - nodeInfo.startIndex);
        const nodeEnd = Math.min(nodeInfo.text.length, endPos - nodeInfo.startIndex);
        
        if (nodeStart < nodeEnd) {
          affectedNodes.push({
            node: nodeInfo.node,
            startOffset: nodeStart,
            endOffset: nodeEnd,
            text: nodeInfo.text.substring(nodeStart, nodeEnd)
          });
        }
      }
    }
    
    return affectedNodes.length > 0 ? { nodes: affectedNodes, strategy } : null;
  }

  highlightAcrossNodes(matchResult, commentId) {
    const { nodes, strategy } = matchResult;
    let successCount = 0;
    
    console.log(`Highlighting text using ${strategy} strategy across ${nodes.length} nodes`);
    
    for (const nodeInfo of nodes) {
      try {
        this.highlightPortionOfTextNode(
          nodeInfo.node, 
          nodeInfo.startOffset, 
          nodeInfo.endOffset, 
          commentId
        );
        successCount++;
        console.log(`✓ Highlighted "${nodeInfo.text}" in ${nodeInfo.node.parentElement.tagName}`);
      } catch (error) {
        console.warn('Failed to highlight node:', error, nodeInfo);
      }
    }
    
    console.log(`Successfully highlighted ${successCount}/${nodes.length} text nodes using ${strategy}`);
    return successCount > 0;
  }

  highlightPortionOfTextNode(textNode, startOffset, endOffset, commentId) {
    try {
      const parent = textNode.parentNode;
      const text = textNode.textContent;
      
      // Split the text node
      const beforeText = text.substring(0, startOffset);
      const highlightText = text.substring(startOffset, endOffset);
      const afterText = text.substring(endOffset);
      
      // Create the highlight span
      const highlight = document.createElement('span');
      highlight.className = 'comment-highlight';
      highlight.setAttribute('data-comment-id', commentId);
      highlight.textContent = highlightText;
      highlight.title = 'Comment selection';
      
      // Add click handler
      highlight.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showCommentDetails(this.comments.find(c => c.id == commentId));
      });
      
      // Replace the original text node with the split version
      parent.removeChild(textNode);
      
      if (beforeText) {
        parent.appendChild(document.createTextNode(beforeText));
      }
      parent.appendChild(highlight);
      if (afterText) {
        parent.appendChild(document.createTextNode(afterText));
      }
      
    } catch (error) {
      console.warn('Error highlighting portion of text node:', error);
    }
  }

  highlightFirstWordOnly(selectedText, commentId) {
    console.log('Using safe first-word-only highlighting'); // Debug log
    
    // Get just the first few words for safety
    const words = selectedText.trim().split(/\s+/);
    const firstWords = words.slice(0, 2).join(' '); // Just first 2 words
    
    if (firstWords.length < 2) {
      console.log('Selected text too short for highlighting'); // Debug log
      return;
    }
    
    console.log('Highlighting first words only:', firstWords); // Debug log
    
    // Find the first occurrence of these words in the current viewport
    const contentArea = document.querySelector('.md-typeset');
    if (!contentArea) return;
    
    // Use a very limited search
    const walker = document.createTreeWalker(
      contentArea,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function(node) {
          // Only accept text nodes that aren't already highlighted
          if (node.parentElement.classList.contains('comment-highlight')) {
            return NodeFilter.FILTER_REJECT;
          }
          // Skip comment-related nodes
          if (this.isCommentRelatedNode && this.isCommentRelatedNode(node)) {
            return NodeFilter.FILTER_REJECT;
          }
          // Only check visible elements
          const rect = node.parentElement.getBoundingClientRect();
          if (rect.height === 0 || rect.width === 0) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }.bind(this)
      },
      false
    );

    let node;
    while (node = walker.nextNode()) {
      const text = node.textContent.toLowerCase();
      const searchText = firstWords.toLowerCase();
      
      const index = text.indexOf(searchText);
      if (index !== -1) {
        // Found it! Highlight just this portion
        const parent = node.parentNode;
        const originalText = node.textContent;
        
        const beforeText = originalText.substring(0, index);
        const highlightText = originalText.substring(index, index + firstWords.length);
        const afterText = originalText.substring(index + firstWords.length);
        
        // Create highlight span
        const highlight = document.createElement('span');
        highlight.className = 'comment-highlight';
        highlight.setAttribute('data-comment-id', commentId);
        highlight.textContent = highlightText;
        highlight.title = `Comment: "${selectedText.substring(0, 50)}${selectedText.length > 50 ? '...' : ''}"`;
        
        // Add click handler
        highlight.addEventListener('click', (e) => {
          e.stopPropagation();
          this.showCommentDetails(this.comments.find(c => c.id == commentId));
        });
        
        // Replace the text node
        parent.removeChild(node);
        if (beforeText) {
          parent.appendChild(document.createTextNode(beforeText));
        }
        parent.appendChild(highlight);
        if (afterText) {
          parent.appendChild(document.createTextNode(afterText));
        }
        
        console.log('Successfully highlighted first words:', firstWords); // Debug log
        return; // Stop after first match
      }
    }
    
    console.log('Could not find first words for highlighting'); // Debug log
  }

  highlightTextRange(textNodes, selectedText, commentId, startOffset) {
    try {
      // Calculate the actual start and end positions in the text nodes
      let currentOffset = 0;
      let startNode = null;
      let startPos = 0;
      let endNode = null;
      let endPos = 0;
      
      const normalizedSelected = selectedText.replace(/\s+/g, ' ').trim();
      
      for (let i = 0; i < textNodes.length; i++) {
        const node = textNodes[i];
        const nodeText = node.textContent;
        const nodeLength = nodeText.length;
        
        if (startNode === null && currentOffset + nodeLength > startOffset) {
          startNode = node;
          startPos = startOffset - currentOffset;
        }
        
        if (startNode !== null && currentOffset + nodeLength >= startOffset + normalizedSelected.length) {
          endNode = node;
          endPos = startOffset + normalizedSelected.length - currentOffset;
          break;
        }
        
        currentOffset += nodeLength;
      }
      
      if (startNode && endNode) {
        const range = document.createRange();
        range.setStart(startNode, Math.max(0, startPos));
        range.setEnd(endNode, Math.min(endNode.textContent.length, endPos));

        const highlight = document.createElement('span');
        highlight.className = 'comment-highlight';
        highlight.setAttribute('data-comment-id', commentId);
        highlight.title = `Comment: ${selectedText.substring(0, 50)}...`;
        
        range.surroundContents(highlight);
        
        // Click to view comment
        highlight.addEventListener('click', (e) => {
          e.stopPropagation();
          this.showCommentDetails(this.comments.find(c => c.id == commentId));
        });
      }
    } catch (error) {
      console.warn('Could not highlight text range:', error);
      this.highlightTextFallback(textNodes[0].parentElement, selectedText, commentId);
    }
  }

  highlightTextFallback(element, selectedText, commentId) {
    console.log('Trying fallback highlight for text:', selectedText.substring(0, 50)); // Debug log
    
    // Try multiple approaches for highlighting multi-line selections
    try {
      // Approach 1: Try to highlight in the original container
      const container = element.closest('p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, td, th') || element;
      console.log('Fallback container:', container.tagName, container.textContent.substring(0, 50)); // Debug log
      
      const originalHTML = container.innerHTML;
      
      // Split the selected text into words and try to highlight the first few words
      const words = selectedText.trim().split(/\s+/);
      const firstFewWords = words.slice(0, Math.min(5, words.length)).join('\\s+');
      
      console.log('Trying to highlight first few words:', firstFewWords); // Debug log
      
      // Escape special regex characters
      const escapedText = firstFewWords.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
      // Use regex replacement with word boundaries
      const regex = new RegExp(`(${escapedText})`, 'i');
      const highlightedHTML = originalHTML.replace(
        regex,
        `<span class="comment-highlight" data-comment-id="${commentId}" title="Comment: ${selectedText.substring(0, 50)}...">$1</span>`
      );
      
      if (highlightedHTML !== originalHTML) {
        container.innerHTML = highlightedHTML;
        console.log('Successfully highlighted with fallback approach'); // Debug log
        
        // Re-add click handler
        const highlight = container.querySelector(`[data-comment-id="${commentId}"]`);
        if (highlight) {
          highlight.addEventListener('click', (e) => {
            e.stopPropagation();
            this.showCommentDetails(this.comments.find(c => c.id == commentId));
          });
        }
        return; // Success, exit here
      }
      
      // Approach 2: If that didn't work, try highlighting just the first word
      const firstWord = words[0];
      if (firstWord && firstWord.length > 2) {
        console.log('Trying to highlight just first word:', firstWord); // Debug log
        
        const escapedFirstWord = firstWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const firstWordRegex = new RegExp(`\\b(${escapedFirstWord})\\b`, 'i');
        const firstWordHTML = originalHTML.replace(
          firstWordRegex,
          `<span class="comment-highlight" data-comment-id="${commentId}" title="Comment: ${selectedText.substring(0, 50)}...">$1</span>`
        );
        
        if (firstWordHTML !== originalHTML) {
          container.innerHTML = firstWordHTML;
          console.log('Successfully highlighted first word only'); // Debug log
          
          // Re-add click handler
          const highlight = container.querySelector(`[data-comment-id="${commentId}"]`);
          if (highlight) {
            highlight.addEventListener('click', (e) => {
              e.stopPropagation();
              this.showCommentDetails(this.comments.find(c => c.id == commentId));
            });
          }
          return;
        }
      }
      
      console.log('All highlight attempts failed, text may span multiple elements'); // Debug log
      
    } catch (error) {
      console.warn('Fallback highlight failed:', error);
    }
  }



  showCommentDetails(comment, editMode = false) {
    // Remove any existing comment detail popup and its event listeners
    const existingPopup = document.querySelector('.comment-detail-popup');
    if (existingPopup) {
      // Clean up ESC handler if it exists
      if (existingPopup._escHandler) {
        document.removeEventListener('keydown', existingPopup._escHandler);
      }
      existingPopup.remove();
    }

    // Create comment detail popup
    const popup = document.createElement('div');
    popup.className = 'comment-detail-popup';
    
    if (editMode) {
      popup.innerHTML = `
        <div class="comment-detail-header">
          <div class="comment-meta">
            Line ${comment.lineNumber} • ${this.formatDate(comment.timestamp)}
          </div>
          <button class="comment-detail-close">&times;</button>
        </div>
        ${comment.selectedText ? `<div class="comment-selected-text">"${comment.selectedText}"</div>` : ''}
        <div class="comment-edit-form">
          <textarea class="comment-edit-textarea" placeholder="Edit your comment...">${comment.text}</textarea>
          <div class="comment-form-help">
            <small><a href="https://www.markdownguide.org/cheat-sheet/" target="_blank">Basic Markdown supported</a>: <strong>**bold**</strong>, <em>[links](url)</em>, <code>\`code\`</code>, # headers, lists</small>
          </div>
          <div class="comment-edit-actions">
            <button class="comment-btn-cancel">Cancel</button>
            <button class="comment-btn-save-edit">Save</button>
          </div>
        </div>
      `;
    } else {
      popup.innerHTML = `
        <div class="comment-detail-header">
          <div class="comment-meta">
            Line ${comment.lineNumber} • ${this.formatDate(comment.timestamp)}
          </div>
          <button class="comment-detail-close">&times;</button>
        </div>
        ${comment.selectedText ? `<div class="comment-selected-text">"${comment.selectedText}"</div>` : ''}
        <div class="comment-detail-text">${this.renderMarkdown(comment.text)}</div>
        <div class="comment-detail-actions">
          <button class="comment-btn-edit">Edit</button>
          <button class="comment-btn-delete">Delete</button>
          <button class="comment-btn-goto">Go to Location</button>
        </div>
      `;
    }

    document.body.appendChild(popup);

    // Position popup
    popup.style.position = 'fixed';
    popup.style.left = '50%';
    popup.style.top = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    popup.style.zIndex = '10000';

    // Event listeners
    popup.querySelector('.comment-detail-close').addEventListener('click', () => {
      if (popup._escHandler) {
        document.removeEventListener('keydown', popup._escHandler);
      }
      popup.remove();
    });

    if (editMode) {
      // Edit mode event listeners
      popup.querySelector('.comment-btn-cancel').addEventListener('click', () => {
        // Switch back to view mode
        this.showCommentDetails(comment, false);
      });

      popup.querySelector('.comment-btn-save-edit').addEventListener('click', async () => {
        const newText = popup.querySelector('.comment-edit-textarea').value.trim();
        if (newText) {
          await this.updateComment(comment.id, newText);
          if (popup._escHandler) {
            document.removeEventListener('keydown', popup._escHandler);
          }
          popup.remove();
        }
      });

      // Focus on textarea
      setTimeout(() => {
        const textarea = popup.querySelector('.comment-edit-textarea');
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      }, 100);
    } else {
      // View mode event listeners
      popup.querySelector('.comment-btn-edit').addEventListener('click', () => {
        // Switch to edit mode
        this.showCommentDetails(comment, true);
      });

      popup.querySelector('.comment-btn-delete').addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this comment?')) {
          this.deleteComment(comment.id);
          if (popup._escHandler) {
            document.removeEventListener('keydown', popup._escHandler);
          }
          popup.remove();
        }
      });

      popup.querySelector('.comment-btn-goto').addEventListener('click', () => {
        this.goToComment(comment);
        if (popup._escHandler) {
          document.removeEventListener('keydown', popup._escHandler);
        }
        popup.remove();
      });
    }

    // Close on ESC
    const escHandler = (e) => {
      if (e.key === 'Escape') {
        if (editMode) {
          // In edit mode, ESC cancels edit
          this.showCommentDetails(comment, false);
        } else {
          popup.remove();
          document.removeEventListener('keydown', escHandler);
        }
      }
    };
    // Store handler reference for cleanup
    popup._escHandler = escHandler;
    document.addEventListener('keydown', escHandler);
  }

  showCommentInfo(comment, buttonElement) {
    // Remove any existing info popup
    const existingPopup = document.querySelector('.comment-info-popup');
    if (existingPopup) existingPopup.remove();

    const popup = document.createElement('div');
    popup.className = 'comment-info-popup';
    popup.innerHTML = `
      <div class="comment-info-header">
        <button class="comment-info-close">&times;</button>
      </div>
      <div class="comment-info-content">
        <div class="comment-info-row">
          <strong>ID:</strong> ${comment.id}
        </div>
        <div class="comment-info-row">
          <strong>Page:</strong> ${comment.page}
        </div>
        <div class="comment-info-row">
          <strong>Line:</strong> ${comment.lineNumber}
        </div>
        <div class="comment-info-row">
          <strong>Type:</strong> ${comment.type}
        </div>
        <div class="comment-info-row">
          <strong>Created:</strong> ${this.formatDate(comment.timestamp)}
        </div>
        ${comment.selectedText ? `
        <div class="comment-info-row">
          <strong>Selected Text:</strong>
          <div class="comment-info-selected">${comment.selectedText}</div>
        </div>
        ` : ''}
        ${comment.textSelections && comment.textSelections.length > 0 ? `
        <div class="comment-info-row">
          <strong>Text Selections:</strong>
          <div class="comment-info-selected">${comment.textSelections.length} selections across multiple elements</div>
        </div>
        ` : ''}
        <div class="comment-info-row">
          <strong>Element Selector:</strong>
          <div class="comment-info-selector">${comment.elementSelector || 'N/A'}</div>
        </div>
      </div>
    `;

    document.body.appendChild(popup);

    // Position near the button
    const rect = buttonElement.getBoundingClientRect();
    popup.style.position = 'fixed';
    popup.style.left = Math.max(10, rect.left - 250) + 'px';
    popup.style.top = (rect.bottom + 5) + 'px';
    popup.style.zIndex = '10001';

    // Ensure popup stays within viewport
    setTimeout(() => {
      const popupRect = popup.getBoundingClientRect();
      if (popupRect.right > window.innerWidth) {
        popup.style.left = (window.innerWidth - popupRect.width - 10) + 'px';
      }
      if (popupRect.bottom > window.innerHeight) {
        popup.style.top = (rect.top - popupRect.height - 5) + 'px';
      }
    }, 0);

    // Add close button event listener
    popup.querySelector('.comment-info-close').addEventListener('click', () => {
      popup.remove();
      clearTimeout(closeTimer);
      document.removeEventListener('click', clickHandler);
    });

    // Auto-close after delay or on click outside
    const closeTimer = setTimeout(() => {
      popup.remove();
    }, 5000);

    const clickHandler = (e) => {
      if (!popup.contains(e.target) && !buttonElement.contains(e.target)) {
        popup.remove();
        clearTimeout(closeTimer);
        document.removeEventListener('click', clickHandler);
      }
    };

    setTimeout(() => {
      document.addEventListener('click', clickHandler);
    }, 100);
  }

  async updateComment(commentId, newText) {
    const comment = this.comments.find(c => c.id === commentId);
    if (comment) {
      comment.text = newText;
      comment.timestamp = new Date().toISOString(); // Update timestamp
      await this.saveCommentsToStorage();
      this.updateCommentPanel();
      console.log('✏️ Updated comment:', commentId);
    }
  }

  showMeatballMenu(buttonElement, comment) {
    const existingDropdown = document.querySelector('.comment-meatball-dropdown');
    
    // If clicking the same button that has an open dropdown, close it
    if (existingDropdown && this.activeMeatballButton === buttonElement) {
      existingDropdown.remove();
      this.activeMeatballButton = null;
      return;
    }
    
    // Remove any existing dropdown
    if (existingDropdown) {
      existingDropdown.remove();
    }

    const dropdown = document.createElement('div');
    dropdown.className = 'comment-meatball-dropdown';
    dropdown.innerHTML = `
      <button class="comment-menu-item" data-action="edit">Edit</button>
      <button class="comment-menu-item" data-action="delete">Delete</button>
    `;

    // Store reference to the active button
    this.activeMeatballButton = buttonElement;

    // Append to body for proper fixed positioning
    document.body.appendChild(dropdown);

    // Position dropdown immediately after adding to DOM
    const rect = buttonElement.getBoundingClientRect();
    dropdown.style.position = 'fixed';
    dropdown.style.top = (rect.bottom + 2) + 'px';
    dropdown.style.left = (rect.left) + 'px';
    dropdown.style.zIndex = '10001';
    dropdown.style.display = 'block'; // Ensure it's visible

    // Adjust position to stay within viewport
    requestAnimationFrame(() => {
      const dropdownRect = dropdown.getBoundingClientRect();
      
      // Adjust horizontal position if dropdown goes off-screen
      if (dropdownRect.right > window.innerWidth) {
        dropdown.style.left = (rect.right - dropdownRect.width) + 'px';
      }
      if (dropdownRect.left < 0) {
        dropdown.style.left = '10px';
      }
      
      // Adjust vertical position if dropdown goes off-screen
      if (dropdownRect.bottom > window.innerHeight) {
        dropdown.style.top = (rect.top - dropdownRect.height - 2) + 'px';
      }
    });

    // Add click handlers for menu items
    dropdown.querySelectorAll('.comment-menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = item.dataset.action;
        this.handleMeatballMenuAction(action, comment);
        dropdown.remove();
        this.activeMeatballButton = null; // Clear active button reference
      });
    });

    // Auto-close on click outside
    const clickHandler = (e) => {
      if (!dropdown.contains(e.target) && !buttonElement.contains(e.target)) {
        dropdown.remove();
        this.activeMeatballButton = null; // Clear active button reference
        document.removeEventListener('click', clickHandler);
      }
    };

    // Add the click handler immediately
    setTimeout(() => {
      document.addEventListener('click', clickHandler);
    }, 10);
  }

  handleMeatballMenuAction(action, comment) {
    switch (action) {
      case 'edit':
        // Navigate to comment location first, then show edit popup
        this.goToComment(comment);
        setTimeout(() => {
          this.showCommentDetails(comment, true);
        }, 500); // Give time for navigation to complete
        break;
      case 'delete':
        if (confirm('Are you sure you want to delete this comment?')) {
          this.deleteComment(comment.id);
        }
        break;
    }
  }

  async deleteComment(commentId) {
    this.comments = this.comments.filter(c => c.id !== commentId);
    await this.saveCommentsToStorage();
    
    // Remove all visual markers and highlights for this comment
    const markers = document.querySelectorAll(`[data-comment-id="${commentId}"]`);
    console.log('🗑️ Removing', markers.length, 'markers/highlights for comment:', commentId);
    
    markers.forEach(marker => {
      if (marker.classList.contains('comment-highlight-container')) {
        // For overlay highlight containers, just remove
        marker.remove();
        console.log('✅ Removed overlay highlight container');
      } else if (marker.classList.contains('comment-highlight')) {
        // For old-style inline highlights, restore the original text
        this.removeHighlight(marker);
      } else if (marker.classList.contains('comment-marker-inline') || marker.classList.contains('comment-marker')) {
        // For markers, just remove
        marker.remove();
        console.log('✅ Removed marker element');
      } else {
        // Generic fallback
        marker.remove();
      }
    });
    
    this.updateCommentPanel();
  }

  removeHighlight(highlightElement) {
    try {
      const parent = highlightElement.parentNode;
      const text = highlightElement.textContent;
      
      // Replace the highlight with plain text
      parent.replaceChild(document.createTextNode(text), highlightElement);
      
      // Normalize adjacent text nodes
      parent.normalize();
      
      console.log('Removed highlight:', text);
      
    } catch (error) {
      console.warn('Error removing highlight:', error);
      // Fallback: just remove the element
      highlightElement.remove();
    }
  }

  goToComment(comment) {
    // Check if comment is on the current page
    if (comment.page === this.currentPage) {
      console.log('🎯 Same-page navigation to comment:', comment.id);
      // For same-page navigation, directly scroll without changing hash to avoid navigation triggers
      this.scrollToAndHighlightComment(comment);
      // Set hash silently (for URL state) after a small delay to avoid triggering navigation
      setTimeout(() => {
        if (window.location.hash !== `#comment-${comment.id}`) {
          history.replaceState(null, null, `#comment-${comment.id}`);
        }
      }, 100);
    } else {
      // Navigate to a different page
      this.navigateToPage(comment.page, comment.id);
    }
  }

  scrollToAndHighlightComment(comment) {
    try {
      // First try to find the inline comment marker (the visual marker with edit icon)
      const commentMarkerInline = document.querySelector(`[data-comment-id="${comment.id}"].comment-marker-inline`);
      if (commentMarkerInline) {
        commentMarkerInline.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Highlight the marker temporarily
        commentMarkerInline.style.transform = 'scale(1.2)';
        commentMarkerInline.style.backgroundColor = 'rgba(255, 102, 0, 0.3)';
        setTimeout(() => {
          commentMarkerInline.style.transform = '';
          commentMarkerInline.style.backgroundColor = '';
        }, 2000);
        return;
      }

      // Fallback: try to find the regular comment marker  
      const commentMarker = document.querySelector(`[data-comment-id="${comment.id}"].comment-marker`);
      if (commentMarker) {
        commentMarker.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Highlight the marker temporarily
        commentMarker.style.transform = 'scale(1.2)';
        commentMarker.style.backgroundColor = 'rgba(255, 102, 0, 0.3)';
        setTimeout(() => {
          commentMarker.style.transform = '';
          commentMarker.style.backgroundColor = '';
        }, 2000);
        return;
      }

      // If no marker found, try to find the text highlight
      const textHighlight = document.querySelector(`[data-comment-id="${comment.id}"].comment-highlight`);
      if (textHighlight) {
        textHighlight.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        // Highlight the text temporarily
        const originalBg = textHighlight.style.backgroundColor;
        textHighlight.style.backgroundColor = 'rgba(255, 102, 0, 0.6)';
        setTimeout(() => {
          textHighlight.style.backgroundColor = originalBg;
        }, 2000);
        return;
      }

      // Try to find by line number using data-md-line - most reliable method
      if (comment.lineNumber) {
        const lineElement = document.querySelector(`[data-md-line="${comment.lineNumber}"]`);
        if (lineElement) {
          lineElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Highlight the line element temporarily
          lineElement.style.backgroundColor = 'rgba(255, 102, 0, 0.2)';
          lineElement.style.border = '2px solid var(--scorchsoft-orange)';
          setTimeout(() => {
            lineElement.style.backgroundColor = '';
            lineElement.style.border = '';
          }, 2000);
          
          console.log('Navigated to comment using line number:', comment.lineNumber);
          return;
        }
      }

      // Fallback: try to find by element selector (but avoid body/html)
      if (comment.elementSelector && comment.elementSelector !== 'body' && !comment.elementSelector.includes('html')) {
        const element = document.querySelector(comment.elementSelector);
        if (element && element !== document.body) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Highlight the element based on settings
          if (this.highlightsAlwaysOn) {
            // Persistent highlighting - add a class
            element.classList.add('comment-persistent-highlight');
            
            // Also ensure the text highlight is visible if it's a selection comment
            if (comment.type === 'selection') {
              const textHighlight = document.querySelector(`[data-comment-id="${comment.id}"].comment-highlight`);
              if (textHighlight) {
                textHighlight.classList.add('comment-highlight-persistent');
              }
            }
          } else {
            // Temporary highlighting
            element.style.backgroundColor = 'rgba(255, 102, 0, 0.2)';
            setTimeout(() => {
              element.style.backgroundColor = '';
            }, 2000);
          }
        }
      }
    } catch (error) {
      console.warn('Could not navigate to comment:', error);
    }
  }

  navigateToPage(targetPage, commentId = null) {
    try {
      // Check if instant navigation is available (navigation.instant feature)
      const hasInstantNavigation = document.querySelector('[data-md-feature="navigation.instant"]') || 
                                   (typeof app !== 'undefined' && app.location$);
      
      if (hasInstantNavigation) {
        console.log('Using MkDocs instant navigation to:', targetPage);
        
        // Create a temporary link element and simulate clicking it
        // This triggers MkDocs Material's instant navigation properly
        const tempLink = document.createElement('a');
        tempLink.href = commentId ? `${targetPage}#comment-${commentId}` : targetPage;
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        
        // Store current comment panel and mode state before navigation
        const panel = document.getElementById('comment-panel');
        const isPanelVisible = panel && panel.style.display !== 'none';
        const isCommentModeActive = this.isCommentMode;
        
        sessionStorage.setItem('commentPanelVisible', isPanelVisible.toString());
        sessionStorage.setItem('commentModeActive', isCommentModeActive.toString());
        
        // Set up a listener to scroll to the comment once the page loads
        if (commentId) {
          // Store the comment ID in sessionStorage for retrieval after navigation
          sessionStorage.setItem('scrollToCommentId', commentId.toString());
          
          // Listen for navigation completion
          if (typeof app !== 'undefined' && app.location$) {
            const subscription = app.location$.subscribe(() => {
              setTimeout(() => {
                const storedCommentId = sessionStorage.getItem('scrollToCommentId');
                if (storedCommentId) {
                  sessionStorage.removeItem('scrollToCommentId');
                  const comment = this.comments.find(c => c.id === parseInt(storedCommentId));
                  if (comment && comment.page === this.currentPage) {
                    this.goToComment(comment);
                  }
                }
              }, 100);
              subscription.unsubscribe(); // Only run once
            });
          } else {
            // Fallback: check for navigation using URL change
            setTimeout(() => {
              const storedCommentId = sessionStorage.getItem('scrollToCommentId');
              if (storedCommentId && window.location.pathname === targetPage) {
                sessionStorage.removeItem('scrollToCommentId');
                const comment = this.comments.find(c => c.id === parseInt(storedCommentId));
                if (comment) {
                  this.goToComment(comment);
                }
              }
            }, 300);
          }
        }
        
        // Simulate the click to trigger instant navigation
        tempLink.click();
        
        // Clean up the temporary link
        setTimeout(() => {
          if (tempLink.parentNode) {
            tempLink.parentNode.removeChild(tempLink);
          }
        }, 100);
        
        return;
      }
      
      // Fallback: construct absolute URL and navigate normally
      console.log('Using standard navigation to:', targetPage);
      const targetUrl = new URL(targetPage, window.location.origin);
      
      if (commentId) {
        // Add comment ID as hash for potential future reference
        targetUrl.hash = `comment-${commentId}`;
      }
      
      window.location.href = targetUrl.href;
      
    } catch (error) {
      console.warn('Navigation failed, falling back to direct assignment:', error);
      // Last resort: construct the absolute URL manually
      const baseUrl = window.location.origin;
      const fullUrl = targetPage.startsWith('/') ? baseUrl + targetPage : baseUrl + '/' + targetPage;
      const finalUrl = commentId ? `${fullUrl}#comment-${commentId}` : fullUrl;
      window.location.href = finalUrl;
    }
  }

  toggleCommentMode() {
    this.isCommentMode = !this.isCommentMode;
    
    const toggle = document.getElementById('comment-toggle');
    const body = document.body;
    
    if (this.isCommentMode) {
      toggle.classList.add('active');
      body.classList.add('comment-mode');
      this.showCommentPanel();
      
      // Clear inline styles to let CSS control visibility
      document.querySelectorAll('.comment-highlight-container').forEach(container => {
        container.style.display = '';
      });
    } else {
      toggle.classList.remove('active');
      body.classList.remove('comment-mode');
      this.hideCommentForm();
      
      // Clear inline styles to let CSS control visibility
      document.querySelectorAll('.comment-highlight-container').forEach(container => {
        container.style.display = '';
      });
    }
  }

  showCommentPanel() {
    const panel = document.getElementById('comment-panel');
    panel.classList.add('open');
    this.updateCommentPanel();
  }

  switchCommentTab(tab) {
    document.querySelectorAll('.comment-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    
    document.getElementById('comment-list-current').style.display = tab === 'current' ? 'block' : 'none';
    document.getElementById('comment-list-all').style.display = tab === 'all' ? 'block' : 'none';
    
    this.updateCommentPanel();
  }

  updateCommentPanel() {
    const currentList = document.getElementById('comment-list-current');
    const allList = document.getElementById('comment-list-all');
    
    // Current page comments
    const currentComments = this.comments.filter(c => c.page === this.currentPage);
    currentList.innerHTML = this.renderCommentList(currentComments);
    
    // Update tab counters
    const currentTab = document.querySelector('[data-tab="current"]');
    const allTab = document.querySelector('[data-tab="all"]');
    
    if (currentTab) {
      currentTab.textContent = `This Page (${currentComments.length})`;
    }
    if (allTab) {
      allTab.textContent = `All Pages (${this.comments.length})`;
    }
    
    // All comments grouped by page
    const allComments = this.comments.reduce((groups, comment) => {
      if (!groups[comment.page]) groups[comment.page] = [];
      groups[comment.page].push(comment);
      return groups;
    }, {});
    
    allList.innerHTML = Object.keys(allComments).map(page => `
      <div class="comment-group">
        <div class="comment-group-header">${this.getPageTitle(page)} (${allComments[page].length})</div>
        ${this.renderCommentList(allComments[page])}
      </div>
    `).join('');

    // Add click handlers for comment items
    document.querySelectorAll('.comment-item').forEach(item => {
      // Remove any existing event listeners to prevent duplicates
      const clonedItem = item.cloneNode(true);
      item.parentNode.replaceChild(clonedItem, item);
      
      clonedItem.addEventListener('click', (e) => {
        // Don't trigger if clicking on info button, meatball menu, or their children
        if (e.target.closest('.comment-info-btn') || e.target.closest('.comment-meatball-menu')) {
          e.stopPropagation();
          return;
        }
        
        const commentId = parseInt(clonedItem.dataset.commentId);
        const comment = this.comments.find(c => c.id === commentId);
        if (comment) {
          this.goToComment(comment);
        }
      });

      // Right-click to delete
      clonedItem.addEventListener('contextmenu', async (e) => {
        e.preventDefault();
        const commentId = parseInt(clonedItem.dataset.commentId);
        if (confirm('Delete this comment?')) {
          await this.deleteComment(commentId);
        }
      });
    });

    // Add info button handlers with fresh references
    document.querySelectorAll('.comment-info-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const commentItem = btn.closest('.comment-item');
        if (!commentItem) {
          console.warn('Could not find comment item for info button');
          return;
        }
        
        const commentId = parseInt(commentItem.dataset.commentId);
        const comment = this.comments.find(c => c.id === commentId);
        if (comment) {
          console.log('Showing comment info for:', comment.id); // Debug log
          this.showCommentInfo(comment, btn);
        } else {
          console.warn('Could not find comment with ID:', commentId);
        }
      });
    });

    // Add meatball menu handlers with fresh references
    document.querySelectorAll('.comment-meatball-menu').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const commentId = parseInt(btn.dataset.commentId);
        const comment = this.comments.find(c => c.id === commentId);
        if (comment) {
          this.showMeatballMenu(btn, comment);
        }
      });
    });
  }

  renderCommentList(comments) {
    if (comments.length === 0) {
      return '<div class="no-comments">No comments yet</div>';
    }

    return comments.map(comment => `
      <div class="comment-item" data-comment-id="${comment.id}">
        <div class="comment-item-header">
          <span class="comment-line">Line ${comment.lineNumber}</span>
          <div class="comment-item-actions">
            <span class="comment-date">${this.formatDate(comment.timestamp)}</span>
            <button class="comment-info-btn" title="Show comment details">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
              </svg>
            </button>
            <button class="comment-meatball-menu" title="Comment options" data-comment-id="${comment.id}">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
              </svg>
            </button>
            
          </div>
        </div>
        ${comment.selectedText ? `<div class="comment-selection">"${comment.selectedText.substring(0, 50)}${comment.selectedText.length > 50 ? '...' : ''}"</div>` : ''}
        <div class="comment-text">${this.renderMarkdown(comment.text)}</div>
      </div>
    `).join('');
  }

  restoreComments() {
    console.log('🚨 RESTORE COMMENTS CALLED from:', new Error().stack);
    
    // Remove existing markers and highlights (all types)
    document.querySelectorAll('.comment-marker, .comment-marker-inline, .comment-highlight, .comment-highlight-container').forEach(el => el.remove());
    document.querySelectorAll('.comment-persistent-highlight').forEach(el => {
      el.classList.remove('comment-persistent-highlight');
    });
    
    // Re-add markers for current page
    const currentComments = this.comments.filter(c => c.page === this.currentPage);
    console.log('🔄 Restoring', currentComments.length, 'comments for current page');
    
    currentComments.forEach((comment, index) => {
      console.log(`🔄 Restoring comment ${index + 1}/${currentComments.length}: ID ${comment.id}`);
      this.addCommentMarker(comment);
    });

    // Update highlight visibility after all comments are restored
    setTimeout(() => {
      this.updateHighlightVisibility();
      console.log('✅ Highlight visibility updated after comment restoration');
    }, 100);
    
    console.log('✅ Comment restoration complete');
  }

  restoreCommentState() {
    try {
      // Restore comment panel visibility
      const wasPanelVisible = sessionStorage.getItem('commentPanelVisible') === 'true';
      const wasCommentModeActive = sessionStorage.getItem('commentModeActive') === 'true';
      
      if (wasPanelVisible || wasCommentModeActive) {
        console.log('Restoring comment state after navigation - panel:', wasPanelVisible, 'mode:', wasCommentModeActive);
        
        // First ensure the comment toggle exists
        if (!document.getElementById('comment-toggle')) {
          this.createCommentToggle();
        }
        
        // Restore comment mode if it was active
        if (wasCommentModeActive && !this.isCommentMode) {
          this.toggleCommentMode();
        }
        
        // Show the comment panel if it was visible
        if (wasPanelVisible) {
          this.showCommentPanel();
        }
        
        // Clean up the stored state
        sessionStorage.removeItem('commentPanelVisible');
        sessionStorage.removeItem('commentModeActive');
      }
    } catch (error) {
      console.warn('Could not restore comment state:', error);
    }
  }

  checkForCommentHash() {
    try {
      const hash = window.location.hash;
      
      // Check if hash matches comment pattern: #comment-N
      const commentHashMatch = hash.match(/^#comment-(\d+)$/);
      
      if (commentHashMatch) {
        const commentId = parseInt(commentHashMatch[1]);
        console.log('Comment hash detected:', commentId);
        
        // Find the comment
        const comment = this.comments.find(c => c.id === commentId);
        
        if (comment) {
          // Ensure comment toggle exists
          if (!document.getElementById('comment-toggle')) {
            this.createCommentToggle();
          }
          
          // Enable comment mode if not already active
          if (!this.isCommentMode) {
            console.log('Enabling comment mode due to hash');
            this.toggleCommentMode();
          }
          
          // Show comment panel
          this.showCommentPanel();
          
          // Navigate to the comment (scroll and highlight - hash is already set)
          setTimeout(() => {
            this.scrollToAndHighlightComment(comment);
          }, 200); // Give time for panel to open
          
        } else {
          console.warn('Comment with ID', commentId, 'not found');
        }
      }
    } catch (error) {
      console.warn('Error checking comment hash:', error);
    }
  }

  getCurrentPagePath() {
    // Get the current page path relative to the docs root
    const path = window.location.pathname;
    // Keep the leading slash for absolute paths from root
    return path || '/';
  }

  getPageTitle(page) {
    // Try to get a friendly page title
    if (page === '/' || page === 'index' || page === '') return 'Home';
    // Remove leading/trailing slashes and convert to readable format
    const cleanPath = page.replace(/^\/+|\/+$/g, '');
    return cleanPath.replace(/\//g, ' › ').replace(/\.html$/, '').replace(/-/g, ' ');
  }

  formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  async loadComments() {
    try {
      if (!this.storageKey) {
        console.warn('No storage key available - projectId missing');
        return [];
      }

      const stored = await storage.getItem(this.storageKey);
      const comments = stored ? JSON.parse(stored) : [];

      // MIGRATION: If no comments found with project-specific key, check for old shared key
      if (comments.length === 0) {
        const oldSharedComments = await storage.getItem('mkdocs-comments');
        if (oldSharedComments) {
          console.log('🔄 Migrating comments from shared storage to project-specific storage');
          try {
            const allComments = JSON.parse(oldSharedComments);
            // Filter to only comments for this project's URL path
            const urlPrefix = '/docs/' + window.customerPortalContext.customerSlug + '/' + window.customerPortalContext.projectSlug + '/';
            const projectComments = allComments.filter(comment =>
              comment.page && comment.page.startsWith(urlPrefix)
            );

            if (projectComments.length > 0) {
              console.log('✅ Migrated ' + projectComments.length + ' comments for this project');
              // Save to new project-specific key
              await storage.setItem(this.storageKey, JSON.stringify(projectComments));
              return projectComments;
            }
          } catch (error) {
            console.warn('Migration failed:', error);
          }
        }
      }

      // Migrate old comment path formats (without leading slash) to new format (with leading slash)
      let needsSave = false;
      comments.forEach(comment => {
        if (comment.page && !comment.page.startsWith('/') && comment.page !== 'index') {
          comment.page = '/' + comment.page;
          needsSave = true;
        }
      });

      // Save migrated comments back to storage if any were updated
      if (needsSave) {
        console.log('Migrated comment paths to new format');
        await storage.setItem(this.storageKey, JSON.stringify(comments));
      }

      // If no comments in IndexedDB, try loading from backend
      if (comments.length === 0 && typeof CustomerPortalLoadComments === 'function') {
        console.log('🔄 No local comments found, loading from backend database...');
        try {
          await CustomerPortalLoadComments();
          // Re-check storage after backend loads
          const reloaded = await storage.getItem(this.storageKey);
          if (reloaded) {
            const backendComments = JSON.parse(reloaded);
            console.log('✅ Loaded ' + backendComments.length + ' comments from backend');
            return backendComments;
          }
        } catch (error) {
          console.warn('Failed to load comments from backend:', error);
        }
      }

      // Debug: log loaded comments to see textSelections data
      if (comments.length > 0) {
        console.log('Loaded', comments.length, 'comments from IndexedDB storage');
        comments.forEach(comment => {
          if (comment.textSelections) {
            console.log(`Comment ${comment.id} has ${comment.textSelections.length} text selections:`, comment.textSelections);
          }
        });
      }

      return comments;
    } catch (error) {
      console.warn('Could not load comments from storage:', error);
      return [];
    }
  }

  async saveCommentsToStorage() {
    try {
      if (!this.storageKey) {
        console.warn('No storage key available - cannot save comments');
        return;
      }

      await storage.setItem(this.storageKey, JSON.stringify(this.comments));
      await storage.setItem('mkdocs-comment-counter', this.commentIdCounter.toString());

      console.log('Comments saved to storage: ---->', this.comments);

      // Sync comments with customer portal if the function exists
      if (typeof CustomerPortalSyncComments === 'function') {
        console.log('Syncing comments with customer portal');
        try {

          CustomerPortalSyncComments(JSON.stringify(this.comments));
        } catch (syncError) {
          console.log('Could not sync comments with customer portal:', syncError);
        }
      } else {
        console.log('CustomerPortalSyncComments function not found, skipping sync');
      }
    } catch (error) {
      console.log('Could not save comments to storage:', error);
    }
  }

  async getNextCommentId() {
    try {
      const stored = await storage.getItem('mkdocs-comment-counter');
      return stored ? parseInt(stored) : 1;
    } catch (error) {
      return 1;
    }
  }

  async loadHighlightSetting() {
    try {
      const stored = await storage.getItem('mkdocs-highlights-always-on');
      return stored === 'true';
    } catch (error) {
      return false;
    }
  }

  async saveHighlightSetting() {
    try {
      await storage.setItem('mkdocs-highlights-always-on', this.highlightsAlwaysOn.toString());
    } catch (error) {
      console.warn('Could not save highlight setting:', error);
    }
  }

  setupHighlightToggle(panel) {
    const highlightToggle = panel.querySelector('#always-show-highlights');
    if (highlightToggle) {
      console.log('Setting up highlight toggle, current state:', this.highlightsAlwaysOn);
      
      // Ensure checkbox reflects current state
      highlightToggle.checked = this.highlightsAlwaysOn;
      
      // Remove any existing listeners to prevent duplicates
      const newToggle = highlightToggle.cloneNode(true);
      highlightToggle.parentNode.replaceChild(newToggle, highlightToggle);
      
      newToggle.addEventListener('change', async (e) => {
        console.log('Toggle clicked, changing from', this.highlightsAlwaysOn, 'to', e.target.checked);
        this.highlightsAlwaysOn = e.target.checked;
        await this.saveHighlightSetting();
        this.updateHighlightVisibility();
        console.log('Highlight setting changed to:', this.highlightsAlwaysOn);
      });
      
      console.log('Highlight toggle setup complete');
    } else {
      console.warn('Could not find highlight toggle element');
    }
  }

  updateHighlightVisibility() {
    const body = document.body;
    
    // Ensure the checkbox state is synchronized
    const highlightToggle = document.querySelector('#always-show-highlights');
    if (highlightToggle) {
      highlightToggle.checked = this.highlightsAlwaysOn;
    }
    
    if (this.highlightsAlwaysOn) {
      body.classList.add('comments-highlights-always-on');
      
      // Clear any inline display styles to let CSS take over
      document.querySelectorAll('.comment-highlight-container').forEach(container => {
        container.style.display = '';
      });
      
      // Show old-style highlights too for backward compatibility
      document.querySelectorAll('.comment-highlight').forEach(highlight => {
        highlight.style.display = '';
      });
      
      console.log('Highlights always on - enabled');
    } else {
      body.classList.remove('comments-highlights-always-on');
      
      // For non-always-on mode, let CSS control visibility based on comment mode
      document.querySelectorAll('.comment-highlight-container').forEach(container => {
        container.style.display = '';
      });
      
      // Remove persistent highlights
      document.querySelectorAll('.comment-persistent-highlight').forEach(el => {
        el.classList.remove('comment-persistent-highlight');
      });
      document.querySelectorAll('.comment-highlight-persistent').forEach(el => {
        el.classList.remove('comment-highlight-persistent');
      });
      
      console.log('Highlights always on - disabled');
    }
  }

  async loadViewModeSetting() {
    try {
      const saved = await storage.getItem('mkdocs-comment-view-mode');
      return saved || 'condensed';
    } catch (error) {
      console.warn('Could not load view mode setting:', error);
      return 'condensed';
    }
  }

  async saveViewModeSetting() {
    try {
      await storage.setItem('mkdocs-comment-view-mode', this.commentViewMode);
    } catch (error) {
      console.warn('Could not save view mode setting:', error);
    }
  }

  setupViewToggle(panel) {
    const viewToggle = panel.querySelector('.comment-view-switch');
    if (viewToggle) {
      console.log('Setting up view toggle, current mode:', this.commentViewMode);
      
      // Set initial state based on saved preference
      const condensedRadio = panel.querySelector('#view-condensed');
      const fullRadio = panel.querySelector('#view-full');
      
      if (this.commentViewMode === 'full') {
        fullRadio.checked = true;
        condensedRadio.checked = false;
      } else {
        condensedRadio.checked = true;
        fullRadio.checked = false;
      }
      
      // Add event listeners to both radio buttons
      [condensedRadio, fullRadio].forEach(radio => {
        radio.addEventListener('change', async (e) => {
          if (e.target.checked) {
            const newMode = e.target.value;
            console.log('View mode changing from', this.commentViewMode, 'to', newMode);
            this.commentViewMode = newMode;
            await this.saveViewModeSetting();
            this.updateCommentViewMode();
            console.log('View mode changed to:', this.commentViewMode);
          }
        });
      });
      
      // Apply initial view mode
      this.updateCommentViewMode();
      
      console.log('View toggle setup complete');
    } else {
      console.warn('Could not find view toggle element');
    }
  }

  updateCommentViewMode() {
    const commentLists = document.querySelectorAll('.comment-list');
    commentLists.forEach(list => {
      if (this.commentViewMode === 'condensed') {
        list.classList.add('comment-list-condensed');
        list.classList.remove('comment-list-full');
      } else {
        list.classList.add('comment-list-full');
        list.classList.remove('comment-list-condensed');
      }
    });
    
    console.log('Comment view mode updated to:', this.commentViewMode);
  }

  renderMarkdown(text) {
    if (!text) return '';
    
    let html = text;

    // Use placeholder tokens to protect processed elements during HTML escaping
    const placeholders = [];
    let placeholderIndex = 0;

    // Function to create and store placeholder
    const createPlaceholder = (content) => {
      const placeholder = `__MARKDOWN_PLACEHOLDER_${placeholderIndex}__`;
      placeholders[placeholderIndex] = content;
      placeholderIndex++;
      return placeholder;
    };

    // 1. Code blocks (process first to avoid interfering with other formatting)
    html = html.replace(/```([^`]*?)```/g, (match, code) => {
      return createPlaceholder(`<pre><code>${code}</code></pre>`);
    });
    
    // 2. Inline code (process after code blocks)
    html = html.replace(/`([^`]+?)`/g, (match, code) => {
      return createPlaceholder(`<code>${code}</code>`);
    });
    
    // 3. Links - handle both [text](url) and simple URLs
    html = html.replace(/\[([^\]]+?)\]\(([^)]+?)\)/g, (match, linkText, url) => {
      return createPlaceholder(`<a href="${url}" target="_blank" rel="noopener noreferrer">${linkText}</a>`);
    });
    
    html = html.replace(/(https?:\/\/[^\s]+)/g, (match, url) => {
      return createPlaceholder(`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
    });
    
    // Now escape HTML to prevent XSS
    html = html
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');

    // 4. Headers (h1-h4) - keep them reasonably sized for comment context
    html = html.replace(/^#### (.+)$/gm, '<h4 style="font-size: 1.1em; margin: 0.5em 0 0.3em 0; font-weight: 600;">$1</h4>');
    html = html.replace(/^### (.+)$/gm, '<h3 style="font-size: 1.2em; margin: 0.6em 0 0.4em 0; font-weight: 600;">$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2 style="font-size: 1.3em; margin: 0.7em 0 0.5em 0; font-weight: 600;">$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1 style="font-size: 1.4em; margin: 0.8em 0 0.6em 0; font-weight: 600;">$1</h1>');
    
    // 5. Bold text
    html = html.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__([^_]+?)__/g, '<strong>$1</strong>');

    // Restore all placeholders with their processed content
    placeholders.forEach((content, index) => {
      const placeholder = `__MARKDOWN_PLACEHOLDER_${index}__`;
      html = html.replace(placeholder, content);
    });
    
    // 6. Lists - ordered and unordered
    // Split by double line breaks to process paragraphs separately
    const paragraphs = html.split(/\n\s*\n/);
    
    html = paragraphs.map(paragraph => {
      // Check if this paragraph contains list items
      const lines = paragraph.split('\n');
      
      // Detect unordered lists
      if (lines.some(line => /^\s*[-*+]\s/.test(line))) {
        const listItems = lines
          .filter(line => /^\s*[-*+]\s/.test(line))
          .map(line => line.replace(/^\s*[-*+]\s/, '').trim())
          .map(item => `<li>${item}</li>`)
          .join('');
        return `<ul style="margin: 0.5em 0; padding-left: 1.5em;">${listItems}</ul>`;
      }
      
      // Detect ordered lists
      if (lines.some(line => /^\s*\d+\.\s/.test(line))) {
        const listItems = lines
          .filter(line => /^\s*\d+\.\s/.test(line))
          .map(line => line.replace(/^\s*\d+\.\s/, '').trim())
          .map(item => `<li>${item}</li>`)
          .join('');
        return `<ol style="margin: 0.5em 0; padding-left: 1.5em;">${listItems}</ol>`;
      }
      
      // Regular paragraph - preserve line breaks within paragraphs
      const processedParagraph = paragraph.replace(/\n/g, '<br>');
      return processedParagraph ? `<p style="margin: 0.5em 0;">${processedParagraph}</p>` : '';
    }).join('');
    
    // Clean up any remaining double line breaks and trim
    html = html.replace(/\n\s*\n/g, '').trim();
    
    return html;
  }
}

// Initialize comment engine when DOM is ready
let commentEngine;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    commentEngine = new CommentEngine();
  });
} else {
  commentEngine = new CommentEngine();
}

// Export for debugging
window.CommentEngine = CommentEngine;
window.commentEngine = commentEngine;

// Add debugging helpers
window.clearComments = async function() {
  console.log('🗑️ Clearing all comments and comment counter...');
  if (window.commentEngine?.storageKey) {
    await storage.removeItem(window.commentEngine.storageKey);
    console.log('✅ Cleared project-specific comments: ' + window.commentEngine.storageKey);
  } else {
    console.warn('⚠️ No project-specific storage key found');
  }
  await storage.removeItem('mkdocs-comment-counter');
  console.log('✅ Comments cleared. Refresh the page to see changes.');
};

window.testMarkdownRendering = function() {
  console.log('🧪 Testing markdown rendering...');
  
  if (!window.commentEngine) {
    console.error('Comment engine not available');
    return;
  }
  
  const testCases = [
    "**Bold text** and __also bold__",
    "`inline code` and ```\ncode block\n```",
    "# Header 1\n## Header 2\n### Header 3\n#### Header 4",
    "[test link](https://www.scorchsoft.com)",
    "https://www.example.com",
    "- Item 1\n- Item 2\n- Item 3",
    "1. First item\n2. Second item\n3. Third item",
    "Mixed content:\n\n**Bold** with `code` and [link](http://test.com)\n\n- List item\n- Another item"
  ];
  
  testCases.forEach((test, i) => {
    console.log(`Test ${i + 1}: ${test}`);
    const rendered = window.commentEngine.renderMarkdown(test);
    console.log(`Rendered: ${rendered}`);
    console.log('---');
  });
  
  return testCases.map(test => window.commentEngine.renderMarkdown(test));
};

window.showCommentsData = async function() {
  const storageKey = window.commentEngine?.storageKey || 'mkdocs-comments';
  console.log('📊 Reading from storage key: ' + storageKey);
  const commentsData = await storage.getItem(storageKey);
  const comments = commentsData ? JSON.parse(commentsData) : [];
  console.log('📊 Current comments data:', comments);
  comments.forEach(comment => {
    if (comment.textSelections) {
      console.log('Comment ' + comment.id + ' text selections:', comment.textSelections);
    }
  });
  return comments;
};

window.debugLineElements = function() {
  console.log('🔍 Debugging data-md-line elements...');
  
  // Show all line elements in the document
  const allLines = document.querySelectorAll('[data-md-line]');
  console.log(`📄 Total data-md-line elements in document: ${allLines.length}`);
  
  // Show line elements in content area
  const contentArea = document.querySelector('.md-typeset');
  if (contentArea) {
    const contentLines = contentArea.querySelectorAll('[data-md-line]');
    console.log(`📝 data-md-line elements in content area: ${contentLines.length}`);
    
    contentLines.forEach((el, i) => {
      const lineNum = el.getAttribute('data-md-line');
      console.log(`   ${i + 1}. Line ${lineNum}: ${el.tagName} - "${el.textContent.substring(0, 50)}..."`);
    });
  } else {
    console.warn('❌ Could not find content area (.md-typeset)');
  }
  
  // Show line elements outside content area (like navigation)
  const outsideContentLines = [];
  allLines.forEach(el => {
    if (!contentArea || !contentArea.contains(el)) {
      outsideContentLines.push(el);
    }
  });
  
  if (outsideContentLines.length > 0) {
    console.log(`🧭 data-md-line elements OUTSIDE content area: ${outsideContentLines.length}`);
    outsideContentLines.forEach((el, i) => {
      const lineNum = el.getAttribute('data-md-line');
      console.log(`   ${i + 1}. Line ${lineNum}: ${el.tagName} in ${el.closest('nav, header, .md-tabs')?.tagName || 'unknown'} - "${el.textContent.substring(0, 50)}..."`);
    });
  } else {
    console.log('✅ All data-md-line elements are properly within content area');
  }
};

window.debugTextSelection = function() {
  console.log('🔍 Debugging current text selection...');
  
  const selection = window.getSelection();
  console.log('Selection object:', selection);
  console.log('Selected text:', selection.toString());
  console.log('Range count:', selection.rangeCount);
  
  if (selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    console.log('Range details:', {
      collapsed: range.collapsed,
      startContainer: range.startContainer,
      startOffset: range.startOffset,
      endContainer: range.endContainer,
      endOffset: range.endOffset,
      commonAncestorContainer: range.commonAncestorContainer
    });
    
    const rect = range.getBoundingClientRect();
    console.log('Range rect:', rect);
    
    // Test text node extraction
    if (window.commentEngine) {
      const testSelections = window.commentEngine.extractTextSelectionsFromRange(range);
      console.log('Extracted text selections:', testSelections);
    }
  }
  
  return selection;
};

window.testRangeHighlighting = function() {
  console.log('🧪 Testing range-based highlighting...');
  
  const selection = window.getSelection();
  if (selection.rangeCount === 0) {
    console.warn('No text selected. Please select some text first.');
    return false;
  }
  
  const range = selection.getRangeAt(0);
  const selectedText = selection.toString();
  
  console.log('Testing range for text:', selectedText.substring(0, 50));
  
  if (window.commentEngine) {
    // Test serialization and deserialization
    const serialized = window.commentEngine.serializeRange(range);
    console.log('Serialized range:', serialized);
    
    const restored = window.commentEngine.deserializeRange(serialized);
    console.log('Restored range:', restored);
    
    if (restored) {
      console.log('Restored text:', restored.toString());
      console.log('Text matches:', restored.toString() === selectedText);
      
      // Test overlay creation
      window.commentEngine.createOverlayHighlight(restored, 999);
      console.log('Created test overlay highlight');
      
      return true;
    }
  }
  
  return false;
};

window.analyzeSelection = function() {
  console.log('🔍 Analyzing current text selection...');
  
  const selection = window.getSelection();
  if (selection.rangeCount === 0) {
    console.warn('No text currently selected');
    return null;
  }
  
  const range = selection.getRangeAt(0);
  const selectedText = selection.toString();
  
  console.log('Selection analysis:', {
    text: selectedText,
    length: selectedText.length,
    startContainer: range.startContainer,
    endContainer: range.endContainer,
    startOffset: range.startOffset,
    endOffset: range.endOffset
  });
  
  // Find all elements that contain this text
  const contentArea = document.querySelector('.md-typeset');
  const elementsWithText = [];
  
  if (contentArea) {
    const walker = document.createTreeWalker(
      contentArea,
      NodeFilter.SHOW_ELEMENT,
      null,
      false
    );
    
    let element;
    while (element = walker.nextNode()) {
      if (element.textContent.includes(selectedText)) {
        elementsWithText.push({
          element: element,
          tagName: element.tagName,
          lineNumber: element.closest('[data-md-line]')?.getAttribute('data-md-line'),
          textContent: element.textContent.substring(0, 100) + '...'
        });
      }
    }
  }
  
  console.log('Elements containing this text:', elementsWithText);
  
  // Show which element the selection actually came from
  const startElement = range.startContainer.nodeType === Node.TEXT_NODE ? 
    range.startContainer.parentElement : range.startContainer;
  const startLineNumber = startElement.closest('[data-md-line]')?.getAttribute('data-md-line');
  
  console.log('Selection origin:', {
    element: startElement,
    tagName: startElement.tagName,
    lineNumber: startLineNumber,
    textContent: startElement.textContent.substring(0, 100) + '...'
  });
  
  // Test extraction
  if (window.commentEngine) {
    const extractedSelections = window.commentEngine.extractTextSelectionsFromRange(range);
    console.log('Extracted selections:', extractedSelections);
  }
  
  return {
    selection: selection,
    text: selectedText,
    elementsWithText: elementsWithText,
    originElement: startElement
  };
};

window.debugHighlightToggle = function() {
  console.log('🔧 Debug: Highlight toggle status');
  
  if (!window.commentEngine) {
    console.error('Comment engine not available');
    return;
  }
  
  const engine = window.commentEngine;
  const body = document.body;
  const toggle = document.querySelector('#always-show-highlights');
  const containers = document.querySelectorAll('.comment-highlight-container');
  
  console.log('Current state:', {
    highlightsAlwaysOn: engine.highlightsAlwaysOn,
    isCommentMode: engine.isCommentMode,
    toggleElement: !!toggle,
    toggleChecked: toggle ? toggle.checked : 'N/A',
    bodyHasAlwaysOnClass: body.classList.contains('comments-highlights-always-on'),
    bodyHasCommentModeClass: body.classList.contains('comment-mode'),
    totalContainers: containers.length
  });
  
  containers.forEach((container, i) => {
    const computedStyle = window.getComputedStyle(container);
    console.log(`Container ${i + 1}:`, {
      inlineDisplay: container.style.display || 'none set',
      computedDisplay: computedStyle.display,
      commentId: container.getAttribute('data-comment-id')
    });
  });
  
  // Test toggle
  if (toggle) {
    console.log('Testing toggle click...');
    toggle.click();
  }
  
  return {
    engine: engine,
    toggle: toggle,
    containers: containers
  };
};

window.forceToggleHighlights = async function(state) {
  console.log('🔧 Forcing highlight toggle to:', state);
  
  if (!window.commentEngine) {
    console.error('Comment engine not available');
    return;
  }
  
  const engine = window.commentEngine;
  engine.highlightsAlwaysOn = state;
  await engine.saveHighlightSetting();
  engine.updateHighlightVisibility();
  
  const toggle = document.querySelector('#always-show-highlights');
  if (toggle) {
    toggle.checked = state;
  }
  
  console.log('Forced highlights always on to:', state);
  
  // Show current state
  debugHighlightToggle();
};