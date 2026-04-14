/**
 * MkDocs Comment System - Module Loader
 * This loader progressively enhances the comment system with modular components
 * 
 * Copyright (c) 2025 Scorchsoft Ltd. All rights reserved.
 */

// Import modules using dynamic imports for better browser compatibility
(async function() {
  try {
    // Check if modules are supported
    const supportsModules = 'noModule' in HTMLScriptElement.prototype;
    
    if (supportsModules) {
      // Load modular version
      console.log('Loading modular comment engine...');
      
      // Dynamically import modules
      const [
        { default: IndexedDBStorage },
        { default: CommentStorage },
        { default: CommentUtils }
      ] = await Promise.all([
        import('./modules/indexeddb-storage.js'),
        import('./modules/comment-storage.js'),
        import('./modules/comment-utils.js')
      ]);
      
      // Initialize storage globally for backward compatibility
      window.storage = new IndexedDBStorage();
      window.commentStorage = new CommentStorage();
      window.commentUtils = new CommentUtils();
      
      // Load the main engine (which will use the global modules)
      const script = document.createElement('script');
      script.src = '/assets/js/comment-engine-modular.js';
      script.type = 'module';
      document.head.appendChild(script);
      
    } else {
      // Fall back to original monolithic version for older browsers
      console.log('Loading legacy comment engine...');
      const script = document.createElement('script');
      script.src = '/assets/js/comment-engine.js';
      document.head.appendChild(script);
    }
  } catch (error) {
    console.error('Error loading comment system:', error);
    // Fall back to original version on any error
    const script = document.createElement('script');
    script.src = '/assets/js/comment-engine.js';
    document.head.appendChild(script);
  }
})();