import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-name">HealthConnect</span>
            <span class="brand-tag">FHIR • AI Powered</span>
          </div>
        </div>

        <nav class="nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Dashboard
          </a>
          <a routerLink="/requests/new" routerLinkActive="active" class="nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            New Request
          </a>
          <a routerLink="/requests" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" class="nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            All Requests
          </a>
          <a routerLink="/payer-review" routerLinkActive="active" class="nav-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Payer Review
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="user-badge">
            <div class="user-avatar">DR</div>
            <div class="user-info">
              <span class="user-name">Dr. Provider</span>
              <span class="user-role">Provider Portal</span>
            </div>
          </div>
        </div>
      </aside>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; height: 100vh; }

    .app-shell {
      display: flex;
      height: 100vh;
      background: #f0f4f8;
      font-family: 'DM Sans', sans-serif;
    }

    .sidebar {
      width: 260px;
      background: #0a1628;
      display: flex;
      flex-direction: column;
      padding: 0;
      flex-shrink: 0;
      border-right: 1px solid rgba(255,255,255,0.06);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 24px 20px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }

    .brand-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #00d4aa, #0099ff);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .brand-icon svg { width: 20px; height: 20px; color: white; }

    .brand-name { display: block; font-size: 15px; font-weight: 700; color: #fff; letter-spacing: -0.3px; }
    .brand-tag { display: block; font-size: 10px; color: #00d4aa; letter-spacing: 0.5px; text-transform: uppercase; font-weight: 500; }

    .nav {
      flex: 1;
      padding: 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      color: rgba(255,255,255,0.55);
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 500;
      transition: all 0.15s ease;
    }

    .nav-item svg { width: 17px; height: 17px; flex-shrink: 0; }

    .nav-item:hover { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.85); }

    .nav-item.active {
      background: rgba(0, 212, 170, 0.12);
      color: #00d4aa;
    }

    .sidebar-footer {
      padding: 16px 12px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }

    .user-badge { display: flex; align-items: center; gap: 10px; }

    .user-avatar {
      width: 34px; height: 34px;
      background: linear-gradient(135deg, #0099ff, #00d4aa);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; color: white;
    }

    .user-name { display: block; font-size: 13px; font-weight: 600; color: #fff; }
    .user-role { display: block; font-size: 11px; color: rgba(255,255,255,0.4); }

    .main-content {
      flex: 1;
      overflow-y: auto;
      min-width: 0;
    }
  `]
})
export class AppComponent {}
