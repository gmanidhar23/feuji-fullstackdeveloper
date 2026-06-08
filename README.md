# Healthcare Connector Platform
> Smart bidirectional authorization platform using AI and FHIR R4 standards

## Architecture

```
┌─────────────────────┐         ┌──────────────────────────┐
│   Angular 17 (SPA)  │  REST   │  Spring Boot 3 (Java 17) │
│   Port: 4200        │◄───────►│  Port: 8080              │
│                     │  JSON   │                          │
│  • Dashboard        │         │  • REST API              │
│  • Request Form     │         │  • JPA / H2 / PostgreSQL │
│  • Request List     │         │  • AI Copilot Service    │
│  • Payer Review     │         │  • FHIR Validation       │
└─────────────────────┘         │  • Notification Service  │
                                └──────────────────────────┘
```

## Backend Setup (Java / Spring Boot)

### Prerequisites
- Java 17+
- Maven 3.8+

### File Structure
```
src/main/java/com/healthcare/connector/
├── HealthcareConnectorApplication.java
├── model/
│   └── AuthorizationRequest.java
├── repository/
│   └── AuthorizationRequestRepository.java
├── service/
│   ├── AuthorizationRequestService.java
│   ├── AICopilotService.java
│   └── NotificationService.java
└── controller/
    └── AuthorizationRequestController.java

src/main/resources/
└── application.properties
```

### Run
```bash
cd backend
mvn spring-boot:run
```

API available at: http://localhost:8080/api/v1/authorizations
H2 Console: http://localhost:8080/h2-console

### Key Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/v1/authorizations | Create request |
| GET | /api/v1/authorizations | Get all requests |
| GET | /api/v1/authorizations/{id} | Get by ID |
| PUT | /api/v1/authorizations/{id} | Update request |
| POST | /api/v1/authorizations/{id}/submit | Submit for review |
| POST | /api/v1/authorizations/{id}/approve | Approve (payer) |
| POST | /api/v1/authorizations/{id}/reject | Reject (payer) |
| POST | /api/v1/authorizations/{id}/ai-review | Run AI Copilot |
| GET | /api/v1/authorizations/dashboard/stats | Dashboard stats |
| GET | /api/v1/authorizations/pending | Pending requests |

---

## Frontend Setup (Angular 17)

### Prerequisites
- Node.js 18+
- Angular CLI 17+: `npm install -g @angular/cli`

### Create Project
```bash
ng new healthcare-connector-ui \
  --standalone \
  --routing \
  --style=css

cd healthcare-connector-ui
```

### Install Dependencies
```bash
npm install
```

### Copy Files
Copy all frontend files into `src/app/`:
- `app.component.ts`
- `authorization-request.model.ts`
- `authorization.service.ts`
- `dashboard.component.ts`
- `request-form.component.ts`
- `request-list.component.ts`
- `payer-review.component.ts`

Copy `main.ts` → `src/main.ts`
Copy `styles.css` → `src/styles.css`

### Update `src/app/app.routes.ts`
```typescript
import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { RequestFormComponent } from './request-form.component';
import { RequestListComponent } from './request-list.component';
import { PayerReviewComponent } from './payer-review.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'requests', component: RequestListComponent },
  { path: 'requests/new', component: RequestFormComponent },
  { path: 'requests/:id', component: RequestFormComponent },
  { path: 'requests/:id/edit', component: RequestFormComponent },
  { path: 'payer-review', component: PayerReviewComponent },
];
```

### Update `src/index.html` — add fonts in `<head>`
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet">
```

### Run
```bash
ng serve
```

App available at: http://localhost:4200

---

## Features Implemented

### Provider Module
- Create authorization requests with patient, provider, and payer info
- FHIR R4 compliant fields (ICD-10, CPT codes)
- Save as draft or submit directly
- Real-time AI Copilot review with approval scoring

### AI Copilot
- Validates ICD-10 diagnosis codes
- Validates CPT procedure codes
- Checks clinical notes completeness
- Service-type specific recommendations
- FHIR R4 compliance hints
- Approval likelihood score (0–100%)

### Payer Module
- Pending request queue
- Side-by-side clinical detail view
- One-click approve or reject with reason
- AI recommendations visible during review

### Status Tracking
- Draft → Pending Review → Approved/Rejected/Requires Info
- Full status filtering and search in request list
- Dashboard stats by status

### Notifications
- Submission and status-change notifications (logged; integrate email/SMS in production)

---

## Production Upgrade Checklist
- [ ] Switch `application.properties` to PostgreSQL
- [ ] Add Spring Security + JWT authentication
- [ ] Integrate real LLM (OpenAI/Anthropic) into `AICopilotService`
- [ ] Implement email/SMS in `NotificationService` (JavaMail/Twilio)
- [ ] Add actual FHIR R4 CoverageEligibilityRequest resource serialization
- [ ] Add unit + integration tests
- [ ] Containerize with Docker Compose
