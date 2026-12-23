# Software Requirement Specification

## 1. Introduction

**Purpose.** This document describes what the Redraft platform must do and how each requirement is met.

**Scope.** A web application that manages LinkedIn source pages, stores permitted posts, creates original versions with AI, and publishes approved posts to an authorized LinkedIn account.

**Users**

| Role | Can do |
|---|---|
| Guest | See the home page and sign in |
| Content manager | Add posts, create drafts, edit drafts, see sources, calendar and history |
| Administrator | Everything above, and manage sources, users and destinations, run the collection, approve, reject, publish, schedule, and see the error log |

## 2. Functional requirements

| ID | Requirement | How it works | Tests |
|---|---|---|---|
| FR-1 | Secure sign in, sign out and roles | Supabase Auth or a bcrypt hash. The session is a signed cookie that JavaScript cannot read | TC-01 to 07, 38, UI-01 to 07 |
| FR-2 | Add, edit, enable and disable sources | Page links are normalised and must be unique | TC-08 to 10 |
| FR-3 | Collect or accept posts | Official API, sample posts, or a form with permission confirmation | TC-11, 14, 16 |
| FR-4 | Detect duplicates | Unique post number from the link, and a hash of the normalised text | TC-12, 13 |
| FR-5 | AI rewriting that keeps facts | Instructions forbid invented facts, and the reviewer sees copied text and new numbers | TC-18, 19, 27, 39, 40 |
| FR-6 | Suggest hashtags | Part of the AI answer, cleaned by the server | TC-18, 20, 39 |
| FR-7 | Edit drafts | A revision number stops one person overwriting another | TC-20, 21, 26 |
| FR-8 | Approve or reject, record who and when | Stored with the exact text. A database trigger blocks changes | TC-22 to 25 |
| FR-9 | Publish only approved posts | Status, approval of this revision and destination are checked on the server | TC-28 to 33, 35 to 37 |
| FR-10 | Daily collection with a log | node-cron or an outside scheduler, once per day by a unique index | TC-14, 15 |
| FR-11 | Dashboard numbers | Sources, collected posts, waiting for approval and published | Checked in the browser |
| FR-12 | History and logs | Collections, approvals, publishing and errors | TC-14, 16, 40 |
| FR-13 | Scheduled publishing (optional) | Calendar and a job that runs every minute | TC-34 |

## 3. Non-functional requirements

| Area | Solution |
|---|---|
| Responsive | Works from 375 px phones to desktop. Tables turn into blocks on phones |
| Accessible | Labels on every field, keyboard use, visible focus, reduced motion |
| Security | httpOnly and sameSite cookie, bcrypt, role checks on the server, request limits, Helmet headers, SQL parameters |
| Secrets | Only in `.env`. LinkedIn tokens are encrypted with AES-256-GCM |
| Validation | Zod on every request, plus constraints in the database |
| Safe retry | A post is claimed before sending. After a timeout, a person must check LinkedIn first |
| Audit trail | Approval records cannot be changed or deleted. Every publishing attempt is kept |

## 4. Limits and assumptions

- LinkedIn does not offer an API for reading posts of pages you do not manage. Those posts are added by hand.
- Publishing to a Company Page needs LinkedIn's approval. Until then the profile or the test destination is used.
- A LinkedIn connection ends after some time and must be renewed on the Destinations screen.
- The AI can make mistakes. That is why a person has to approve every post.

## 5. Completion criteria

| Criterion in the project document | Where to show it |
|---|---|
| Log in securely | Sign in page |
| Manage several source pages | Sources |
| Submit or retrieve source content | Collected posts: Collect now, Add a post |
| Create an AI version with hashtags | Collected posts: Rewrite with AI |
| Edit, approve or reject | Review |
| Publish to an authorized destination | Review: Publish now |
| View the history | History |
