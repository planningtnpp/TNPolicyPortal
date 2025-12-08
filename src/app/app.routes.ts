import { Routes } from '@angular/router';
import { SectionComponent } from './components/section/section.component';
import { BestPracticesComponent } from './components/best-practices/best-practices.component';
import { ExploreSectorComponent } from './components/explore-sector/explore-sector.component';
import { AnalyticsComponent } from './components/analytics/analytics.component';
import { AdminConsoleComponent } from './components/admin-console/admin-console.component';
import { SectorDetailComponent } from './components/sector-detail/sector-detail.component';
import { GraphContainerComponent } from './components/graph-container/graph-container.component';
import { ChartComponent } from './components/chart/chart.component';

export const routes: Routes = [
	{ path: '', redirectTo: '/home', pathMatch: 'full' },
	{ path: 'home', component: SectionComponent },
	{ path: 'best-practices', component: BestPracticesComponent },
	{ path: 'explore', component: ExploreSectorComponent },
	{ path: 'analytics', component: AnalyticsComponent },
	{ path: 'graphs', component: GraphContainerComponent },
	{ path: 'charts', component: ChartComponent },
	{ path: 'dashboard/:sector', component: SectorDetailComponent },
	{ path: 'admin', component: AdminConsoleComponent }
];
