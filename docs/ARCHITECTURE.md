# Architecture and diagrams

GitHub and VS Code (with a Mermaid extension) show the diagrams below as pictures.

## 1. System architecture

```mermaid
flowchart LR
  U[Browser] -->|one address| V[Vercel<br/>React app]
  V -->|/api is passed on| E[Render<br/>Express API]
  E --> D[(Supabase<br/>PostgreSQL)]
  E --> A[Supabase Auth]
  E --> O[OpenAI API]
  E --> L[LinkedIn API]
  C[node-cron or<br/>GitHub Actions] --> E
```

The browser only talks to the Vercel address. Vercel passes `/api` on to Render. The browser therefore sees a single website, so there is no CORS problem and the session cookie works normally. In development, Vite does the same job.

## 2. MVC in the backend

```mermaid
flowchart LR
  R[Request] --> RT[Route] --> MW[Middleware<br/>sign in, role, validation] --> C[Controller]
  C --> S[Service<br/>rules, OpenAI, LinkedIn] --> M[Model<br/>SQL]
  C --> M
  M --> DB[(Database)]
  C --> VW[View<br/>safe JSON] --> RS[Response]
```

The API returns JSON, so the views are functions that choose which fields are sent. React then displays them.

## 3. Data flow diagram, level 0

```mermaid
flowchart LR
  AD[Administrator] -->|sources, decisions| P((Redraft))
  CM[Content manager] -->|posts, edits| P
  P -->|drafts, history| AD
  P -->|drafts, history| CM
  LI[LinkedIn] -->|permitted posts| P
  P -->|approved posts| LI
  P -->|source text| AI[OpenAI]
  AI -->|headline, caption, hashtags| P
```

## 4. Data flow diagram, level 1

```mermaid
flowchart TB
  AD[Administrator] --> P1((1 Manage sources)) --> D1[(source_pages)]
  D1 --> P2((2 Collect posts))
  LI[LinkedIn API] --> P2
  US[User adds a post] --> P2
  P2 --> P3((3 Check duplicates)) --> D2[(collected_posts)]
  P2 --> D6[(collection_history)]
  D2 --> P4((4 Rewrite)) <--> AI[OpenAI]
  P4 --> D3[(ai_rewritten_posts)]
  D3 --> P5((5 Review)) --> D4[(approval_records)]
  RV[Administrator] --> P5
  P5 --> P6((6 Publish)) --> L2[LinkedIn API]
  P6 --> D5[(publishing_logs)]
```

## 5. Life of a draft

```mermaid
stateDiagram-v2
  [*] --> pending_review: AI writes
  pending_review --> approved: approve
  pending_review --> rejected: reject
  approved --> pending_review: edit
  rejected --> pending_review: edit
  approved --> publishing: publish or schedule
  publishing --> published: LinkedIn confirms
  publishing --> failed: error
  failed --> publishing: try again
  failed --> pending_review: edit
```

A new AI version marks the older one as `superseded`.

## 6. ER diagram

```mermaid
erDiagram
  users ||--o{ source_pages : adds
  users ||--o{ collected_posts : submits
  users ||--o{ approval_records : decides
  users ||--o{ destinations : connects
  users ||--o{ error_logs : "is named in"
  source_pages ||--o{ collected_posts : contains
  collection_history ||--o{ collected_posts : finds
  collected_posts ||--o{ ai_rewritten_posts : "has versions"
  ai_rewritten_posts ||--o{ approval_records : receives
  ai_rewritten_posts ||--o{ publishing_logs : "has attempts"
  destinations ||--o{ publishing_logs : receives
  destinations ||--o{ ai_rewritten_posts : "is planned for"

  users {
    uuid id PK
    uuid auth_user_id UK
    text name
    text email UK
    text password_hash
    text role
    boolean is_active
  }
  source_pages {
    uuid id PK
    text name
    text page_url UK
    text collection_method
    text linkedin_urn
    boolean is_active
    uuid created_by FK
  }
  collection_history {
    uuid id PK
    text trigger_type
    date run_date
    text status
    int posts_collected
    int duplicates
    int errors
    uuid started_by FK
  }
  collected_posts {
    uuid id PK
    uuid source_page_id FK
    uuid collection_run_id FK
    text source_url
    text url_key UK
    text author_name
    text content
    text content_hash UK
    timestamptz posted_at
    boolean permission_confirmed
    uuid submitted_by FK
  }
  ai_rewritten_posts {
    uuid id PK
    uuid collected_post_id FK
    int version_no
    int revision
    text headline
    text caption
    text_array hashtags
    text category
    text ai_model
    text status
    uuid destination_id FK
    timestamptz scheduled_at
  }
  approval_records {
    uuid id PK
    uuid rewritten_post_id FK
    int revision
    text decision
    text content_snapshot
    uuid reviewer_id FK
    timestamptz decided_at
  }
  destinations {
    uuid id PK
    text name
    text type
    text linkedin_urn UK
    text access_token_encrypted
    timestamptz token_expires_at
  }
  publishing_logs {
    uuid id PK
    uuid rewritten_post_id FK
    uuid destination_id FK
    int attempt_no
    text status
    text linkedin_post_id
    text linkedin_post_url
    timestamptz finished_at
  }
  error_logs {
    uuid id PK
    text area
    text message
    uuid user_id FK
  }
```

The full definition is in [schema.sql](../backend/src/database/schema.sql).

## 7. Decisions worth explaining

| Decision | Reason |
|---|---|
| The server signs users in with Supabase Auth and then sets its own cookie | Supabase keeps the passwords, while tokens never reach browser JavaScript |
| PGlite when there is no `DATABASE_URL` | It is real PostgreSQL, so the project starts without an account and tests use the same SQL |
| Unique constraints decide about duplicates | Two requests at the same moment cannot both succeed |
| Post is claimed before it is sent | Two clicks cannot publish twice |
| Status `unknown` after a timeout | LinkedIn may have published the post, so an automatic retry could post twice |
| Row level security without policies | Closes Supabase's public API for these tables. The server connects as owner |
