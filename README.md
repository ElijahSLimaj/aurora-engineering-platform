# AuroraLink

AuroraLink is an innovative contractor platform designed to seamlessly connect clients with vetted software engineers. The platform manages the complete workflow from engineer requests to time tracking, billing, and payments, ensuring the anonymity of engineers through a unique identification system.

## Overview

AuroraLink features a robust architecture combining modern web technologies to deliver a streamlined user experience for clients, engineers, and admin users. The project is structured into two primary parts:

**Frontend (ReactJS)**:
- Located in the `client/` folder, the frontend uses Vite as the development server.
- Integrated with the Shadcn-UI component library and Tailwind CSS for styling.
- Client-side routing is managed using `react-router-dom`.
- The frontend communicates with the backend via API endpoints prefixed with `/api/`.
- It runs on port 5173.

**Backend (Express)**:
- Located in the `server/` folder, the backend is built with Express.js and provides REST API endpoints.
- MongoDB is used as the database with Mongoose for object data modeling.
- The server listens on port 3000 and uses token-based authentication for securing API requests.

## Features

- **For Clients**: Seamless onboarding, access to pre-vetted engineers, transparent pricing, quick engineer matching, time tracking overview, and automatic billing.
- **For Engineers**: Comprehensive onboarding and vetting process, anonymous identification, time tracking, project and earnings management, and reliable payments.
- **For Admins**: Complete platform management, engineer and client vetting, request processing, contract facilitation, performance monitoring, and financial oversight.

## Getting Started

### Requirements

To run this project, you need to have the following installed on your computer:
- Node.js (v14.17.0 or higher)
- npm (v6.14.0 or higher)
- MongoDB (a running instance)

### Quickstart

To set up and run the project, follow these steps:

1. **Clone the repository**:
   ```bash
   git clone <repository_url>
   cd auroralink
   ```

2. **Install Dependencies**:
   In the project root directory, run:
   ```bash
   npm install
   ```

3. **Setup Environment Variables**:
   Create an `.env` file in the `server/` directory and populate it with your MongoDB connection string and other necessary environment variables. Example:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/auroralink
   SESSION_SECRET=your_session_secret
   ```

4. **Start the Project**:
   From the project root directory, run:
   ```bash
   npm run start
   ```
   This command will concurrently start both the frontend and backend servers.

5. **Access the Application**:
   - Frontend: Open your web browser and navigate to `http://localhost:5173`.
   - Backend: API endpoints are accessible via `http://localhost:3000/api`.

The application should now be running locally on your machine.

### License

This project is proprietary. All rights reserved.

```
Copyright (c) 2024.
```# aurora-engineering-platform
