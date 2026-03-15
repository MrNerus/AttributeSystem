import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { InputComponent, InputProp } from "../../elements/input/input";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, GridColumnSchema, GridComponent } from '../../components/gridComponent/gridComponent';
import { AttributeProperty, AttributeTag } from '../../interfaces/attributeInterface';
import { AttrubuteService } from '../attrubuteService';

@Component({
  selector: 'app-attribute-master',
  imports: [InputComponent, GridComponent],
  templateUrl: './attributeMasterComponent.html',
  styleUrl: './attributeMasterComponent.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttributeMasterComponent {
  private attributeService = inject(AttrubuteService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  
  constructor() {
    effect(() => {
      const type = this.inputType();
      const constraintControl = this.attributeNameForm.get('constraintMode');
      const regexControl = this.attributeNameForm.get('regex');
      const parentAttributeControl = this.attributeNameForm.get('parentAttributeId');
      if (type === 'text' || type === 'number') {
        constraintControl?.enable({ emitEvent: false });
      }
      else {
        constraintControl?.disable({ emitEvent: false });
        constraintControl?.setValue(null, { emitEvent: false });
      }
      
      if (type === 'text' || type === 'number') {
        regexControl?.enable({ emitEvent: false });
      }
      else {
        regexControl?.disable({ emitEvent: false });
        regexControl?.setValue(null, { emitEvent: false });
      }

      if (type === 'list') {
        parentAttributeControl?.enable({ emitEvent: false });
      } else {
        parentAttributeControl?.disable({ emitEvent: false });
        parentAttributeControl?.setValue(null, { emitEvent: false });
      }
    });
  }
  ngOnInit() {
    this.route.params.subscribe(params => {
      this.tagId = params['id'];
    });

    this.attributeService.getAttributeNames(this.tagId).subscribe({
      next: (attributeNames) => {
        this.attributeNames.set(attributeNames);
      },
      error: (error) => {
        console.error('Error getting attribute names:', error);
      }
    });

    this.attributeService.getAttributeTag(this.tagId).subscribe({
      next: (attributeTag) => {
        this.attributeTag.set(attributeTag);
      },
      error: (error) => {
        console.error('Error getting attribute tag:', error);
      }
    });
  }

  tagId: string = '';
  attributeNames = signal<AttributeProperty[]>([]);
  editingAttribute = signal<AttributeProperty | null>(null);
  attributeTag = signal<AttributeTag | null>(null);

  

  attributeNameForm = new FormGroup({
    attributeName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(1), Validators.pattern("^[a-zA-Z0-9_-\\s]*$")] }),
    inputType: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
    regex: new FormControl<string | null>(null),
    parentAttributeId: new FormControl<string | null>(null),
    constraintMode: new FormControl<string | null>(null),
    isMandatoryInput: new FormControl<boolean>(false),
  });


  formIsInvalid = this.attributeNameForm.statusChanges.pipe(
    map(status => status === 'VALID' ? false : true) 
  );

  disableSave = toSignal(this.formIsInvalid, { 
    initialValue: this.attributeNameForm.invalid 
  });

  inputType = toSignal(
    this.attributeNameForm.get('inputType')!.valueChanges,
    { initialValue: this.attributeNameForm.get('inputType')!.value }
  );

  optionsForInputType = [
    { label: 'Choice', value: 'list' },
    { label: 'Text', value: 'text' },
    { label: 'Number', value: 'number' },
    { label: 'Toggle', value: 'toggle' },
  ]

  optionsForParentAttribute = computed(
    () => [
      ...this.attributeNames()
        .filter(attribute => attribute.attributeId !== this.editingAttribute()?.attributeId)
        .map(attribute => ({ label: attribute.attributeName, value: attribute.attributeId }))
    ]
  );

  optionsForConstraintMode = [
    { label: 'Free Form', value: 'freeForm' },
    { label: 'Scoped Unique', value: 'scopedUnique' },
    { label: 'Globally Unique', value: 'globalUnique' }
  ]

  inputTypeIsList = computed(() => this.inputType() === "list");
  inputTypeIsToggle = computed(() => this.inputType() === "toggle");

  attributeNameConfig : InputProp = {
    type: 'textbox',
    formgroup: this.attributeNameForm,
    controlName: 'attributeName',
    label: 'Attribute Name',
  };
  inputTypeConfig: InputProp = {
    type: 'dropdown',
    formgroup: this.attributeNameForm,
    controlName: 'inputType',
    label: 'Input Type',
    options: this.optionsForInputType,
  };
  regexConfig = computed<InputProp>(() => ({
    type: 'textbox',
    formgroup: this.attributeNameForm,
    controlName: 'regex',
    label: 'Regex',
    disabled: this.inputTypeIsList(),
  }));
  parentAttributeConfig = computed<InputProp>(() => ({
    type: 'dropdown',
    formgroup: this.attributeNameForm,
    controlName: 'parentAttributeId',
    label: 'Parent Attribute',
    options: this.optionsForParentAttribute(),
  }));
  constraintModeConfig = computed<InputProp>(() => ({
    type: 'dropdown',
    formgroup: this.attributeNameForm,
    controlName: 'constraintMode',
    label: 'Constraint Mode',
    options: this.optionsForConstraintMode,
  }));
  isMandatoryInputConfig: InputProp = {
    type: 'toggle',
    formgroup: this.attributeNameForm,
    controlName: 'isMandatoryInput',
    label: 'Is Mandatory Input',
  };
  saveAttributeConfig = computed<InputProp>(() => ({
    type: 'button',
    formgroup: this.attributeNameForm,
    controlName: 'saveAttribute',
    label: "Save Attribute",
    disabled: this.disableSave(),
  }));



  columns: GridColumnSchema[] = [
    { key: 'attributeName', label: 'Name', type: 'textbox', width: '200px' },
    { key: 'inputType', label: 'Input Type', type: 'textbox', width: '120px' },
    { key: 'regex', label: 'Regex', type: 'textbox' },
    { key: 'parentAttributeName', label: 'Parent Attribute Name', type: 'textbox' },
    { key: 'constraintMode', label: 'Constraint Mode', type: 'textbox' },
    { key: 'isMandatoryInput', label: 'Is Mandatory Input', type: 'textbox' },
  ];

  values = computed(() => this.attributeNames());

  readonlyConfig = {
    isDisplayTable: true,
  };

  actions: Actions[] = [
    { label: 'Edit', icon: 'edit', actionId: 'edit' },
    { label: 'Delete', icon: 'delete', actionId: 'delete' },
    { label: 'Assign Values', icon: 'settings', actionId: 'valueMaster', condition: (row) => row.inputType === "list" }
  ];



  saveAttributeConfigClicked() {
    let payload: AttributeProperty = {
      attributeId: this.editingAttribute()?.attributeId || null,
      attributeName: this.attributeNameForm.get('attributeName')!.value,
      inputType: this.attributeNameForm.get('inputType')!.value,
      regex: this.attributeNameForm.get('regex')!.value,
      parentAttributeId: this.attributeNameForm.get('parentAttributeId')!.value,
      constraintMode: this.attributeNameForm.get('constraintMode')!.value,
      isMandatoryInput: this.attributeNameForm.get('isMandatoryInput')!.value,
      attributeTagId: this.tagId,
    }

    console.log("Save Attribute Payload:", payload);
    this.attributeService.saveAttributeName(payload).subscribe({
      next: (response) => {
        this.editingAttribute.set(null);
        this.refreshAttributeNames();
        this.attributeNameForm.reset();
      },
      error: (error) => {
        console.error('Error saving attribute name:', error);
      }
    });
  }

  handleAction(event: { action: string, row?: any }) {
    if(event.action === 'edit') {
      this.attributeNameForm.reset();
      this.editingAttribute.set(event.row);
      this.attributeNameForm.patchValue({
        attributeName: event.row.attributeName,
        inputType: event.row.inputType,
        regex: event.row.regex,
        parentAttributeId: event.row.parentAttributeId,
        constraintMode: event.row.constraintMode,
        isMandatoryInput: event.row.isMandatoryInput,
      });
    }
    else if(event.action === 'delete') {
      console.log("Delete Attribute Payload:", event.row.attributeId);
      this.attributeNameForm.reset();
      this.editingAttribute.set(null);
      this.attributeService.deleteAttributeName(event.row.attributeId).subscribe({
        next: (response) => {
          this.refreshAttributeNames();
        },
        error: (error) => {
          console.error('Error deleting attribute name:', error);
        }
      });
    }
    else if (event.action === 'valueMaster') {
      this.attributeNameForm.reset();
      this.editingAttribute.set(null);
      console.log("Value Master Route:", event.row.attributeId);
      this.router.navigate(['attribute-master/value-master', event.row.attributeId]);
    }
  }

  refreshAttributeNames() {
    this.attributeService.getAttributeNames(this.tagId).subscribe({
      next: (attributeNames) => {
        this.attributeNames.set(attributeNames);
      },
      error: (error) => {
        console.error('Error getting attribute names:', error);
      }
    });
  }
}
