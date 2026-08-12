# Project documentation

## Overview

BizProposalGen is a React/Vite application with a Hono/Node server, TypeScript, Drizzle-oriented data access, and Zod validation. The existing README describes an Arabic chat-oriented interface with RTL support, animated visual effects, voice interaction, and message/user API routes.

## Local setup

Install Node.js 18 or newer and run `npm install`. Use the development command defined by the current project configuration. Because the package manifest currently exposes only a placeholder test script, verify the local Vite/Hono start command in the source and deployment configuration before documenting it as a release command.

## Main areas

`client/` contains the browser application, `server/` contains API and storage code, and `shared/` contains shared schemas. Keep runtime configuration outside source control.

## API and deployment notes

Validate all request payloads at the server boundary, configure CORS for known origins, protect sessions and secrets, and document the final API contract as routes stabilize.
