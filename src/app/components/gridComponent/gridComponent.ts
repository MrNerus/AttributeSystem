import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputComponent, InputType } from '../../elements/input/input';

@Component({
  selector: 'app-grid',
  imports: [ReactiveFormsModule, InputComponent],
  templateUrl: './gridComponent.html',
  styleUrl: './gridComponent.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GridComponent {
  columns = input.required<GridColumnSchema[]>();
  values = input<GridRowValue[]>([]);
  readonlyConfig = input<GridReadonlyConfig | null>(null);

  rows = signal<FormGroup[]>([]);

  constructor() {
    effect(() => {
      const cols = this.columns();
      const vals = this.values() ?? [];

      const groups: FormGroup[] = vals.map((row) => {
        const controls: Record<string, FormControl> = {};

        for (const col of cols) {
          controls[col.key] = new FormControl(row[col.key] ?? null);
        }

        return new FormGroup(controls);
      });

      this.rows.set(groups);
    });
  }

  isRowReadonly(rowIndex: number) {
    return (this.readonlyConfig()?.rows?.includes(rowIndex) ?? false) || (this.readonlyConfig()?.rows?.includes(-1) ?? false);
  }

  isCellReadonly(rowIndex: number, key: string) {
    return (
      this.readonlyConfig()?.cells?.some(
        (c) => (c.row === rowIndex || c.row === -1) && c.key === key
      ) ?? false
    );
  }

  value = computed(() =>
    this.rows().map((row) => row.getRawValue())
  );

}

export interface GridReadonlyConfig {
  rows?: number[];
  cells?: { row: number; key: string }[];
}

export interface GridRowValue {
  [key: string]: unknown;
}

export interface GridColumnSchema {
  key: string;
  label: string;
  type: InputType;
  required?: boolean;
  options?: { label: string; value: unknown }[]; // for select
  width?: string;
}