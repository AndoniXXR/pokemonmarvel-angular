import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type DataSource = 'pokemon' | 'marvel';

@Component({
  selector: 'app-data-source-selector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-source-selector.component.html',
  styleUrls: ['./data-source-selector.component.scss']
})
export class DataSourceSelectorComponent {
  @Output() sourceSelected = new EventEmitter<DataSource>();
  
  selectedSource: DataSource | null = null;

  selectSource(source: DataSource) {
    this.selectedSource = source;
    this.sourceSelected.emit(source);
  }
}