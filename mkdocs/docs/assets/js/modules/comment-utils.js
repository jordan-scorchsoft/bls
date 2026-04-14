/**
 * Comment Utilities Module
 * Utility functions for comment system
 * 
 * Part of the MkDocs Comment System
 * Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 */

class CommentUtils {
  getCurrentPagePath() {
    const path = window.location.pathname.replace(/\/$/, ''); // Remove trailing slash
    return path === '' || path === '/index.html' ? 'index' : path;
  }

  getPageTitle(page) {
    // Simple heuristic based on page path
    if (page === 'index') return 'Home';
    const parts = page.split('/');
    const lastPart = parts[parts.length - 1].replace('.html', '').replace(/-/g, ' ');
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
  }

  formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getLineNumber(element) {
    if (!element) return null;
    
    // First check for data-md-line attribute (from sourcepos plugin)
    let lineNum = element.getAttribute('data-md-line');
    if (lineNum) {
      console.log('Found line number from data-md-line:', lineNum);
      return parseInt(lineNum);
    }
    
    // Check all parent elements for data-md-line
    let parent = element.parentElement;
    while (parent && parent !== document.body) {
      lineNum = parent.getAttribute('data-md-line');
      if (lineNum) {
        console.log('Found line number from parent data-md-line:', lineNum);
        return parseInt(lineNum);
      }
      parent = parent.parentElement;
    }
    
    // Fallback: estimate based on position
    const allElements = document.querySelectorAll('[data-md-line]');
    if (allElements.length === 0) {
      console.log('No elements with data-md-line found, using position estimate');
      // Simple position-based estimate
      const rect = element.getBoundingClientRect();
      const bodyHeight = document.body.scrollHeight;
      const relativePosition = (rect.top + window.scrollY) / bodyHeight;
      return Math.max(1, Math.round(relativePosition * 100));
    }
    
    // Find the closest element with a line number
    let closestElement = null;
    let closestDistance = Infinity;
    
    const targetRect = element.getBoundingClientRect();
    const targetY = targetRect.top + window.scrollY;
    
    allElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const elY = rect.top + window.scrollY;
      const distance = Math.abs(elY - targetY);
      
      if (distance < closestDistance) {
        closestDistance = distance;
        closestElement = el;
      }
    });
    
    if (closestElement) {
      const lineNum = parseInt(closestElement.getAttribute('data-md-line'));
      console.log('Using nearest element line number:', lineNum);
      return lineNum;
    }
    
    return 1; // Default fallback
  }

  getElementSelector(element) {
    if (!element) return '';
    
    const path = [];
    let current = element;
    
    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();
      
      // Add ID if present
      if (current.id) {
        selector += `#${current.id}`;
        path.unshift(selector);
        break; // ID is unique, we can stop here
      }
      
      // Add classes if present
      if (current.classList.length > 0) {
        selector += '.' + Array.from(current.classList).join('.');
      }
      
      // Add index among siblings of the same type
      const siblings = current.parentElement ? 
        Array.from(current.parentElement.children).filter(child => 
          child.tagName === current.tagName
        ) : [];
      
      if (siblings.length > 1) {
        const index = siblings.indexOf(current) + 1;
        selector += `:nth-of-type(${index})`;
      }
      
      path.unshift(selector);
      current = current.parentElement;
    }
    
    // Include body for context
    if (path.length > 0 && !path[0].startsWith('body')) {
      path.unshift('body');
    }
    
    return path.join(' > ');
  }

  serializeRange(range) {
    if (!range) return null;
    
    return {
      startContainer: this.getNodePath(range.startContainer),
      startOffset: range.startOffset,
      endContainer: this.getNodePath(range.endContainer),
      endOffset: range.endOffset,
      collapsed: range.collapsed,
      commonAncestor: this.getNodePath(range.commonAncestorContainer)
    };
  }

  getNodePath(node) {
    const path = [];
    let current = node;
    
    while (current && current !== document.body && current !== document) {
      if (current.nodeType === Node.ELEMENT_NODE) {
        // For elements, use tag name and index
        const parent = current.parentNode;
        if (parent) {
          const siblings = Array.from(parent.childNodes);
          const index = siblings.indexOf(current);
          path.unshift({
            type: 'element',
            tagName: current.tagName,
            index: index
          });
        }
      } else if (current.nodeType === Node.TEXT_NODE) {
        // For text nodes, record the index among all child nodes
        const parent = current.parentNode;
        if (parent) {
          const siblings = Array.from(parent.childNodes);
          const index = siblings.indexOf(current);
          path.unshift({
            type: 'text',
            index: index
          });
        }
      }
      current = current.parentNode;
    }
    
    return path;
  }

  deserializeRange(rangeData) {
    if (!rangeData) return null;
    
    try {
      const range = document.createRange();
      
      const startNode = this.findNodeByPath(rangeData.startContainer);
      const endNode = this.findNodeByPath(rangeData.endContainer);
      
      if (!startNode || !endNode) {
        console.warn('Could not find nodes for range restoration');
        return null;
      }
      
      // Validate offsets
      const maxStartOffset = startNode.nodeType === Node.TEXT_NODE ? 
        startNode.textContent.length : startNode.childNodes.length;
      const maxEndOffset = endNode.nodeType === Node.TEXT_NODE ? 
        endNode.textContent.length : endNode.childNodes.length;
      
      const startOffset = Math.min(rangeData.startOffset, maxStartOffset);
      const endOffset = Math.min(rangeData.endOffset, maxEndOffset);
      
      range.setStart(startNode, startOffset);
      range.setEnd(endNode, endOffset);
      
      return range;
    } catch (error) {
      console.warn('Error deserializing range:', error);
      return null;
    }
  }

  findNodeByPath(path) {
    if (!path || path.length === 0) return document.body;
    
    let current = document.body;
    
    for (const step of path) {
      if (!current) break;
      
      if (step.type === 'element' || step.type === 'text') {
        const children = Array.from(current.childNodes);
        if (step.index < children.length) {
          current = children[step.index];
        } else {
          console.warn('Path index out of bounds:', step.index, 'max:', children.length - 1);
          // Try to recover by using the last child
          if (children.length > 0) {
            current = children[children.length - 1];
          } else {
            return null;
          }
        }
      }
    }
    
    return current;
  }

  calculateTextSimilarity(text1, text2) {
    if (!text1 || !text2) return 0;
    
    const longer = text1.length > text2.length ? text1 : text2;
    const shorter = text1.length > text2.length ? text2 : text1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / parseFloat(longer.length);
  }

  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  renderMarkdown(text) {
    // Basic markdown rendering
    let html = text
      // Headers
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // Bold
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      // Line breaks
      .replace(/\n/g, '<br>');
    
    return html;
  }

  isCommentRelatedNode(node) {
    if (!node) return false;
    
    // Check if it's a comment-related element
    if (node.nodeType === Node.ELEMENT_NODE) {
      return this.isCommentRelatedElement(node);
    }
    
    // Check if the parent is a comment-related element
    if (node.parentElement) {
      return this.isCommentRelatedElement(node.parentElement);
    }
    
    return false;
  }

  isCommentRelatedElement(element) {
    if (!element) return false;
    
    // Check for comment-specific classes
    const commentClasses = [
      'comment-marker',
      'comment-highlight',
      'comment-highlight-container',
      'comment-panel',
      'comment-form',
      'comment-detail-popup',
      'comment-info-popup',
      'comment-list-item',
      'comment-meatball-dropdown'
    ];
    
    // Check if element has any comment-related class
    for (const cls of commentClasses) {
      if (element.classList && element.classList.contains(cls)) {
        return true;
      }
    }
    
    // Check for comment-related IDs
    const commentIds = [
      'comment-panel',
      'comment-toggle',
      'comment-form'
    ];
    
    if (element.id && commentIds.includes(element.id)) {
      return true;
    }
    
    // Check if any parent has comment-related classes
    let parent = element.parentElement;
    while (parent && parent !== document.body) {
      for (const cls of commentClasses) {
        if (parent.classList && parent.classList.contains(cls)) {
          return true;
        }
      }
      parent = parent.parentElement;
    }
    
    return false;
  }

  getContextWords(textNode, startPos, wordCount) {
    const text = textNode.textContent;
    const words = text.split(/\s+/);
    
    // Find which word the position falls into
    let currentPos = 0;
    let targetWordIndex = 0;
    
    for (let i = 0; i < words.length; i++) {
      const wordStart = text.indexOf(words[i], currentPos);
      const wordEnd = wordStart + words[i].length;
      
      if (startPos >= wordStart && startPos <= wordEnd) {
        targetWordIndex = i;
        break;
      }
      currentPos = wordEnd;
    }
    
    // Get surrounding words
    const startIndex = Math.max(0, targetWordIndex - wordCount);
    const endIndex = Math.min(words.length, targetWordIndex + wordCount + 1);
    
    return words.slice(startIndex, endIndex).join(' ');
  }

  findElementAtPoint(x, y) {
    // Get all elements at the point
    const elements = document.elementsFromPoint(x, y);
    // Filter out comment UI elements
    return elements.find(el => !this.isCommentRelatedElement(el)) || document.body;
  }
}

export default CommentUtils;