/**
 * Comment Highlight Module
 * Handles text highlighting and marker placement for comments
 * 
 * Part of the MkDocs Comment System
 * Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 */

class CommentHighlight {
  constructor(engine) {
    this.engine = engine;
  }

  addCommentMarker(comment) {
    console.log('Adding marker for comment:', comment.id, 'type:', comment.type);
    
    if (comment.type === 'range' && comment.rangeData) {
      this.addRangeHighlight(comment);
    } else if (comment.type === 'position') {
      const element = this.findCommentTargetElement(comment);
      if (element) {
        this.addPositionMarker(comment, element);
      } else {
        console.warn('Could not find element for comment:', comment.id);
      }
    } else if (comment.type === 'text' && comment.selectedText) {
      // For text selection comments, try to find and highlight the text
      const element = this.findLineElementForComment(comment);
      if (element) {
        this.highlightText(element, comment.selectedText, comment.id);
      } else {
        console.warn('Could not find line element for text comment:', comment.id);
      }
    } else if (comment.textSelections && comment.textSelections.length > 0) {
      // Handle multi-element text selections
      this.highlightMultipleTextSelections(comment.textSelections, comment.id);
    } else {
      console.warn('Unknown comment type or missing data:', comment);
    }
  }

  addRangeHighlight(comment) {
    try {
      const range = this.engine.deserializeRange(comment.rangeData);
      if (!range) {
        console.warn('Could not deserialize range for comment:', comment.id);
        return;
      }
      
      // Create highlight container
      const container = document.createElement('div');
      container.className = 'comment-highlight-container';
      container.dataset.commentId = comment.id;
      
      // Calculate position
      const rect = range.getBoundingClientRect();
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
      
      container.style.position = 'absolute';
      container.style.left = `${rect.left + scrollLeft}px`;
      container.style.top = `${rect.top + scrollTop}px`;
      container.style.width = `${rect.width}px`;
      container.style.height = `${rect.height}px`;
      container.style.pointerEvents = 'none';
      container.style.zIndex = '1';
      
      // Add highlight effect
      const highlight = document.createElement('div');
      highlight.className = 'comment-highlight';
      highlight.style.width = '100%';
      highlight.style.height = '100%';
      highlight.style.backgroundColor = 'rgba(255, 193, 7, 0.3)';
      highlight.style.borderRadius = '2px';
      container.appendChild(highlight);
      
      // Add marker
      const marker = document.createElement('div');
      marker.className = 'comment-marker comment-marker-inline';
      marker.dataset.commentId = comment.id;
      marker.textContent = comment.id;
      marker.style.position = 'absolute';
      marker.style.right = '-25px';
      marker.style.top = '0';
      marker.style.cursor = 'pointer';
      marker.style.pointerEvents = 'auto';
      
      marker.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.engine.showCommentDetails(comment);
      });
      
      container.appendChild(marker);
      document.body.appendChild(container);
      
