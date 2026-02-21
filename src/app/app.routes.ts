import { Routes } from '@angular/router';
import { SectionComponent } from './components/section/section.component';
import { BestPracticesComponent } from './components/best-practices/best-practices.component';
import { AdminConsoleComponent } from './components/admin-console/admin-console.component';
import { ChartComponent } from './components/chart/chart.component';
import { IndividualPracticeComponent } from './components/individual-practice/individual-practice.component';
import { IndividualPolicyComponent } from './components/individual-policy/individual-policy.component';
import { AuthGuard } from './guards/auth.guard';
import { PoliciesComponent } from './components/policies/policies.component';
import { DataComponent } from './components/data/data.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AboutUsComponent } from './components/about-us/about-us.component';
import { SectorIndividualPageComponent } from './components/sector-individual-page/sector-individual-page.component';
import { CustomgoogleformComponent } from './customgoogleform/customgoogleform';
import { DynamicgoogleformComponent } from './dynamicgoogleform/dynamicgoogleform';

export const routes: Routes = [
	{ path: '', redirectTo: '/home', pathMatch: 'full' },
	{ path: 'home', component: SectionComponent },
	{ path: 'about-us', component: AboutUsComponent },
	{ path: 'best-practices', component: BestPracticesComponent },
	{ path: 'data', component: DataComponent },
	{ path: 'individual-practice', component: IndividualPracticeComponent },
	{ path: 'individual-policy', component: IndividualPolicyComponent },
	{ path: 'sector/:sectorName', component: SectorIndividualPageComponent },
	{ path: 'charts', component: ChartComponent },
	{ path: 'admin', component: AdminConsoleComponent, canActivate: [AuthGuard] },
	{ path: 'policies', component: PoliciesComponent },
	{ path: 'dashboard', component: DashboardComponent },
	{ path: 'customgoogleform', component: DynamicgoogleformComponent }

];
