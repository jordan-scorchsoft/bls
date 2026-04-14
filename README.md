# MkDocs Boilerplate Files

This project includes all the necessary boilerplate files to create velocity planning documents in markdown format, allowing us to render them in our customer portal using MkDocs.

> **Note:** If you copy this boilerplate into another project, please either add this documentation to your project's main README or save it as `README-docs.md` in the relevant project to preserve the setup instructions.

**Quick Start:** Copy `docs/`, `plugins/`, `mkdocs.yml`, and `docs-requirements.txt` to your project → Install dependencies with `pip install -r docs-requirements.txt` → Install custom plugins with `pip install -e .` → Run `mkdocs serve` → Start documenting at `http://127.0.0.1:8000` → `docs-kit/` contains additional useful templates and prompts.



## **1. Using This Boilerplate in Your Project**

To set up this MkDocs documentation system in your own project:

1. **Copy the required files and folders** to your project root:
   - `docs/` folder (contains all documentation content and assets)
   - `plugins/` folder (contains custom sourcepos plugin)
   - `mkdocs.yml` (MkDocs configuration file)
   - `docs-requirements.txt` (Python dependencies)
   - `AGENTS-DOCS.md` (agent documentation template)
   - `setup.py` (Copy or add contents to your existing project setup file)

2. **Create and activate virtual environment** (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # Linux/Mac
   # OR
   venv\Scripts\activate     # Windows
   ```

3. **Install documentation dependencies**:
   ```bash
   pip install -r docs-requirements.txt
   ```

4. **Install custom MkDocs plugins** (required for accurate line numbers in comment system):
   ```bash
   pip install -e .
   ```
   or to force reinstall if you've updated `scripts/sourcepos.py`
    ```
    pip install -e . --upgrade --force-reinstall
    ```
    (note that `setup.py` needs to be added for `pip install -e .` to work)

5. **Customize your documentation**:
   - Edit `docs/index.md` to add your project's content
   - Update `mkdocs.yml` with your project's name and configuration
   - Modify the Scorchsoft branding in `docs/assets/` if needed

6. **Start documenting**: Add your markdown files to the `docs/` folder and update the navigation in `mkdocs.yml`

7. **Start the documentation server**:
   ```bash
   mkdocs serve
   ```

## **2. Using the Docs-Kit Assets**

The `docs-kit/` folder contains **Scorchsoft intellectual property** including templates, resources, prompts, and guidance assets that support documentation creation. These materials represent valuable proprietary methodologies that add significant value to our documentation approach.

If you find opportunities to add resources to `docs-kit/`—such as guides, prompt instructions, template files, template diagrams, or examples of good working practice—please update `docs-kit/` within this repository.

> **Important:** Please only copy selected files into projects and carefully consider what we choose to commit. For example, do not copy the entire `docs-kit/` folder into customer projects. Instead, copy only what you need from this repository.


## **3. Viewing the Documentation**

1. **Install documentation dependencies**:
   ```bash
   pip install -r docs-requirements.txt
   ```

2. **Install custom MkDocs plugins** (required for accurate line numbers in comment system):
   ```bash
   pip install -e .
   ```

3. **Start the documentation server**:
   ```bash
   mkdocs serve
   ```

4. **View in browser**: Visit `http://127.0.0.1:8000`

5. **Build the documentation for distribution**:
   Recommended approach for inclusion in portal
   ```bash
   bash scripts/build_and_fix.sh
   ```
   Generic approach for local running or non-portal distribution
   ```bash
   mkdocs build
   ```

> **Note**: The documentation includes a custom `sourcepos` plugin that provides accurate line number tracking for the comment system. This plugin uses `cmarkgfm` to replace MkDocs' default markdown processor and ensure precise mapping between markdown source lines and HTML elements.

