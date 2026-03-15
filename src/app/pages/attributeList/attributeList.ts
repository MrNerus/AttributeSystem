import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Actions, GridColumnSchema, GridComponent} from "../../components/gridComponent/gridComponent";
import { AttributeTag } from '../../interfaces/attributeInterface';
import { catchError, Observable, of } from 'rxjs';
import { AttrubuteService } from '../attrubuteService';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

@Component({
  selector: 'app-attribute-list',
  imports: [GridComponent],
  templateUrl: './attributeList.html',
  styleUrl: './attributeList.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttributeList {
  private attributeTagService = inject(AttrubuteService);
  private router = inject(Router);

  private attributeTags = toSignal(
    this.attributeTagService.getAttributeTags().pipe(
      catchError(error => {
        console.error('Error loading attribute tags:', error);
        return of([]);
      })
    ),
    { initialValue: [] }
  );

  columns: GridColumnSchema[] = [
    { key: 'attributeTagId', label: 'Id', type: 'textbox', width: '200px'},
    { key: 'attributeType', label: 'Attribute Type', type: 'textbox', width: '200px'},
    { key: 'applyTo', label: 'Apply To', type: 'textbox', width: '200px'},
    { key: 'tagName', label: 'Tag', type: 'textbox', width: '200px'},
  ];
  
  values = computed<AttributeTag[]>(() => {
    const tags = this.attributeTags();
    return tags;
  });
  
  readonlyConfig = {
    isDisplayTable: true,
  };
  
  actions: Actions[] = [
    { label: 'Edit', icon: 'edit', actionId: 'edit' },
    { label: 'Delete', icon: 'delete', actionId: 'delete' },
    { label: 'Assign Attribute', icon: 'settings', actionId: 'attributeMaster' },
  ];

  handleAction(event: { action: string, row?: any }) {
    if (event.action === 'attributeMaster') {
      this.router.navigate(['/attribute-master/configure', event.row.attributeTagId]);
    }
    else if (event.action === 'edit') {
      this.router.navigate(['/attribute-master/edit', event.row.attributeTagId]);
    } else {
      console.log(`Action ${event.action} on: `, event.row);
    }
  }
}
