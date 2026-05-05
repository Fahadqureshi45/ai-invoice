# InvoiceEase

Professional invoice generation made easy with AI-powered suggestions.

## How to Download

To take this project with you:
1. Look for the **Download** (often a cloud icon with a down arrow) in the top navigation bar of Firebase Studio.
2. This will download a ZIP file containing all the source code.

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

## Deployment

To build the project for production:
```bash
npm run build
```

This project is configured for **Standalone Output**, which makes it compatible with most Node.js hosting environments. After building, the necessary files will be in `.next/standalone`.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS & Shadcn UI
- **AI**: Genkit with Google Gemini
- **PDF Generation**: jsPDF & html2canvas
