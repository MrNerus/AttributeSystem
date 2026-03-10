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
  // AI Context:
  // This input field can be dropdown, button, textbox, toggle, or radio. 
  // formgroup, on change event, on key press event, etc are passwd from outside.

  config = input.required<InputProp>();

  change = output<Event>();
  keyPress = output<KeyboardEvent>();
  clicked = output<void>();

  control = computed(() => {
    const cfg = this.config();
    return cfg.formgroup.get(cfg.controlName) as FormControl;
  });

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
  realValue?: string | number | boolean | undefined | null | object | any;
}