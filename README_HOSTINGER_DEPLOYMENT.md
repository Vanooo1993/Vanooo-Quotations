# Hostinger Deployment Guide: Vanooo Quotation Generator

This guide provides the exact step-by-step instructions for deploying the **Vanooo Quotation Generator** on Hostinger Node.js hosting.

---

## 1. Architecture & Key Safeguards

- **Startup File**: Uses root-level `app.js` (with `server.js` retained as an alias).
- **Environment**: Node.js **22.x**.
- **Port Binding**: Listens on `process.env.PORT || 3000` on host `0.0.0.0` as required by Hostinger’s reverse proxy.
- **Immediate Startup (Zero 503 Error Guarantee)**: The quotation generator runs as a high-performance in-memory service. It starts serving requests instantly without blocking on or waiting for database connections.
- **Multiple Simultaneous Employees**: Each employee's form entries, live adjustments, and downloads run independently in their browser session. Requests to `/api/generate-pdf` are stateless and isolated; multiple employees can generate quotes at the same time without any data overlap or file locking.
- **Independent from Invoices**: This application is isolated in its own directory, domain/subdomain, and process. The existing Vanooo Invoices application remains untouched and fully functional.

---

## 2. Prerequisites in Hostinger hPanel

1. **Subdomain or Domain**:
   - Create a dedicated subdomain (e.g. `quotes.vanooo.co.uk` or `quotations.vanooo.co.uk`) under **Domains** > **Subdomains** in hPanel.
   - Alternatively, choose a separate directory path under an existing domain (e.g. `public_html/quotes`).
2. **Node.js Support**:
   - Hostinger Web Hosting, Cloud Hosting, or VPS plan with Node.js enabled in hPanel.

---

## 3. Step-by-Step Deployment Instructions

### Step 1: Upload the Deployment ZIP
1. Log in to **Hostinger hPanel**.
2. Navigate to **Websites** > click **Manage** on your domain.
3. Open **Files** > **File Manager**.
4. Go to your target directory for the quotation application (e.g., `/home/u123456789/domains/quotes.vanooo.co.uk/public_html`).
5. Upload `vanooo-quotations-deploy.zip`.
6. Right-click `vanooo-quotations-deploy.zip` and select **Extract**.
7. Confirm that the following root structure is visible:
   ```text
   /
   ├── app.js
   ├── server.js
   ├── pdfGenerator.js
   ├── package.json
   ├── package-lock.json
   ├── public/
   │   ├── index.html
   │   ├── app.js
   │   ├── style.css
   │   └── lib/
   ├── templates_pdf/
   └── database/
   ```

### Step 2: Configure the Node.js Application in hPanel
1. In hPanel, search for **Node.js** in the left sidebar menu.
2. Click **Create Application** (or select the existing application for this subdomain).
3. Set the following parameters:
   - **Node.js version**: `22.x` (or `20.x` / `22.x`)
   - **Application mode**: `Production`
   - **Application root**: Path where files were extracted (e.g., `domains/quotes.vanooo.co.uk/public_html`)
   - **Application URL**: `https://quotes.vanooo.co.uk`
   - **Application startup file**: `app.js`
4. Click **Create** / **Save**.

### Step 3: Install Dependencies
1. Under the Node.js application management page in hPanel, locate the **NPM Dependencies** section.
2. Click **NPM Install** (or run `npm install --omit=dev` via SSH terminal in the app directory).
3. Wait a few moments for the 3 pure-JS dependencies (`pdf-lib`, `pdfjs-dist`, `jszip`) to install.

### Step 4: Start the Application
1. Click **Start Application** (or **Restart** if already active).
2. The status indicator should turn **Green (Running)**.

### Step 5: Enable SSL (HTTPS)
1. In hPanel, go to **Security** > **SSL**.
2. Install the free **Let's Encrypt SSL** certificate on your subdomain (`quotes.vanooo.co.uk`).
3. Turn on **Force HTTPS**.

---

## 4. Verification Checklist

1. **Live Health Check**:
   Visit `https://quotes.vanooo.co.uk/api/health` — should return:
   `{"status":"ok","service":"Vanooo Quotation Generator","uptime":...}`
2. **Quotation Interface**:
   Visit `https://quotes.vanooo.co.uk` — the full interface should load immediately.
3. **Template Switching**:
   Switch across Standard, Fixed, 12 Man, Hourly Luton, Hourly Transit, and Disposal.
4. **Live Preview & Downloads**:
   - Fill in sample details.
   - Click **Download PDF** — verify the PDF downloads cleanly with all approved styles.
   - Click **Download PNG** — verify the PNG renders and downloads.

---

## 5. Optional MySQL Database (Independent from Invoices)

The quotation generator is 100% self-sufficient and does not require a database for daily use. If your team wishes to log quotation history:
1. In hPanel, navigate to **Databases** > **MySQL Databases**.
2. Create a **new** database (e.g. `u123456789_vanooo_quotes`) and user (e.g. `u123456789_quotes_user`).
   *(Do NOT use the invoices database).*
3. Open phpMyAdmin for the new database, click **Import**, and select `database/schema.sql`.
4. Enter credentials in an `.env` file or hPanel Environment Variables:
   - `DB_HOST=localhost`
   - `DB_NAME=u123456789_vanooo_quotes`
   - `DB_USER=u123456789_quotes_user`
   - `DB_PASSWORD=your_password`
