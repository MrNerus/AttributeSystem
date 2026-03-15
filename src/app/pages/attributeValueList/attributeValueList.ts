import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InputProp, InputComponent } from '../../elements/input/input';
import { Actions, GridColumnSchema, GridComponent} from "../../components/gridComponent/gridComponent";
import { AttributeProperty, AttributeValue } from '../../interfaces/attributeInterface';
import { AttrubuteService } from '../attrubuteService';
import Swal from 'sweetalert2';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';


@Component({
  selector: 'app-attribute-value',
  imports: [InputComponent, GridComponent],
  templateUrl: './attributeValueList.html',
  styleUrl: './attributeValueList.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttributeValueList { 
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private attributeService = inject(AttrubuteService);

  attributeId: string = '';

  ngOnInit() {
    this.route.params.subscribe(params => {
          this.attributeId = params['id'];
        }
    );

    this.attributeService.getAttributeName(this.attributeId).subscribe({
      next: (atbName) => {
        this.attributeName.set(atbName);
        
        if (atbName.parentAttributeId !== null) {
          this.attributeService.getAttributeValues(atbName.parentAttributeId!).subscribe({
            next: (parentAttributeValues) => {
              this.parentAttributeValues.set(parentAttributeValues);
            },
            error: (error) => {
              console.error("Error getting parent attribute values: ", error);
            }
          });
        }
      },
      error: (error) => {
        console.error("Error getting attribute name: ", error);
      }
    });

    this.attributeService.getAttributeValues(this.attributeId).subscribe({
      next: (attributeValues) => {
        this.attributeValues.set(attributeValues);
      },
      error: (error) => {
        console.error("Error getting attribute values: ", error);
      }
    });
  }

  private attributeValues = signal<AttributeValue[]>([]);
  attributeName = signal<AttributeProperty | null>(null);
  editingAttributeValue: AttributeValue | null = null;
  parentAttributeValues = signal<AttributeValue[]>([]);
  
  attributeValueForm = new FormGroup({  
    attributeValue: new FormControl<string>('', [Validators.required, Validators.pattern(/^[a-zA-Z0-9 ]*$/), Validators.minLength(1)]),
    parentAttributeValueId: new FormControl<string | null>(null),
  });
  
  formIsInvalid = this.attributeValueForm.statusChanges.pipe(
    map(status => status === 'VALID' ? false : true) 
  );

  disableSave = toSignal(this.formIsInvalid, { 
    initialValue: this.attributeValueForm.invalid 
  });

  attributeValueConfig: InputProp = {
    type: 'textbox',
    formgroup: this.attributeValueForm,
    controlName: 'attributeValue',
    label: 'Attribute Value',
  };

  parentAttributeValueIdConfig = computed(() => {
    return {
      type: 'dropdown',
      formgroup: this.attributeValueForm,
      controlName: 'parentAttributeValueId',
      label: 'Parent Attribute Value',
      options: this.parentAttributeValues()
        ? this.parentAttributeValues()
          .map((value) => ({ label: value.attributeValue, value: value.attributeValueId }))
        : [],
    } as InputProp;
  });

  attributeValueIdConfig: InputProp = {
    type: 'textbox',
    formgroup: this.attributeValueForm,
    controlName: 'attributeValueId',
    label: 'Attribute Value ID',
  };

  saveAttributeValueConfig = computed<InputProp>(() => {
    return {
    type: 'button',
    formgroup: this.attributeValueForm,
    controlName: 'saveAttributeValue',
    label: 'Save',
    disabled: this.disableSave(),
  };
  });




  columns = computed<GridColumnSchema[]>(() => {
    let columns: GridColumnSchema[] = [
      { key: 'attributeValue', label: 'Attribute Value', type: 'textbox', width: '200px'},
    ];
    if (this.attributeName()?.parentAttributeId !== null) {
      columns.push({ key: 'parentAttributeValue', label: 'Parent Attribute Value', type: 'textbox', width: '200px'});
    }
    return columns;
});
      
  values = computed<AttributeValue[]>(() => {
    const tags = this.attributeValues();
    return tags;
  });
      
  readonlyConfig = {
    isDisplayTable: true,
  };
      
  actions: Actions[] = [
    { label: 'Edit', icon: 'edit', actionId: 'edit' },
    { label: 'Delete', icon: 'delete', actionId: 'delete' },
  ];

  saveAttributeValueConfigClicked() {
    const attributeValue = this.attributeValueForm.get('attributeValue')!.value;
    
    if (attributeValue === null || attributeValue === '') {
      console.error("Attribute value is required");
      return;
    }

    const payload: AttributeValue = {
      attributeId: this.attributeId,
      attributeValueId: this.editingAttributeValue?.attributeValueId || null,
      attributeValue: attributeValue,
      parentAttributeValueId: this.attributeValueForm.get('parentAttributeValueId')!.value,
    };
    console.log("Save Attribute Value Payload:", payload);  
    this.attributeService.saveAttributeValue(payload).subscribe({
      next: () => {
        this.attributeValueForm.reset();
        this.editingAttributeValue = null;
        this.refreshAttributeValues();
      },
      error: (error) => {
        console.error("Error saving attribute value: ", error);
      }
    });
  }

  handleAction(event: { action: string, row?: any }) {
    if(event.action === 'edit') {
      this.attributeValueForm.reset();
      this.editingAttributeValue = event.row;
      this.attributeValueForm.get('attributeValue')?.setValue(event.row.attributeValue);
      this.attributeValueForm.get('parentAttributeValueId')?.setValue(event.row.parentAttributeValueId);
    }
    else if(event.action === 'delete') {
      this.editingAttributeValue = null;
      this.attributeValueForm.reset();
      this.attributeService.deleteAttributeValue(event.row.attributeValueId).subscribe({
        next: () => {
          this.refreshAttributeValues();
        },
        error: (error) => {
          console.error("Error deleting attribute value: ", error);
        }
      });
    }
  }

  refreshAttributeValues() {
    this.attributeService.getAttributeValues(this.attributeId).subscribe((attributeValues) => {
      this.attributeValues.set(attributeValues);
    });
  }
        



}
