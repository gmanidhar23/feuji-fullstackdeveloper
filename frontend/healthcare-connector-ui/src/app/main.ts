// app.routes.ts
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

// ─────────────────────────────────────────────────────────────────────────────

// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
  ]
}).catch(err => console.error(err));

// ─────────────────────────────────────────────────────────────────────────────

// angular.json — relevant excerpt
// Run: ng new healthcare-connector-ui --standalone --routing --style=css
// Then copy component files into src/app/
// Add to index.html <head>:
// <link rel="preconnect" href="https://fonts.googleapis.com">
// <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono&display=swap" rel="stylesheet">
