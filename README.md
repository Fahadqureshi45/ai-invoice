# InvoiceEase

Professional invoice generation made easy with AI-powered suggestions.

## How to Download This Project

To take this project with you for local development or deployment to your own hosting:

1. **Locate the Download Icon**: Look at the top navigation bar of the editor interface (Cloud icon with a downward arrow).
2. **Click Download**: This will download a `.zip` file containing all the source code.

## Prerequisites

- **Node.js**: version `18.18.0` or higher (Recommended: `20.x LTS`)
- **NPM**: installed with Node.js

## Local Setup

Once you've downloaded and extracted the ZIP file:

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory and add your Gemini API key:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

3. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:9002](http://localhost:9002) in your browser.

## Deployment to Shared Hosting (Node.js)

Since this is a Next.js app with server-side features (AI and PDF processing), your shared hosting **must support Node.js**.

1. **Build the Standalone App**:
   Run `npm run build` locally.

2. **Prepare Deployment Files**:
   Next.js creates a standalone production build in `.next/standalone`. You need to prepare this folder:
   *   Copy the `public` folder from the root into `.next/standalone/public`.
   *   Copy the `.next/static` folder from the root into `.next/standalone/.next/static`.

3. **Upload to Server**:
   Upload the entire contents of the `.next/standalone` folder to your server's web directory (e.g., `public_html` or a subfolder).

4. **Environment Variables**:
   In your hosting control panel (like cPanel "Setup Node.js App"), add an environment variable:
   *   `GEMINI_API_KEY`: [Your Key]
   *   `PORT`: [Assigned Port, usually 3000]

5. **Start Application**:
   Set the "Application startup file" in your hosting panel to `server.js`.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Shadcn UI
- **AI**: Genkit with Google Gemini
- **PDF Generation**: jsPDF & html2canvas
