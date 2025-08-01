import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-autocomplete-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './autocomplete-search.component.html',
  styleUrls: ['./autocomplete-search.component.scss']
})
export class AutocompleteSearchComponent implements OnInit, OnDestroy {
  @Input() placeholder: string = 'Buscar...';
  @Input() getSuggestions!: (query: string) => Observable<string[]>;
  @Output() searchQuery = new EventEmitter<string>();
  @Output() suggestionSelected = new EventEmitter<string>();

  searchTerm: string = '';
  suggestions: string[] = [];
  showSuggestions: boolean = false;
  selectedIndex: number = -1;
  
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit() {
    console.log('AutocompleteSearchComponent initialized');
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        console.log('Search query:', query);
        if (query.length < 2) {
          console.log('Query too short, returning empty array');
          return new Observable<string[]>(observer => observer.next([]));
        }
        console.log('Calling getSuggestions for:', query);
        return this.getSuggestions(query);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: (suggestions: string[]) => {
        console.log('Received suggestions:', suggestions);
        this.suggestions = suggestions;
        this.showSuggestions = suggestions.length > 0 && this.searchTerm.length >= 2;
        this.selectedIndex = -1;
        console.log('Show suggestions:', this.showSuggestions);
      },
      error: (error) => {
        console.error('Error getting suggestions:', error);
        this.suggestions = [];
        this.showSuggestions = false;
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onInputChange(value: string) {
    console.log('Input changed to:', value);
    this.searchTerm = value;
    this.searchSubject.next(value);
  }

  onKeyDown(event: KeyboardEvent) {
    if (!this.showSuggestions) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, this.suggestions.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
        break;
      case 'Enter':
        event.preventDefault();
        if (this.selectedIndex >= 0) {
          this.selectSuggestion(this.suggestions[this.selectedIndex]);
        } else {
          this.performSearch();
        }
        break;
      case 'Escape':
        this.hideSuggestions();
        break;
    }
  }

  selectSuggestion(suggestion: string) {
    this.searchTerm = suggestion;
    this.hideSuggestions();
    this.suggestionSelected.emit(suggestion);
  }

  performSearch() {
    this.hideSuggestions();
    this.searchQuery.emit(this.searchTerm);
  }

  hideSuggestions() {
    this.showSuggestions = false;
    this.selectedIndex = -1;
  }

  onFocus() {
    if (this.searchTerm.length >= 2 && this.suggestions.length > 0) {
      this.showSuggestions = true;
    }
  }

  clearSearch() {
    this.searchTerm = '';
    this.suggestions = [];
    this.hideSuggestions();
    this.searchQuery.emit('');
  }

  onBlur() {
    setTimeout(() => this.hideSuggestions(), 200);
  }
}