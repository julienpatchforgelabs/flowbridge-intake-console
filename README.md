# Flowbridge Intake Console

Flowbridge Intake Console is an internal workspace for teams that need to capture, validate, and route incoming service requests. It keeps intake, connector status, and event history in one place.

## Features

- Capture new requests from a simple intake form
- Validate payloads and score incoming work
- Review recent events and connector failures
- Test the webhook endpoint from the payload lab
- Adjust routing settings for CRM, Slack, and email
- Keep recent requests visible for the operations team

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Next.js API routes

## Run locally

```bash
npm install
npm run dev
```

## Possible real client version

- Persist requests and logs in a real database
- Connect CRM sync to HubSpot or Pipedrive
- Add user roles and assignment rules
- Send real Slack and email notifications
- Add saved views for operations and account teams
