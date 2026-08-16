# Multi-Level IVR & Authentication System (Plivo Voice API)

A Node.js and Express application demonstrating an automated outbound call system with OTP authentication and a multi-level Interactive Voice Response (IVR) menu using the Plivo Voice API and Plivo XML.

---

## Features

- **Outbound Call Triggering**: Initiate automated calls using Plivo's REST API.
- **OTP Authentication Layer**: Collects 4-digit DTMF input via `<GetDigits>` and validates against a hardcoded birthdate PIN (`DDMM`). Includes failure re-prompt loops.
- **Multi-Level IVR Flow**:
  - **Level 1**: Language selection (English / Spanish).
  - **Level 2**: Dynamic prompt branching based on selected language.
- **Action Execution**:
  - **Option 1**: Hosted audio file playback using `<Play>`.
  - **Option 2**: Call forwarding to a live associate using `<Dial>`.
- **Robust Endpoint Handling**: Bypasses ngrok warning headers and handles URL formatting gracefully.

---

## Prerequisites

- [Node.js](https://nodejs.org/) (v16+ recommended)
- [ngrok](https://ngrok.com/) (for exposing local server webhooks to Plivo)
- Active Plivo Account Credentials

---

## Configuration & Credentials

The application uses the following pre-configured credentials provided for the technical assignment[cite: 1]:

| Parameter | Value |
| :--- | :--- |
| **Auth ID** | `MAMTAWMGI0MZCTNTYZZS` |
| **Auth Token** | `M2Y2MzllMWEtOGU5Ny00YzYxLWFkNzItZmE5ZmNl` |
| **Plivo Source Number** | `+918035454161` |
| **Live Associate Number** | `02264236412` |

---

## Setup & Installation Instructions

### 1. Clone & Install Dependencies

```bash
git clone <your-repository-url>
cd plivo
npm install