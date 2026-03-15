import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { map, startWith } from 'rxjs';
import { InputProp, InputComponent } from '../../elements/input/input';
import { AttrubuteService } from '../attrubuteService';
import { ActivatedRoute, Router } from '@angular/router';
import { AttributeTag } from '../../interfaces/attributeInterface';

@Component({
  selector: 'app-attribute-tag',
  imports: [InputComponent],
  templateUrl: './attributeTag.html',
  styleUrl: './attributeTag.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AttributeTagComponent { 
  private attributeService = inject(AttrubuteService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  tagId: string = '';
  isEditMode = false;
  attributeTag = signal<AttributeTag | null>(null);

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.tagId = params['id'];
      this.isEditMode = this.tagId != null && this.tagId != '';
    });

    if(this.isEditMode){
      this.attributeService.getAttributeTag(this.tagId).subscribe({
        next: (attributeTag) => {
          this.attributeTag.set(attributeTag);
          this.tagForm.patchValue({
            attributeTagId: attributeTag.attributeTagId,
            attributeType: attributeTag.attributeType,
            applyTo: attributeTag.applyTo,
            tagName: attributeTag.tagName,
          });
        },
        error: (error) => {
          console.error('Error getting attribute tag:', error);
        }
      });
    }
  }

  tagForm = new FormGroup({
    attributeTagId: new FormControl<string | null>(null),
    attributeType: new FormControl<string>('', { nonNullable: true, validators: Validators.required }),
    applyTo: new FormControl<string>('', { }),
    tagName: new FormControl<string>('', { nonNullable: true, validators: [Validators.required, Validators.minLength(1), Validators.pattern("^[a-zA-Z0-9_-\\s]*$")] }),
  });

  attributeType = toSignal(
    this.tagForm.get('attributeType')!.valueChanges,
    { initialValue: this.tagForm.get('attributeType')!.value }
  );
  
  formIsInvalid = this.tagForm.statusChanges.pipe(
      map(status => status === 'VALID' ? false : true) 
    );
  
    disableSave = toSignal(this.formIsInvalid, { 
      initialValue: this.tagForm.invalid 
    });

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

  saveTagConfigClicked() {
    let payload = {
      attributeTagId: this.tagForm.get('attributeTagId')!.value,
      attributeType: this.tagForm.get('attributeType')!.value,
      applyTo: this.tagForm.get('applyTo')!.value,
      tagName: this.tagForm.get('tagName')!.value,
    }

    console.log("Assume this gets saved:", payload);
    this.attributeService.saveAttributeTag(payload).subscribe({
      next: (response) => {
        this.tagForm.reset();
        this.router.navigate(['attributes']);
      },
      error: (error) => {
        console.error('Error saving attribute tag:', error);
      }
    });
  }
}
