# Token Usage Calculator

A comprehensive Vite + React + TypeScript application for calculating and managing token usage costs across different LLM workflows. This app helps you track costs per transaction for multi-process flows using various LLM models.

## Features

- **Flow Management**: Create and manage multiple flows, each representing a workflow with multiple processes
- **Process Tracking**: Add processes to flows with specific models and token counts
- **Cost Calculation**: Automatically fetch model costs from Helicone API and calculate total costs
- **Batch Input**: Import multiple processes at once using tab-separated format
- **User Authentication**: Secure login and registration using Supabase Auth
- **Cost per Transaction**: Calculate cost per transaction based on total flow costs and transaction counts
- **Persistent Storage**: Save flows to Supabase database with user isolation
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **State Management**: Zustand
- **Routing**: React Router v6
- **Backend**: Supabase (Auth + Database + Edge Functions)
- **Styling**: Custom CSS with CSS Variables
- **API**: Helicone LLM Costs API

## Prerequisites

- Node.js 18+ and npm
- Supabase account and project
- Basic understanding of React and TypeScript

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd token-usage-calculator
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Supabase Setup

### Database Setup

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the migration script from `supabase/migrations/001_create_flows_table.sql`

This will create:
- `flows` table with proper schema
- Row Level Security (RLS) policies
- Indexes for performance
- Automatic timestamp update trigger

### Edge Function Setup (Optional)

If you want to use Supabase Edge Functions for advanced flow management:

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Link your project:
```bash
supabase link --project-ref your-project-ref
```

3. Deploy the edge function:
```bash
supabase functions deploy manage-flows
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Production Build

```bash
npm run build
npm run preview
```

## Usage

### 1. Authentication

- Navigate to `/register` to create a new account
- Login at `/login` with your credentials
- You'll be redirected to the dashboard upon successful login

### 2. Creating a Flow

1. Click "New Flow" button in the sidebar
2. Enter flow name and total transactions
3. Click "Create Flow"

### 3. Adding Processes

#### Manual Entry:
1. Fill in the process form with:
   - Process name (e.g., "process_query_intent")
   - Model name (e.g., "gpt-4.1" or "us.anthropic.claude-3-7-sonnet-20250219-v1:0")
   - Input tokens
   - Output tokens
2. Click "Add Process"

#### Batch Input:
1. Click "Show Batch Input"
2. Paste tab-separated data in the format:
   ```
   process_name	model	input_tokens	output_tokens
   process_query_intent	gpt-4.1	1759842	113610
   generate_llm_categorized	gpt-4.1	4642501	868832
   ```
3. Click "Import Processes"

### 4. Viewing Costs

Once processes are added:
- The app automatically fetches model costs from Helicone API
- Costs are calculated for input tokens, output tokens, and total
- Flow summary shows:
  - Total cost across all processes
  - Cost per transaction
  - Total transaction count

### 5. Editing Processes

- Click on any field in the process table to edit
- Changes are saved automatically
- Costs are recalculated on any change

### 6. Saving Flows

- Click "Save Flow" to persist changes to Supabase
- Flows are automatically loaded on login

## Batch Input Format

The batch input feature accepts tab-separated values (TSV) with this format:

```
process_name[TAB]model[TAB]input_tokens[TAB]output_tokens
```

Example:
```
process_query_intent	gpt-4.1	1759842	113610
generate_llm_categorized	gpt-4.1	4642501	868832
generate_llm	gpt-4.1	381976756	19250644
rerank	gpt-4o-mini	143110460	1378240
embedding_model	text-embedding-3-large	11636486	0
generate_llm_specific	us.anthropic.claude-3-7-sonnet-20250219-v1:0	4203996	168483
```

## Supported Model Providers

The app fetches costs from Helicone API for:
- OpenAI (gpt-4, gpt-4o, gpt-3.5, embeddings)
- Anthropic (Claude models)
- Other providers supported by Helicone

The provider is automatically detected based on model name:
- Models with "gpt" or "o1" → openai
- Models with "claude" → anthropic
- Models with "embedding" → openai

## Project Structure

```
token-usage-calculator/
├── src/
│   ├── components/
│   │   ├── BatchInput.tsx       # Batch import component
│   │   ├── FlowEditor.tsx       # Main flow editor
│   │   ├── FlowList.tsx         # Sidebar flow list
│   │   ├── ProcessTable.tsx     # Process table with editable rows
│   │   └── ProtectedRoute.tsx   # Route protection wrapper
│   ├── contexts/
│   │   └── AuthContext.tsx      # Authentication context
│   ├── lib/
│   │   └── supabase.ts          # Supabase client setup
│   ├── pages/
│   │   ├── Dashboard.tsx        # Main dashboard
│   │   ├── Login.tsx            # Login page
│   │   └── Register.tsx         # Registration page
│   ├── store/
│   │   └── useFlowStore.ts      # Zustand state management
│   ├── types/
│   │   └── index.ts             # TypeScript type definitions
│   ├── App.tsx                  # Main app with routing
│   ├── App.css                  # Styles
│   └── main.tsx                 # Entry point
├── supabase/
│   ├── migrations/
│   │   └── 001_create_flows_table.sql  # Database schema
│   └── functions/
│       └── manage-flows/
│           └── index.ts         # Edge function for flow management
├── .env.example                 # Environment template
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## State Management

The app uses Zustand for efficient state management with these key features:

- **Immutable Updates**: All state changes create new objects
- **Automatic Recalculation**: Costs are recalculated when processes change
- **Optimized Re-renders**: Components only re-render when their data changes
- **Persistent State**: Flows are saved to Supabase for persistence

## API Integration

### Helicone API

The app fetches model costs from:
```
https://www.helicone.ai/api/llm-costs?provider={provider}
```

Costs are cached in the Zustand store to minimize API calls.

## Security

- **Row Level Security**: Supabase RLS ensures users can only access their own flows
- **Authentication**: Supabase Auth with JWT tokens
- **Environment Variables**: Sensitive credentials stored in .env
- **CORS**: Proper CORS headers for Edge Functions

## Performance Optimizations

- **Efficient State Updates**: Only affected components re-render
- **Indexed Database**: Database indexes on user_id and created_at
- **Cost Caching**: Model costs cached to reduce API calls
- **Lazy Loading**: Components load only when needed

## Troubleshooting

### Authentication Issues
- Verify Supabase URL and Anon Key in `.env`
- Check browser console for detailed error messages
- Ensure email confirmation is disabled in Supabase Auth settings (for development)

### Cost Calculation Not Working
- Check if model names match Helicone's database
- Verify network requests in browser DevTools
- Ensure processes have valid token counts

### Flows Not Saving
- Verify Supabase connection
- Check RLS policies in Supabase dashboard
- Ensure user is authenticated

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions:
- Check the troubleshooting section
- Review Supabase and Vite documentation
- Open an issue in the repository

## Future Enhancements

- Export flows to CSV/PDF
- Cost history tracking and charts
- Model comparison features
- Team collaboration features
- Custom model cost configuration
- API rate limiting and caching
- Bulk flow operations
