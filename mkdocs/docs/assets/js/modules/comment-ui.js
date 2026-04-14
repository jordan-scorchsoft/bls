/**
 * Comment UI Module
 * Handles all UI components and interactions for the comment system
 * 
 * Part of the MkDocs Comment System
 * Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 */

class CommentUI {
  constructor(engine) {
    this.engine = engine;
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

    commentToggle.addEventListener('click', () => this.engine.toggleCommentMode());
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
            <input type="checkbox" id="always-show-highlights" ${this.engine.highlightsAlwaysOn ? 'checked' : ''}>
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

    // Setup meatball menu and other UI components
    this.engine.setupMeatballMenu(panel);
    this.engine.setupHighlightToggle(panel);
    this.setupViewToggle(panel);

    return panel;
  }

  showCommentPanel() {
    const panel = document.getElementById('comment-panel');
    if (panel) {
      panel.classList.add('open');
      this.updateCommentPanel();
    }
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
    
    if (!currentList || !allList) return;
    
    // Current page comments
    const currentComments = this.engine.comments.filter(c => c.page === this.engine.currentPage);
    currentList.innerHTML = this.renderCommentList(currentComments);
    
    // Update tab counters
    const currentTab = document.querySelector('[data-tab="current"]');
    const allTab = document.querySelector('[data-tab="all"]');
    
    if (currentTab) {
      currentTab.textContent = `This Page (${currentComments.length})`;
    }
    if (allTab) {
      allTab.textContent = `All Pages (${this.engine.comments.length})`;
    }
    
    // All comments grouped by page
    const allComments = this.engine.comments.reduce((groups, comment) => {
      if (!groups[comment.page]) groups[comment.page] = [];
      groups[comment.page].push(comment);
      return groups;
    }, {});
    
    allList.innerHTML = Object.keys(allComments).map(page => `
      <div class="comment-group">
        <div class="comment-group-header">${this.engine.getPageTitle(page)} (${allComments[page].length})</div>
        ${this.renderCommentList(allComments[page])}
      </div>
    `).join('');

    this.attachCommentItemHandlers();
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
            <span class="comment-date">${this.engine.formatDate(comment.timestamp)}</span>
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
        <div class="comment-text">${this.engine.renderMarkdown(comment.text)}</div>
      </div>
    `).join('');
  }

  attachCommentItemHandlers() {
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
        const comment = this.engine.comments.find(c => c.id === commentId);
        if (comment) {
          this.engine.goToComment(comment);
        }
      });

      // Right-click to delete
      clonedItem.addEventListener('contextmenu', async (e) => {
        e.preventDefault();
        const commentId = parseInt(clonedItem.dataset.commentId);
        if (confirm('Delete this comment?')) {
          await this.engine.deleteComment(commentId);
        }
      });
    });

    // Add info button handlers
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
        const comment = this.engine.comments.find(c => c.id === commentId);
        if (comment) {
          this.engine.showCommentInfo(comment, btn);
        }
      });
    });

    // Add meatball menu handlers
    document.querySelectorAll('.comment-meatball-menu').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const commentId = parseInt(btn.dataset.commentId);
        const comment = this.engine.comments.find(c => c.id === commentId);
        if (comment) {
          this.engine.showMeatballMenu(btn, comment);
        }
      });
    });
  }

  setupViewToggle(panel) {
    const viewRadios = panel.querySelectorAll('input[name="comment-view"]');
    
    // Set initial state
    const savedMode = this.engine.commentViewMode || 'condensed';
    viewRadios.forEach(radio => {
      if (radio.value === savedMode) {
        radio.checked = true;
      }
    });
    
    // Update UI
    this.updateCommentViewMode();
    
    // Add change listeners
    viewRadios.forEach(radio => {
      radio.addEventListener('change', async (e) => {
        if (e.target.checked) {
          this.engine.commentViewMode = e.target.value;
          await this.engine.saveViewModeSetting();
          this.updateCommentViewMode();
        }
      });
    });
  }

  updateCommentViewMode() {
    const panel = document.getElementById('comment-panel');
    if (!panel) return;
    
    // Remove all view mode classes
    panel.classList.remove('view-condensed', 'view-full');
    
    // Add current view mode class
    panel.classList.add(`view-${this.engine.commentViewMode}`);
    
    // Update radio buttons if they exist
    const viewRadios = panel.querySelectorAll('input[name="comment-view"]');
    viewRadios.forEach(radio => {
      radio.checked = radio.value === this.engine.commentViewMode;
    });
  }

  showCommentForm(x, y, commentData) {
    this.hideCommentForm(); // Hide any existing form
    
    const form = document.createElement('div');
    form.id = 'comment-form';
    form.className = 'comment-form';
    form.innerHTML = `
      <div class="comment-form-header">
        Add Comment
        <button class="comment-form-close">&times;</button>
      </div>
      <div class="comment-form-body">
        ${commentData.selectedText ? `<div class="comment-selected-text">"${commentData.selectedText}"</div>` : ''}
        <textarea class="comment-input" placeholder="Write your comment..." autofocus></textarea>
        <div class="comment-form-help">
          <small><a href="https://www.markdownguide.org/cheat-sheet/" target="_blank">Basic Markdown supported</a>: <strong>**bold**</strong>, <em>[links](url)</em>, <code>\`code\`</code>, # headers, lists</small>
        </div>
        <button class="comment-submit">Add Comment</button>
      </div>
    `;

    document.body.appendChild(form);

    // Position the form
    form.style.left = `${x}px`;
    form.style.top = `${y}px`;

    // Adjust position if form goes off-screen
    const rect = form.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
      form.style.left = `${window.innerWidth - rect.width - 20}px`;
    }
    if (rect.bottom > window.innerHeight) {
      form.style.top = `${window.innerHeight - rect.height - 20}px`;
    }

