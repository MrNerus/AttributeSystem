import { Routes } from '@angular/router';
import { AttributeMasterComponent } from './pages/attributeMasterComponent/attributeMasterComponent';

export const routes: Routes = [
    { path: 'attribute-master', component: AttributeMasterComponent, data: {mode: 'add'} },
    { path: 'attribute-master/edit/:id', component: AttributeMasterComponent, data: { mode: 'edit' } },
    { path: '', redirectTo: 'attribute-master', pathMatch: 'full' },
];
