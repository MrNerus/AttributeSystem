import { Routes } from '@angular/router';
import { AttributeMasterComponent } from './pages/attributeMasterComponent/attributeMasterComponent';
import { AttributeList } from './pages/attributeList/attributeList';

export const routes: Routes = [
    { path: 'attributes', component: AttributeList },
    { path: 'attribute-master', component: AttributeMasterComponent, data: {mode: 'add'} },
    { path: 'attribute-master/edit/:id', component: AttributeMasterComponent, data: { mode: 'edit' } },
    { path: 'attribute-master/configure/:id', component: AttributeMasterComponent, data: { mode: 'configure' } },
    { path: '', redirectTo: 'attributes', pathMatch: 'full' },
];
