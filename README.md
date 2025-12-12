# Notion Note Organizer

A public Notion integration that organizes daily notes into topic pages using AI.

## Features

- **Notion OAuth Integration**: Securely connect your Notion workspace
- **Source Page Selection**: Choose your daily notes page as the content source
- **Topic Configuration**: Create topics linked to Notion pages
- **AI-Powered Categorization**: Claude analyzes and categorizes your notes
- **Non-Destructive Processing**: Original content preserved with separator markers
- **Append-Only Updates**: Topic pages only receive new content

## Tech Stack

- **Backend**: NestJS, TypeScript, PostgreSQL, TypeORM
- **Frontend**: React, TypeScript
- **AI**: Anthropic Claude API
- **Integration**: Notion API

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Notion Integration (create at https://www.notion.so/my-integrations)
- Anthropic API Key

## Setup

### 1. Create Notion Integration

1. Go to https://www.notion.so/my-integrations
2. Click "New integration"
3. Name it "Note Organizer" (or your preferred name)
4. Select the workspace
5. Under Capabilities, enable:
   - Read content
   - Update content
   - Insert content
6. Copy the "Internal Integration Secret"
7. Under OAuth & Secrets, configure:
   - Redirect URI: `http://localhost:3001/api/auth/notion/callback`
8. Copy the OAuth client ID and client secret

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=notion_organizer

# Notion OAuth
NOTION_CLIENT_ID=your_notion_client_id
NOTION_CLIENT_SECRET=your_notion_client_secret
NOTION_REDIRECT_URI=http://localhost:3001/api/auth/notion/callback

# Anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key

# App
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

**Frontend** (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:3001/api
```

### 3. Setup Database

```bash
# Create PostgreSQL database
createdb notion_organizer
```

### 4. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 5. Run the Application

```bash
# Terminal 1: Backend
cd backend
npm run start:dev

# Terminal 2: Frontend
cd frontend
npm start
```

Open http://localhost:3000 in your browser.

## Usage

### Initial Setup

1. Click "Connect with Notion" on the home page
2. Authorize the integration in Notion
3. Share your daily notes page and topic pages with the integration

### Configure Organization

1. **Select Source Page**: Choose your daily notes page
2. **Add Topics**: Create topics like "JavaScript", "Docker", "Kubernetes"
3. **Link Pages**: Select a Notion page for each topic

### Organize Notes

1. Write notes in your daily notes page
2. Click "Organize Notes" in the dashboard
3. New content is analyzed and distributed to topic pages
4. A separator (`─── ✅ Organized ───`) marks processed content

## How It Works

### Content Processing

1. App reads content **after** the last separator in your daily notes
2. Claude AI analyzes and categorizes each piece of content
3. Matching content is appended to respective topic pages
4. A new separator is added to mark the end of processed content

### Key Rules

- Content **above** the separator is never reprocessed
- Original chronological history is preserved
- Topic pages are **append-only** (no edits/deletes)
- Each organization run only processes new content

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/notion` | GET | Get Notion OAuth URL |
| `/api/auth/notion/callback` | GET | OAuth callback |
| `/api/auth/me` | GET | Get current user |
| `/api/notion/pages` | GET | Search user's Notion pages |
| `/api/users/source-page` | GET/PATCH | Get/update source page |
| `/api/topics` | GET/POST | List/create topics |
| `/api/topics/:id` | PATCH/DELETE | Update/delete topic |
| `/api/organize` | POST | Run organization |
| `/api/organize/preview` | GET | Preview content to organize |

## Database Schema

### Users
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| notion_user_id | String | Notion user identifier |
| notion_access_token | String | OAuth access token |
| notion_workspace_name | String | Workspace name |
| source_page_id | String | Daily notes page ID |
| source_page_title | String | Daily notes page title |

### Topics
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to users |
| name | String | Topic name (e.g., "JavaScript") |
| notion_page_id | String | Target Notion page ID |
| notion_page_title | String | Target page title |

## License

MIT
