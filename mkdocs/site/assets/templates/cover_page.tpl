<div class="print-site-cover-page">
    <div class="cover-page-content">
        <div class="logo-container">
            <img src="../assets/images/scorchsoft-logo-red-500.png" alt="Scorchsoft Logo" class="cover-logo">
        </div>
        
        <h1 class="cover-title">{{ config.site_name }} Documentation</h1>
        
        <div class="cover-metadata">
            <div class="metadata-item">
                <strong>Version:</strong> 1.0
            </div>
            <div class="metadata-item">
                <strong>Date:</strong> 2025
            </div>
            <div class="metadata-item">
                <strong>Author:</strong> Scorchsoft
            </div>
        </div>
        
        <div class="cover-footer">
            <p>© 2025 Scorchsoft. All rights reserved.</p>
        </div>
    </div>
</div>

<style>
.print-site-cover-page {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 4rem 0;
    text-align: center;
}

.cover-page-content {
    max-width: 600px;
    margin: 0 auto;
}

.logo-container {
    margin-bottom: 3rem;
}

.cover-logo {
    max-width: 200px;
    height: auto;
}

.cover-title {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1rem;
    color: #FF6600;
}

.cover-subtitle {
    font-size: 1.5rem;
    color: #666;
    margin-bottom: 3rem;
}

.cover-metadata {
    margin: 3rem 0;
    text-align: left;
    display: inline-block;
}

.metadata-item {
    margin: 0.5rem 0;
    font-size: 1.1rem;
}

.cover-footer {
    margin-top: 4rem;
    color: #999;
    font-size: 0.9rem;
}

@media print {
    .print-site-cover-page {
        page-break-after: always;
    }
}
</style>