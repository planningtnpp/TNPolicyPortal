import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { LoginComponent } from './components/auth/login.component';
import { ToastModule } from 'primeng/toast';
import { StatsService } from './services/stats.service';
import { FooterContentComponent } from './components/footer-content/footer-content.component';

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, FooterComponent, RouterOutlet,FooterContentComponent, LoginComponent, ToastModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  standalone: true
})
export class App {
  constructor(private statsService: StatsService) {}
}