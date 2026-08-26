# 👻 Ghosted - Autonomous Opportunity Recovery Pipeline

## Reproducible Testing Instructions (For Judges)

To run this project locally and test the autonomous pipeline, follow these steps:

### 1. Prerequisites
- Node.js (v18+)
- A Google Cloud Project with **Firestore (Native Mode)** enabled.
- The `gcloud` CLI installed and authenticated.

### 2. Environment Setup
1. Clone this repository:
`git clone https://github.com/abhijatsarari/ghosted.git`
`cd ghosted`

2. Install dependencies:
`npm install`

3. Authenticate with Google Cloud Application Default Credentials (ADC). This is required because our app uses Zero-Trust architecture (no API keys):
`gcloud auth application-default login`

*(Note: Ensure your GCP project has the Vertex AI API and Firestore API enabled.)*

4. Configure your `.env.local`:
Create a `.env.local` file in the root directory and add your Google Cloud Project ID:
`GOOGLE_CLOUD_PROJECT=your-gcp-project-id`

*(Note: Update `src/lib/firebase-admin.ts` to match your specific Firestore Database ID if you are not using the default.)*

### 3. Running the App
1. Start the development server:
`npm run dev`

2. Open two browser windows side-by-side:
- **CRM View:** http://localhost:3000/crm
- **Agent Runtime:** http://localhost:3000/agent

### 4. How to Test the Agent (The Demo Flow)
1. In the **CRM View**, click the **Wipe Database** button, followed by **Load Test Scenarios**.
2. Switch to the **Agent Runtime** window and click **ENGAGE AUTO-PILOT**.
3. Watch as the agent evaluates the queue:
   - **LexCorp** is abandoned (Max Contacts Reached).
   - **Wayne Ent** is placed on Hold (Hasn't been silent for 4 days yet).
   - **Stark Industries** is flagged for **Human Approval** because the deal value ($120,000) triggers our Enterprise Safety Guardrail (> $50,000).
4. Click **AUTHORIZE SEND** on the Stark Industries card to deploy the action.
5. Go back to the **CRM View** and click **Fast Forward 5 Days**.
6. Watch the **Agent Runtime** automatically pull **Wayne Ent** off of Hold and execute the follow-up, proving stateful time management!
