# Deployment Guide

This guide covers how to deploy your IoT Dashboard to production using **Vercel** (recommended) or **Netlify**.

## Prerequisites

1.  **GitHub Account**: Your code should be pushed to a GitHub repository.
2.  **Supabase Project**: You need your Supabase URL and Anon Key.
3.  **Hosting Account**: Vercel or Netlify.

---

## 🚀 Option 1: Vercel (Recommended)

Vercel is optimized for Vite and React applications.

### Step 1: Upload to GitHub
**Status:** ✅ Repository initialized. ✅ Files committed.
**Next Step:** Push to GitHub.

1.  **Create a Repository on GitHub**:
    *   Go to [GitHub.com/new](https://github.com/new).
    *   **Repository name**: `iot-dashboard`
    *   **Description**: (Optional)
    *   **Public/Private**: Public is easier (free).
    *   **Initialize this repository with**: Leave ALL unchecked (No README, No .gitignore).
    *   Click **Create repository**.

2.  **Push your code**:
    *   Copy the commands from the section **"…or push an existing repository from the command line"**.
    *   Run them in your terminal (make sure you are in the project folder first!):
    
    ```bash
    cd "c:\Users\pc\OneDrive\Desktop\Antigravity"
    
    git remote add origin https://github.com/YOUR_USERNAME/iot-dashboard.git
    git branch -M main
    git push -u origin main
    ```
    *(Replace `YOUR_USERNAME` with your actual GitHub username)*

### Step 2: Deploy to Vercel
1.  Go to [Vercel Dashboard](https://vercel.com/dashboard).
    *   Click **"Add New..."** -> **"Project"**.
    *   Select your GitHub repository and click **Import**.

3.  **Configure Project**:
    *   **Framework Preset**: Vite (should be auto-detected).
    *   **Root Directory**: `./` (default).
    *   **Build Command**: `npm run build` (default).
    *   **Output Directory**: `dist` (default).

4.  **Environment Variables (CRITICAL)**:
    *   Expand the **"Environment Variables"** section.
    *   Add the following variables from your local `.env` file:
        *   `VITE_SUPABASE_URL`: Your Supabase Project URL.
        *   `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Key.

5.  **Deploy**:
    *   Click **Deploy**.
    *   Wait for the build to complete. Vercel will provide a live URL (e.g., `https://your-project.vercel.app`).

---

## 🌐 Option 2: Netlify

1.  **Connect to Netlify**:
    *   Log in to [Netlify](https://app.netlify.com/).
    *   Click **"Add new site"** -> **"Import from Git"**.
    *   Choose **GitHub** and select your repository.

2.  **Build Settings**:
    *   **Build command**: `npm run build`
    *   **Publish directory**: `dist`

3.  **Environment Variables**:
    *   Click **"Show advanced"** or go to **Site settings** -> **Environment variables** after creation.
    *   Add:
        *   `VITE_SUPABASE_URL`
        *   `VITE_SUPABASE_ANON_KEY`

4.  **Deploy**:
    *   Click **Deploy site**.

---

## 🛠️ Manual Build (Local Preview)

If you want to test the production build locally before deploying:

1.  **Build**:
    ```bash
    npm run build
    ```
2.  **Preview**:
    ```bash
    npm run preview
    ```
    This will start a local server mimicking the production environment.

## ⚠️ Important Notes

*   **Supabase Security**: Ensure your Supabase Row Level Security (RLS) policies are active so users can only see their own data.
*   **Redirects**: If you encounter 404 errors on refresh (e.g., on `/dashboard`), you may need a `_redirects` file (for Netlify) or `vercel.json` (for Vercel) to handle client-side routing.
    *   **Netlify**: Create `public/_redirects` with content: `/* /index.html 200`
    *   **Vercel**: Usually handles this automatically with the Vite preset, but if needed, create `vercel.json`:
        ```json
        {
          "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
        }
        ```
