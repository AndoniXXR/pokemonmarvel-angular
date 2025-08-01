import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { PokemonService, Pokemon, PokemonListResponse } from '../../services/pokemon.service';
import { AutocompleteSearchComponent } from '../autocomplete-search/autocomplete-search.component';

@Component({
  selector: 'app-pokemon-list',
  standalone: true,
  imports: [CommonModule, FormsModule, AutocompleteSearchComponent],
  templateUrl: './pokemon-list.component.html',
  styleUrls: ['./pokemon-list.component.scss']
})
export class PokemonListComponent implements OnInit {
  pokemonList: Pokemon[] = [];
  selectedPokemon: Pokemon | null = null;
  loading = false;
  searchTerm = '';
  currentPage = 0;
  itemsPerPage = 20;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit() {
    this.loadPokemonList();
  }

  loadPokemonList() {
    this.loading = true;
    const offset = this.currentPage * this.itemsPerPage;
    
    this.pokemonService.getPokemonList(this.itemsPerPage, offset).subscribe({
      next: (response: PokemonListResponse) => {
        const promises = response.results.map(pokemon => 
          this.pokemonService.getPokemon(pokemon.name).toPromise()
        );
        
        Promise.all(promises).then(pokemonDetails => {
          this.pokemonList = pokemonDetails.filter(pokemon => pokemon !== undefined) as Pokemon[];
          this.loading = false;
        });
      },
      error: (error) => {
        console.error('Error loading Pokemon list:', error);
        this.loading = false;
      }
    });
  }

  searchPokemon() {
    if (!this.searchTerm.trim()) {
      this.loadPokemonList();
      return;
    }

    this.loading = true;
    this.pokemonService.searchPokemon(this.searchTerm).subscribe({
      next: (pokemon: Pokemon) => {
        this.pokemonList = [pokemon];
        this.loading = false;
      },
      error: (error) => {
        console.error('Pokemon not found:', error);
        this.pokemonList = [];
        this.loading = false;
      }
    });
  }

  selectPokemon(pokemon: Pokemon) {
    this.selectedPokemon = pokemon;
  }

  closeDetails() {
    this.selectedPokemon = null;
  }

  nextPage() {
    this.currentPage++;
    this.loadPokemonList();
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadPokemonList();
    }
  }

  getTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      normal: '#A8A878',
      fire: '#F08030',
      water: '#6890F0',
      electric: '#F8D030',
      grass: '#78C850',
      ice: '#98D8D8',
      fighting: '#C03028',
      poison: '#A040A0',
      ground: '#E0C068',
      flying: '#A890F0',
      psychic: '#F85888',
      bug: '#A8B820',
      rock: '#B8A038',
      ghost: '#705898',
      dragon: '#7038F8',
      dark: '#705848',
      steel: '#B8B8D0',
      fairy: '#EE99AC'
    };
    return colors[type] || '#68A090';
  }

  getPokemonSuggestions = (query: string): Observable<string[]> => {
    console.log('PokemonListComponent: Getting suggestions for:', query);
    return this.pokemonService.getPokemonSuggestions(query);
  }

  onSearchQuery(query: string) {
    this.searchTerm = query;
    if (query.trim()) {
      this.searchPokemon();
    } else {
      this.loadPokemonList();
    }
  }

  onSuggestionSelected(suggestion: string) {
    this.searchTerm = suggestion;
    this.searchPokemon();
  }
}