    // Event listeners
    form.querySelector('.comment-form-close').addEventListener('click', () => {
      this.hideCommentForm();
    });

    form.querySelector('.comment-submit').addEventListener('click', () => {
      const text = form.querySelector('.comment-input').value.trim();
      if (text) {
        this.engine.addComment(text, commentData);
        this.hideCommentForm();
      }
    });

    // Focus on textarea
    form.querySelector('.comment-input').focus();
  }

  hideCommentForm() {
    const form = document.getElementById('comment-form');
    if (form) {
      form.remove();
    }
  }

  showCommentDetails(comment, editMode = false) {
    // Remove any existing comment detail popup
    const existingPopup = document.querySelector('.comment-detail-popup');
    if (existingPopup) {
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
            Line ${comment.lineNumber} • ${this.engine.formatDate(comment.timestamp)}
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
            Line ${comment.lineNumber} • ${this.engine.formatDate(comment.timestamp)}
          </div>
          <button class="comment-detail-close">&times;</button>
        </div>
        ${comment.selectedText ? `<div class="comment-selected-text">"${comment.selectedText}"</div>` : ''}
        <div class="comment-detail-text">${this.engine.renderMarkdown(comment.text)}</div>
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

    // Add event handlers
    this.attachDetailPopupHandlers(popup, comment, editMode);
  }

  attachDetailPopupHandlers(popup, comment, editMode) {
    popup.querySelector('.comment-detail-close').addEventListener('click', () => {
      if (popup._escHandler) {
        document.removeEventListener('keydown', popup._escHandler);
      }
      popup.remove();
    });

    if (editMode) {
      // Edit mode handlers
      popup.querySelector('.comment-btn-cancel').addEventListener('click', () => {
        this.showCommentDetails(comment, false);
      });

      popup.querySelector('.comment-btn-save-edit').addEventListener('click', async () => {
        const newText = popup.querySelector('.comment-edit-textarea').value.trim();
        if (newText) {
          await this.engine.updateComment(comment.id, newText);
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
      // View mode handlers
      popup.querySelector('.comment-btn-edit').addEventListener('click', () => {
        this.showCommentDetails(comment, true);
      });

      popup.querySelector('.comment-btn-delete').addEventListener('click', () => {
        if (confirm('Are you sure you want to delete this comment?')) {
          this.engine.deleteComment(comment.id);
          if (popup._escHandler) {
            document.removeEventListener('keydown', popup._escHandler);
          }
          popup.remove();
        }
      });

      popup.querySelector('.comment-btn-goto').addEventListener('click', () => {
        this.engine.goToComment(comment);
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
          this.showCommentDetails(comment, false);
        } else {
          popup.remove();
          document.removeEventListener('keydown', escHandler);
        }
      }
    };
    popup._escHandler = escHandler;
    document.addEventListener('keydown', escHandler);
  }
}

export default CommentUI;