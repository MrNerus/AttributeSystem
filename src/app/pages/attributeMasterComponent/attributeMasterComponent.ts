import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { InputComponent, InputProp } from "../../elements/input/input";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, GridColumnSchema, GridComponent } from '../../components/gridComponent/gridComponent';

@Component({
  selector: 'app-attribute-master',
  imports: [InputComponent, GridComponent],
  templateUrl: './attributeMasterComponent.html',
  styleUrl: './attributeMasterComponent.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttributeMasterComponent {
  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {
    effect(() => {
      const attributeType = this.attributeType();
      const applyToControl = this.tagForm.get('applyTo');

      applyToControl?.reset();
      
      if (this.isTransaction()) {
        applyToControl?.disable();
      } else {
        applyToControl?.enable();
      }

      this.attributeNameForm.reset();
    });

    // Effect to handle enabling/disabling form controls based on input type
    effect(() => {
      const isList = this.inputTypeIsList();
      const isToggle = this.inputTypeIsToggle();
      const regexControl = this.attributeNameForm.get('regex');
      const parentControl = this.attributeNameForm.get('parentAttribute');
      const constraintControl = this.attributeNameForm.get('constraintMode');

      // Handle regex control
      if (isList || isToggle) {
        regexControl?.disable();
        regexControl?.setValue(''); // Clear value when disabled
      } else {
        regexControl?.enable();
      }

      // Handle parent attribute control (only enabled for list type)
      if (isList) {
        parentControl?.enable();
      } else {
        parentControl?.disable();
        parentControl?.setValue(''); // Clear value when disabled
      }

      // Handle constraint mode control
      if (isList || isToggle) {
        constraintControl?.disable();
        constraintControl?.setValue(''); // Clear value when disabled
      } else {
        constraintControl?.enable();
      }

      if(this.isConfigurationMode) {
        this.tagForm.disable();
      }
    });
  }

  ngOnInit() {
    this.route.data.subscribe(data => {
      this.isEditMode = data['mode'] === 'edit';
      this.isConfigurationMode = data['mode'] === 'configure';
      
      if (this.isEditMode || this.isConfigurationMode) {
        this.route.params.subscribe(params => {
          this.tagId = params['id'];
        });
      }
    });
  }

  isEditMode: boolean = false;
  isConfigurationMode: boolean = false;
  tagId: string = '';
  
  // Define forms
  tagForm = new FormGroup({
    attributeTagId: new FormControl<string | null>(null),
    attributeType: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
    applyTo: new FormControl<string>('', { validators: Validators.required }),
    tagName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(1), Validators.pattern("^[a-zA-Z0-9_-\s]*$")] }),
  });
  attributeNameForm = new FormGroup({
    attributeId: new FormControl<string | null>(null),
    attributeName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(1), Validators.pattern("^[a-zA-Z0-9_-\s]*$")] }),
    inputType: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
    regex: new FormControl<string | null>(null),
    parentAttribute: new FormControl<string | null>(null),
    constraintMode: new FormControl<string | null>(null),
    isMandatoryInput: new FormControl<boolean>(false)
  });

  // Define signals
  attributeType = toSignal(
    this.tagForm.get('attributeType')!.valueChanges,
    { initialValue: this.tagForm.get('attributeType')!.value }
  );
  inputType = toSignal(
    this.attributeNameForm.get('inputType')!.valueChanges,
    { initialValue: this.attributeNameForm.get('inputType')!.value }
  );
  tagFormValid = toSignal(
    this.tagForm.statusChanges.pipe(startWith(this.tagForm.status)),
    { initialValue: this.tagForm.status }
  );
  attributeNameValid = toSignal(
    this.attributeNameForm.statusChanges.pipe(startWith(this.attributeNameForm.status)),
    { initialValue: this.attributeNameForm.status }
  );

  // Define Chain
  optionsForAttributeType = [
    { label: 'Document', value: 'document' },
    { label: 'Master', value: 'master' },
    { label: 'Transaction', value: 'transaction' }
  ];

  optionsForApplyTo = computed(() => {
    const attributeType = this.attributeType();
    if (attributeType === 'document') {
      return [
        { label: 'TI', value: 'TI' },
        { label: 'SI', value: 'SI' },
        { label: 'CN', value: 'CN' },
        { label: 'PI', value: 'PI' },
        { label: 'DN', value: 'DN' },
      ];
    } else if (attributeType === 'master') {
      return [
        { label: 'Customer Master', value: 'customerMaster' },
        { label: 'Vendor Master', value: 'vendorMaster' },
        { label: 'Product Master', value: 'productMaster' }
      ];
    } else {
      return [];
    }
  });

  optionsForInputType = [
    { label: 'Choice', value: 'list' },
    { label: 'Text', value: 'text' },
    { label: 'Number', value: 'number' },
    { label: 'Toggle', value: 'toggle' },
  ]

  optionsForParentAttribute = [ // Somehow need to call api
    { label: '', value: null },
    { label: 'Parent 1', value: 'parent1' },
    { label: 'Parent 2', value: 'parent2' },
    { label: 'Parent 3', value: 'parent3' },
    { label: 'Parent 4', value: 'parent4' },
  ]

  optionsForConstraintMode = [
    { label: 'Free Form', value: 'freeForm' },
    { label: 'Scoped Unique', value: 'scopedUnique' },
    { label: 'Globally Unique', value: 'globalUnique' }
  ]

  disableSave = computed(() => this.tagFormValid() !== 'VALID' || this.isConfigurationMode);
  isTransaction = computed(() => this.attributeType() === 'transaction');
  attributeTagIdConfig: InputProp = {
    type: 'textbox',
    formgroup: this.tagForm,
    controlName: 'attributeTagId',
    label: 'Attribute Tag ID',
  };
  
  attributeTypeConfig: InputProp = {
    type: 'dropdown',
    formgroup: this.tagForm,
    controlName: 'attributeType',
    label: 'Attribute Type',
    options: this.optionsForAttributeType,
  };

  applyToConfig = computed<InputProp>(() => ({
    type: 'dropdown',
    formgroup: this.tagForm,
    controlName: 'applyTo',
    label: 'Apply To',
    options: this.optionsForApplyTo(),
  }));
  
  tagNameConfig: InputProp = {
    type: 'textbox',
    formgroup: this.tagForm,
    controlName: 'tagName',
    label: 'Tag Name',
  };
  
  saveTagConfig = computed<InputProp>(() => ({
    type: 'button',
    formgroup: this.tagForm,
    controlName: 'saveTag',
    label: "Save Tag",
    disabled: this.disableSave(),
  }));

  inputTypeIsList = computed(() => {console.log('inputTypeIsList', this.inputType(), this.inputType() === "list"); return this.inputType() === "list"});
  inputTypeIsToggle = computed(() => this.inputType() === "toggle");
  disableSaveAttribute = computed(() => this.attributeNameValid() !== 'VALID' || !this.isConfigurationMode);

  attributeIdConfig : InputProp = {
    type: 'textbox',
    formgroup: this.attributeNameForm,
    controlName: 'attributeId',
    label: 'Attribute ID',
  };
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
  }));
  parentAttributeConfig = computed<InputProp>(() => ({
    type: 'dropdown',
    formgroup: this.attributeNameForm,
    controlName: 'parentAttribute',
    label: 'Parent Attribute Name',
    options: this.optionsForParentAttribute,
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
    disabled: this.disableSaveAttribute(),
  }));



  columns: GridColumnSchema[] = [
    { key: 'attributeName', label: 'Name', type: 'textbox', width: '200px' },
    { key: 'inputType', label: 'Input Type', type: 'textbox', width: '120px' },
    { key: 'regex', label: 'Regex', type: 'textbox' },
    { key: 'parentAttribute', label: 'Parent Attribute Name', type: 'textbox' },
    { key: 'constraintMode', label: 'Constraint Mode', type: 'textbox' },
    { key: 'isMandatoryInput', label: 'Is Mandatory Input', type: 'textbox' },
  ];

  values = [
    { attributeName: 'Brand', inputType: 'text', regex: null, parentAttribute: null, constraintMode: null, isMandatoryInput: true, attributeId: "AN1" },
    { attributeName: 'Color', inputType: 'text', regex: null, parentAttribute: "AN1", constraintMode: null, isMandatoryInput: true, attributeId: "AN2" }
  ];

  readonlyConfig = {
    rows: [-1], // -1 means all rows are readonly
    cells: [{ row: 0, key: 'age' }]
  };

  actions: Actions[] = [
    { label: 'Edit', icon: 'edit', actionId: 'edit' },
    { label: 'Delete', icon: 'delete', actionId: 'delete' },
    { label: 'Assign Values', icon: 'settings', actionId: 'valueMaster'}
  ];

  saveTagConfigClicked() {
    let payload = {
      attributeTagId: this.tagForm.get('attributeTagId')!.value,
      attributeType: this.tagForm.get('attributeType')!.value,
      applyTo: this.tagForm.get('applyTo')!.value,
      tagName: this.tagForm.get('tagName')!.value,
    }

    console.log("Assume this gets saved:", payload);
    // send to api, redirect to edit mode
  }

  saveAttributeConfigClicked() {
    let payload = {
      attributeId: this.attributeNameForm.get('attributeId')!.value,
      attributeName: this.attributeNameForm.get('attributeName')!.value,
      inputType: this.attributeNameForm.get('inputType')!.value,
      regex: this.attributeNameForm.get('regex')!.value,
      parentAttribute: this.attributeNameForm.get('parentAttribute')!.value,
      constraintMode: this.attributeNameForm.get('constraintMode')!.value,
      isMandatoryInput: this.attributeNameForm.get('isMandatoryInput')!.value,
    }

    console.log("Assume this gets saved: ", payload);
    // BackendIntegrationTask: send to api, refresh the grid
    this.attributeNameForm.reset();
  }

  handleAction(event: { action: string, row?: any }) {
    if(event.action === 'edit') {
      this.attributeNameForm.reset();
      this.attributeNameForm.get('attributeId')?.setValue(event.row.attributeId);
      this.attributeNameForm.get('attributeName')?.setValue(event.row.attributeName);
      this.attributeNameForm.get('inputType')?.setValue(event.row.inputType);
      this.attributeNameForm.get('regex')?.setValue(event.row.regex);
      this.attributeNameForm.get('parentAttribute')?.setValue(event.row.parentAttribute);
      this.attributeNameForm.get('constraintMode')?.setValue(event.row.constraintMode);
      this.attributeNameForm.get('isMandatoryInput')?.setValue(event.row.isMandatoryInput);
    }
    else if(event.action === 'delete') {
      console.log("Assume this gets deleted: ", event.row);
      // BackendIntegrationTask: call api, refresh datagrid instead of following
      this.values = this.values.filter((row) => row.attributeId !== event.row.attributeId);
    }
    else if (event.action === 'valueMaster') {
      console.log(`Assume Value Master Page opens for ${event.row?.attributeId}.`, event.row);
    }
  }
}
