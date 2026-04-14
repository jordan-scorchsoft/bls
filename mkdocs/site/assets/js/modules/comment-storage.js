/**
 * Comment Storage Module
 * Handles persistence and retrieval of comments and settings
 * 
 * Part of the MkDocs Comment System
 * Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 */

import IndexedDBStorage from './indexeddb-storage.js';

class CommentStorage {
  constructor() {
    this.storage = new IndexedDBStorage();

    // IMPORTANT: Always require project-specific key to prevent data leakage between projects
    if (!window.customerPortalContext?.projectId) {
      throw new Error('Project ID is required for comment storage - cannot initialize without it');
    }
    this.storageKey = 'mkdocs-comments-p' + window.customerPortalContext.projectId;
  }

  async loadComments() {
    try {
      const stored = await this.storage.getItem(this.storageKey);
      let comments = [];

      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            comments = parsed;
          } else {
            console.warn('⚠️ Stored data is not an array, using empty array');
          }
        } catch (parseError) {
          console.warn('Failed to parse stored comments:', parseError);
        }
      }

      // Debug: log loaded comments to see textSelections data
      if (comments.length > 0) {
        console.log('Loaded', comments.length, 'comments from IndexedDB storage');
        comments.forEach(comment => {
          if (comment.textSelections) {
            console.log('Comment ' + comment.id + ' has ' + comment.textSelections.length + ' text selections:', comment.textSelections);
          }
        });
      }

      return comments;
    } catch (error) {
      console.warn('Could not load comments from storage:', error);
      return [];
    }
  }

  async saveComments(comments, commentIdCounter) {
    try {
      await this.storage.setItem(this.storageKey, JSON.stringify(comments));
      await this.storage.setItem('mkdocs-comment-counter', commentIdCounter.toString());
    } catch (error) {
      console.warn('Could not save comments to storage:', error);
    }
  }

  async getNextCommentId() {
    try {
      const stored = await this.storage.getItem('mkdocs-comment-counter');
      return stored ? parseInt(stored) : 1;
    } catch (error) {
      return 1;
    }
  }

  async loadHighlightSetting() {
    try {
      const stored = await this.storage.getItem('mkdocs-highlights-always-on');
      return stored === 'true';
    } catch (error) {
      return false;
    }
  }

  async saveHighlightSetting(value) {
    try {
      await this.storage.setItem('mkdocs-highlights-always-on', value.toString());
    } catch (error) {
      console.warn('Could not save highlight setting:', error);
    }
  }

  async loadViewModeSetting() {
    try {
      const saved = await this.storage.getItem('mkdocs-comment-view-mode');
      return saved || 'condensed';
    } catch (error) {
      console.warn('Could not load view mode setting:', error);
      return 'condensed';
    }
  }

  async saveViewModeSetting(mode) {
    try {
      await this.storage.setItem('mkdocs-comment-view-mode', mode);
    } catch (error) {
      console.warn('Could not save view mode setting:', error);
    }
  }

  async migrateFromLocalStorage() {
    await this.storage.migrateFromLocalStorage();
  }
}

export default CommentStorage;