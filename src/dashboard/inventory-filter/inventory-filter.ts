import { Component, EventEmitter, Output, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Product {
  id?: string;
  name: string;
  category: string; // può essere 'food' o 'Alimentari' a seconda del backend
  quantity: number;
  unit_price: number;
  status: string;
}

@Component({
  selector: 'app-inventory-filter',
  templateUrl: './inventory-filter.html',
  imports: [FormsModule],
  styleUrls: ['./inventory-filter.css']
})
export class InventoryFilter {
  @Input() products: Product[] = [];
  @Output() filteredProducts = new EventEmitter<Product[]>();

  searchText = '';
  selectedCategories: string[] = [];
  statusFilter = '';
  sortBy = '';

  // mappa codice -> label (usala per confronti robusti)
  private categoryMap: { [code: string]: string } = {
    food: 'Alimentari',
    clothes: 'Abbigliamento',
    electronics: 'Elettronica',
    home: 'Casa',
    sport: 'Sport'
  };

  toggleCategory(cat: string) {
    const index = this.selectedCategories.indexOf(cat);
    if (index > -1) this.selectedCategories.splice(index, 1);
    else this.selectedCategories.push(cat);
  }

  applyFilters() {
    let filtered = [...this.products];

    const hasSearch = this.searchText.trim().length > 0;
    const hasCategory = this.selectedCategories.length > 0;
    const hasStatus = !!this.statusFilter;
    const hasSort = !!this.sortBy;

    // Se nessun filtro: emetti tutti
    if (!hasSearch && !hasCategory && !hasStatus && !hasSort) {
      this.filteredProducts.emit([...this.products]);
      return;
    }

    // search
    if (hasSearch) {
      const txt = this.searchText.toLowerCase();
      filtered = filtered.filter(p =>
        (p.name || '').toLowerCase().includes(txt) ||
        (p.category || '').toLowerCase().includes(txt) ||
        // se hai descrizioni aggiungile qui
        false
      );
    }

    // categories (supporta più selezioni e confronti sia su codice che su label)
    if (hasCategory) {
      filtered = filtered.filter(p => {
        const prodCat = (p.category || '').toLowerCase();

        if (this.selectedCategories.map(c => c.toLowerCase()).includes(prodCat)) return true;

        // 2) altrimenti, se il prodotto usa la label (es. 'Alimentari') -> confronta con la mappa
        for (const code of this.selectedCategories) {
          const label = (this.categoryMap[code] || '').toLowerCase();
          if (label && label === prodCat) return true;
        }

        // 3) fallback: confronta label del prodotto con codice stesso (in caso p.category contenga codice misto)
        return false;
      });
    }

    // status
    if (hasStatus) {
      filtered = filtered.filter(p => p.status === this.statusFilter);
    }

    // sort
    if (hasSort) {
      switch (this.sortBy) {
        case 'name-asc': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
        case 'name-desc': filtered.sort((a, b) => b.name.localeCompare(a.name)); break;
        case 'price-asc': filtered.sort((a, b) => a.unit_price - b.unit_price); break;
        case 'price-desc': filtered.sort((a, b) => b.unit_price - a.unit_price); break;
        case 'stock-asc': filtered.sort((a, b) => a.quantity - b.quantity); break;
        case 'stock-desc': filtered.sort((a, b) => b.quantity - a.quantity); break;
      }
    }

    this.filteredProducts.emit(filtered);
  }

  resetFilters() {
    this.searchText = '';
    this.selectedCategories = [];
    this.statusFilter = '';
    this.sortBy = '';
    this.filteredProducts.emit([...this.products]);
  }
}
