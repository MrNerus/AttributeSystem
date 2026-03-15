import { Routes } from '@angular/router';
import { AttributeMasterComponent } from './pages/attributeMasterComponent/attributeMasterComponent';
import { AttributeList } from './pages/attributeList/attributeList';
import { AttributeValueList } from './pages/attributeValueList/attributeValueList';
import { AttributeTagComponent } from './pages/attributeTag/attributeTag';

export const routes: Routes = [
    { path: 'attributes', component: AttributeList },
    { path: 'attribute-master', component: AttributeTagComponent, data: {mode: 'add'} },
    { path: 'attribute-master/edit/:id', component: AttributeTagComponent, data: { mode: 'edit' } },
    { path: 'attribute-master/configure/:id', component: AttributeMasterComponent, data: { mode: 'configure' } },
    { path: 'attribute-master/value-master/:id', component: AttributeValueList, data: { mode: 'configure' } },
    { path: '', redirectTo: 'attributes', pathMatch: 'full' },
];
