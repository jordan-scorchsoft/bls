// Add Export button to print-site page
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the print-site page
    function addExportButton() {
        // Check for print-site page by looking for the exact URL path
        const isPrintSitePage = window.location.pathname.endsWith('/print_page/') || 
                               window.location.pathname.endsWith('/print_page/index.html');
        
        if (isPrintSitePage) {
            // Check if button already exists
            if (document.getElementById('export-pdf-button')) {
                return;
            }
            
            // Create export button container
            const exportContainer = document.createElement('div');
            exportContainer.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                z-index: 1000;
                background: #ff6600;
                border-radius: 4px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.2);
            `;
            
            // Create export button
            const exportButton = document.createElement('button');
            exportButton.id = 'export-pdf-button';
            exportButton.innerHTML = `
                <svg style="width: 20px; height: 20px; margin-right: 8px; vertical-align: middle;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M10,19L12,15H9V10H15V15L13,19H10Z"/>
                </svg>
                Export as PDF
            `;
            exportButton.style.cssText = `
                padding: 12px 24px;
                background: transparent;
                color: white;
                border: none;
                font-size: 16px;
                font-weight: 500;
                cursor: pointer;
                display: flex;
                align-items: center;
                transition: background 0.3s;
            `;
            
            // Add hover effect
            exportButton.onmouseover = function() {
                this.style.background = 'rgba(255,255,255,0.1)';
            };
            exportButton.onmouseout = function() {
                this.style.background = 'transparent';
            };
            
            // Add click handler to trigger print
            exportButton.onclick = function() {
                // Show a brief message
                const originalText = this.innerHTML;
                this.innerHTML = `
                    <svg style="width: 20px; height: 20px; margin-right: 8px; vertical-align: middle;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M9,20.42L2.79,14.21L5.62,11.38L9,14.77L18.88,4.88L21.71,7.71L9,20.42Z"/>
                    </svg>
                    Opening Print Dialog...
                `;
                
                // Hide the button and instructions before printing
                setTimeout(() => {
                    exportContainer.style.display = 'none';
                    const instructionsEl = document.getElementById('export-instructions');
                    if (instructionsEl) {
                        instructionsEl.style.display = 'none';
                    }
                    
                    // Trigger print
                    window.print();
                    
                    // Show the button again after print dialog closes
                    setTimeout(() => {
                        exportContainer.style.display = 'block';
                        if (instructionsEl) {
                            instructionsEl.style.display = 'block';
                        }
                        this.innerHTML = originalText;
                    }, 100);
                }, 500);
            };
            
            exportContainer.appendChild(exportButton);
            document.body.appendChild(exportContainer);
            
            // Also add instructions text below the button
            const instructions = document.createElement('div');
            instructions.id = 'export-instructions';
            instructions.className = 'export-instructions';
            instructions.style.cssText = `
                position: fixed;
                top: 140px;
                right: 20px;
                z-index: 1000;
                background: rgba(0,0,0,0.8);
                color: white;
                padding: 10px 15px;
                border-radius: 4px;
                font-size: 12px;
                max-width: 200px;
                line-height: 1.4;
            `;
            instructions.innerHTML = `
                <strong>Tip:</strong> Use Cmd+P (Mac) or Ctrl+P (Windows/Linux) to open print dialog directly.<br><br>
                Choose "Save as PDF" in the print dialog to save this page as a PDF file.
            `;
            document.body.appendChild(instructions);
            
            // Hide instructions after 10 seconds
            setTimeout(() => {
                instructions.style.transition = 'opacity 0.5s';
                instructions.style.opacity = '0';
                setTimeout(() => instructions.remove(), 500);
            }, 10000);
        }
    }
    
    // Add button when page loads
    addExportButton();
    
    // Re-check when navigation occurs (for instant loading)
    const observer = new MutationObserver(function(mutations) {
        addExportButton();
    });
    
    // Start observing
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    // Also check on URL changes
    let lastUrl = location.href;
    new MutationObserver(() => {
        const url = location.href;
        if (url !== lastUrl) {
            lastUrl = url;
            setTimeout(addExportButton, 100);
        }
    }).observe(document, {subtree: true, childList: true});
});