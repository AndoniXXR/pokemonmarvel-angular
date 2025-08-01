import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { MarvelService, MarvelCharacter, MarvelResponse } from '../../services/marvel.service';
import { AutocompleteSearchComponent } from '../autocomplete-search/autocomplete-search.component';

@Component({
  selector: 'app-marvel-list',
  standalone: true,
  imports: [CommonModule, FormsModule, AutocompleteSearchComponent],
  templateUrl: './marvel-list.component.html',
  styleUrls: ['./marvel-list.component.scss']
})
export class MarvelListComponent implements OnInit {
  characterList: MarvelCharacter[] = [];
  selectedCharacter: MarvelCharacter | null = null;
  loading = false;
  searchTerm = '';
  currentPage = 0;
  itemsPerPage = 20;
  totalItems = 0;
  error = '';

  constructor(private marvelService: MarvelService) {}

  ngOnInit() {
    this.loadCharacterList();
  }

  loadCharacterList() {
    this.loading = true;
    this.error = '';
    const offset = this.currentPage * this.itemsPerPage;
    
    this.marvelService.getCharacters(this.itemsPerPage, offset).subscribe({
      next: (response: MarvelResponse) => {
        this.characterList = response.data.results;
        this.totalItems = response.data.total;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading Marvel characters:', error);
        this.error = 'Error al cargar los personajes. Verifica tu API key de Marvel.';
        this.loading = false;
      }
    });
  }

  searchCharacters() {
    if (!this.searchTerm.trim()) {
      this.currentPage = 0;
      this.loadCharacterList();
      return;
    }

    this.loading = true;
    this.error = '';
    this.marvelService.searchCharacters(this.searchTerm).subscribe({
      next: (response: MarvelResponse) => {
        this.characterList = response.data.results;
        this.totalItems = response.data.total;
        this.loading = false;
      },
      error: (error) => {
        console.error('Characters not found:', error);
        this.error = 'No se encontraron personajes con ese nombre.';
        this.characterList = [];
        this.loading = false;
      }
    });
  }

  selectCharacter(character: MarvelCharacter) {
    this.selectedCharacter = character;
  }

  closeDetails() {
    this.selectedCharacter = null;
  }

  nextPage() {
    if ((this.currentPage + 1) * this.itemsPerPage < this.totalItems) {
      this.currentPage++;
      this.loadCharacterList();
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadCharacterList();
    }
  }

  getCharacterImage(character: MarvelCharacter): string {
    return this.marvelService.getCharacterImage(character);
  }

  hasValidImage(character: MarvelCharacter): boolean {
    const imagePath = character.thumbnail.path;
    return !imagePath.includes('image_not_available');
  }

  getTotalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  getMarvelSuggestions = (query: string): Observable<string[]> => {
    console.log('MarvelListComponent: Getting suggestions for:', query);
    return this.marvelService.getCharacterSuggestions(query);
  }

  onSearchQuery(query: string) {
    this.searchTerm = query;
    if (query.trim()) {
      this.searchCharacters();
    } else {
      this.currentPage = 0;
      this.loadCharacterList();
    }
  }

  onSuggestionSelected(suggestion: string) {
    this.searchTerm = suggestion;
    this.searchCharacters();
  }
}