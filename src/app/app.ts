import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { DataSourceSelectorComponent, DataSource } from './components/data-source-selector/data-source-selector.component';
import { PokemonListComponent } from './components/pokemon-list/pokemon-list.component';
import { MarvelListComponent } from './components/marvel-list/marvel-list.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, 
    CommonModule, 
    HttpClientModule,
    DataSourceSelectorComponent,
    PokemonListComponent,
    MarvelListComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('API Consumer App');
  selectedDataSource: DataSource | null = null;

  onSourceSelected(source: DataSource) {
    this.selectedDataSource = source;
  }

  goBack() {
    this.selectedDataSource = null;
  }
}
