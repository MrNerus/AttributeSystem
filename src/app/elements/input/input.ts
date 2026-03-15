import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  imports: [ReactiveFormsModule],
  templateUrl: './input.html',
  styleUrl: './input.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputComponent { 
  config = input.required<InputProp>();

  change = output<Event>();
  keyPress = output<KeyboardEvent>();
  clicked = output<void>();

  control = computed(() => {
    const cfg = this.config();
    return cfg.formgroup.get(cfg.controlName) as FormControl;
  });

  displayValue = computed(() => {
    const cfg = this.config();
    const value = this.control()?.value;
    return cfg.displayFormatter ? cfg.displayFormatter(value) : this.defaultDisplayFormatter(value);
  });
      
      

  defaultDisplayFormatter(value: any): string {
    if (value === undefined || value === null) {
      return '';
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    return String(value);
  }

}

export type InputType = 'dropdown' | 'button' | 'textbox' | 'toggle' | 'radio';

export interface InputOption {
  label: string;
  value: unknown;
}

export interface InputProp {
  type: InputType;
  formgroup: FormGroup;
  controlName: string;
  label?: string;
  placeholder?: string;
  options?: InputOption[];
  disabled?: boolean;
  readonly?: boolean;
  displayFormatter?: (value: any) => string;
}