      // Store reference for cleanup
      if (!comment.highlightElements) {
        comment.highlightElements = [];
      }
      comment.highlightElements.push(container);
      
    } catch (error) {
      console.warn('Error adding range highlight:', error);
    }
  }

  addPositionMarker(comment, element) {
    // Remove any existing marker for this comment
    document.querySelectorAll(`.comment-marker[data-comment-id="${comment.id}"]`).forEach(m => m.remove());
    
    const marker = document.createElement('div');
    marker.className = 'comment-marker';
    marker.dataset.commentId = comment.id;
    marker.textContent = comment.id;
    
    // Position the marker
    const rect = element.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    marker.style.position = 'absolute';
    marker.style.left = `${rect.right + 10}px`;
    marker.style.top = `${rect.top + scrollTop}px`;
    
    marker.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.engine.showCommentDetails(comment);
    });
    
    document.body.appendChild(marker);
  }

  highlightText(element, selectedText, commentId) {
    if (!element || !selectedText) return;
    
    // Try different highlighting strategies
    const strategies = [
      () => this.highlightTextInElement(element, selectedText, commentId),
      () => this.highlightTextInContainer(element.parentElement, selectedText, commentId),
      () => this.highlightTextRobust(element, selectedText, commentId),
      () => this.highlightTextFallback(element, selectedText, commentId)
    ];
    
    for (const strategy of strategies) {
      try {
        const result = strategy();
        if (result) {
          console.log('Successfully highlighted text using strategy');
          return true;
        }
      } catch (error) {
        console.warn('Highlight strategy failed:', error);
      }
    }
    
    console.warn('All highlight strategies failed for text:', selectedText);
    return false;
  }

  highlightTextInElement(parentElement, selection, commentId) {
    const normalizedSearch = selection.trim().replace(/\s+/g, ' ');
    const elementText = parentElement.textContent;
    const normalizedElement = elementText.replace(/\s+/g, ' ');
    
    const index = normalizedElement.indexOf(normalizedSearch);
    if (index === -1) return false;
    
    const walker = document.createTreeWalker(
      parentElement,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    let currentPos = 0;
    let startNode = null;
    let startOffset = 0;
    let endNode = null;
    let endOffset = 0;
    let node;
    
    while (node = walker.nextNode()) {
      const nodeLength = node.textContent.length;
      const nodeEnd = currentPos + nodeLength;
      
      if (!startNode && index < nodeEnd) {
        startNode = node;
        startOffset = index - currentPos;
      }
      
      if (startNode && (index + normalizedSearch.length) <= nodeEnd) {
        endNode = node;
        endOffset = (index + normalizedSearch.length) - currentPos;
        break;
      }
      
      currentPos = nodeEnd;
    }
    
    if (startNode && endNode) {
      try {
        const range = document.createRange();
        range.setStart(startNode, startOffset);
        range.setEnd(endNode, endOffset);
        this.createOverlayHighlight(range, commentId);
        return true;
      } catch (error) {
        console.warn('Error creating range:', error);
      }
    }
    
    return false;
  }

  createOverlayHighlight(range, commentId) {
    const rects = range.getClientRects();
    
    for (let i = 0; i < rects.length; i++) {
      const rect = rects[i];
      if (rect.width === 0 || rect.height === 0) continue;
      
      const highlight = document.createElement('div');
      highlight.className = 'comment-highlight-container';
      highlight.dataset.commentId = commentId;
      
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
      
      highlight.style.position = 'absolute';
      highlight.style.left = `${rect.left + scrollLeft}px`;
      highlight.style.top = `${rect.top + scrollTop}px`;
      highlight.style.width = `${rect.width}px`;
      highlight.style.height = `${rect.height}px`;
      highlight.style.backgroundColor = 'rgba(255, 193, 7, 0.3)';
      highlight.style.pointerEvents = 'none';
      highlight.style.zIndex = '1';
      highlight.style.borderRadius = '2px';
      
      document.body.appendChild(highlight);
      
      // Add marker only to the first highlight
      if (i === 0) {
        const marker = document.createElement('div');
        marker.className = 'comment-marker comment-marker-inline';
        marker.dataset.commentId = commentId;
        marker.textContent = commentId;
        marker.style.position = 'absolute';
        marker.style.right = '-25px';
        marker.style.top = '0';
        marker.style.cursor = 'pointer';
        marker.style.pointerEvents = 'auto';
        
        marker.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const comment = this.engine.comments.find(c => c.id == commentId);
          if (comment) {
            this.engine.showCommentDetails(comment);
          }
        });
        
        highlight.appendChild(marker);
      }
    }
  }

  highlightMultipleTextSelections(textSelections, commentId) {
    console.log(`Highlighting ${textSelections.length} text selections for comment ${commentId}`);
    
    textSelections.forEach((selection, index) => {
      try {
        // Find the parent element using the selector
        const parentElement = document.querySelector(selection.elementSelector);
        if (!parentElement) {
          console.warn(`Could not find element with selector: ${selection.elementSelector}`);
          return;
        }
        
        // Highlight the text within this element
        this.highlightTextInElement(parentElement, selection, commentId);
        
      } catch (error) {
        console.warn(`Error highlighting selection ${index}:`, error);
      }
    });
  }

  highlightTextInContainer(container, selectedText, commentId) {
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    let fullText = '';
    const textNodes = [];
    let node;
    
    while (node = walker.nextNode()) {
      fullText += node.textContent;
      textNodes.push({
        node: node,
        start: fullText.length - node.textContent.length,
        end: fullText.length
      });
    }
    
    const index = fullText.indexOf(selectedText);
    if (index === -1) return false;
    
    const endIndex = index + selectedText.length;
    
    textNodes.forEach(textNode => {
      if (textNode.end <= index || textNode.start >= endIndex) return;
      
      const highlightStart = Math.max(0, index - textNode.start);
      const highlightEnd = Math.min(textNode.node.textContent.length, endIndex - textNode.start);
      
      if (highlightStart < highlightEnd) {
        this.highlightTextInNode(textNode.node, highlightStart, highlightEnd, commentId);
      }
    });
    
    return true;
  }

  highlightTextInNode(textNode, startOffset, endOffset, commentId) {
    const range = document.createRange();
    range.setStart(textNode, startOffset);
    range.setEnd(textNode, endOffset);
    
    const span = document.createElement('span');
    span.className = 'comment-highlight comment-highlight-persistent';
    span.dataset.commentId = commentId;
    
    try {
      range.surroundContents(span);
    } catch (error) {
      // If surroundContents fails, try extracting and wrapping
      const contents = range.extractContents();
      span.appendChild(contents);
      range.insertNode(span);
    }
    
    // Add click handler
    span.addEventListener('click', (e) => {
      if (this.engine.isCommentMode) {
        e.preventDefault();
        e.stopPropagation();
        const comment = this.engine.comments.find(c => c.id == commentId);
        if (comment) {
          this.engine.showCommentDetails(comment);
        }
      }
    });
  }

  highlightTextRobust(container, selectedText, commentId) {
    // More robust text search that handles partial matches
    const normalizedSearch = selectedText.toLowerCase().replace(/\s+/g, ' ').trim();
    const words = normalizedSearch.split(' ');
    
    if (words.length === 0) return false;
    
    const walker = document.createTreeWalker(
      container,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    let node;
    while (node = walker.nextNode()) {
      const nodeText = node.textContent.toLowerCase();
      const normalizedNode = nodeText.replace(/\s+/g, ' ');
      
      // Try to find the first word
      const firstWordIndex = normalizedNode.indexOf(words[0]);
      if (firstWordIndex !== -1) {
        // Check if we can match all words
        let matchLength = words[0].length;
        let currentIndex = firstWordIndex + matchLength;
        
        for (let i = 1; i < words.length; i++) {
          const nextWordIndex = normalizedNode.indexOf(words[i], currentIndex);
          if (nextWordIndex === -1 || nextWordIndex - currentIndex > 10) {
            // Word not found or too far away
            break;
          }
          matchLength = nextWordIndex + words[i].length - firstWordIndex;
          currentIndex = nextWordIndex + words[i].length;
        }
        
        if (matchLength > words[0].length) {
          // We found a match
          this.highlightTextInNode(node, firstWordIndex, firstWordIndex + matchLength, commentId);
          return true;
        }
      }
    }
    
    return false;
  }

  highlightTextFallback(element, selectedText, commentId) {
    // Last resort: highlight the entire element
    element.classList.add('comment-highlight', 'comment-highlight-fallback');
    element.dataset.commentId = commentId;
    
    // Add marker
    const marker = document.createElement('span');
    marker.className = 'comment-marker comment-marker-inline';
    marker.dataset.commentId = commentId;
    marker.textContent = commentId;
    marker.style.marginLeft = '5px';
    
    marker.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const comment = this.engine.comments.find(c => c.id == commentId);
      if (comment) {
        this.engine.showCommentDetails(comment);
      }
    });
    
    element.appendChild(marker);
    return true;
  }

  updateHighlightPositions() {
    // Update positions of overlay highlights when the page layout changes
    document.querySelectorAll('.comment-highlight-container').forEach(container => {
      const commentId = container.dataset.commentId;
      const comment = this.engine.comments.find(c => c.id == commentId);
      
      if (comment && comment.rangeData) {
        try {
          const range = this.engine.deserializeRange(comment.rangeData);
          if (range) {
            const rect = range.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
            
            container.style.left = `${rect.left + scrollLeft}px`;
            container.style.top = `${rect.top + scrollTop}px`;
            container.style.width = `${rect.width}px`;
            container.style.height = `${rect.height}px`;
          }
        } catch (error) {
          console.warn('Error updating highlight position:', error);
        }
      }
    });
  }

  removeHighlight(commentId) {
    // Remove all highlights for this comment
    document.querySelectorAll(`[data-comment-id="${commentId}"]`).forEach(el => {
      if (el.classList.contains('comment-highlight')) {
        // For inline highlights, unwrap the content
        const parent = el.parentNode;
        while (el.firstChild) {
          parent.insertBefore(el.firstChild, el);
        }
        el.remove();
      } else {
        // For overlay highlights and markers
        el.remove();
      }
    });
  }

  findLineElementForComment(comment) {
    // Try to find the element at the specified line number
    const lineElements = document.querySelectorAll('[data-md-line]');
    
    for (const element of lineElements) {
      const lineNum = parseInt(element.getAttribute('data-md-line'));
      if (lineNum === comment.lineNumber) {
        return element;
      }
    }
    
    // Fallback: find closest element by line number
    let closestElement = null;
    let closestDistance = Infinity;
    
    lineElements.forEach(element => {
      const lineNum = parseInt(element.getAttribute('data-md-line'));
      const distance = Math.abs(lineNum - comment.lineNumber);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestElement = element;
      }
    });
    
    return closestElement;
  }

  findCommentTargetElement(comment) {
    // Try multiple strategies to find the target element
    
    // Strategy 1: Use element selector if available
    if (comment.elementSelector) {
      try {
        const element = document.querySelector(comment.elementSelector);
        if (element) return element;
      } catch (error) {
        console.warn('Invalid selector:', comment.elementSelector);
      }
    }
    
    // Strategy 2: Find by line number
    if (comment.lineNumber) {
      const lineElement = this.findLineElementForComment(comment);
      if (lineElement) return lineElement;
    }
    
    // Strategy 3: Find by position
    if (comment.x !== undefined && comment.y !== undefined) {
      const element = document.elementFromPoint(comment.x, comment.y);
      if (element && !this.engine.isCommentRelatedElement(element)) {
        return element;
      }
    }
    
    return null;
  }
}

export default CommentHighlight;