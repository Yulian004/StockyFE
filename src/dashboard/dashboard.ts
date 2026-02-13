import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { NavbarComponent } from '../parts/navbar/navbar';
import { FormsModule } from '@angular/forms';
import { InventoryFilter } from './inventory-filter/inventory-filter';
import {TypeLabelPipe} from '../parts/storico/type-label.pipe';


interface Product {
  id?: string;
  name: string;
  category: string;
  quantity: number;
  unit_price: number;
  status: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  imports: [NavbarComponent, FormsModule, InventoryFilter, TypeLabelPipe],
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  role: string | null = null;
  products: Product[] = [];
  filteredProducts: Product[] = [];

  showAddForm = false;
  editingProductId: string | null = null;

  newProduct: Product = {
    name: '',
    category: '',
    quantity: 0,
    unit_price: 0,
    status: 'OK'
  };

  private readonly API = '/api/products';

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('userRole');
    if (!this.role) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadProducts();
  }

  loadProducts() {
    this.http.get<Product[]>(this.API).subscribe({
      next: (data) => {
        this.products = data;
        this.filteredProducts = [...data];
      },
      error: (err) => console.error('Errore nel caricamento prodotti', err)
    });
  }

  onFilteredProducts(filtered: Product[]) {
    if (!filtered || filtered.length === 0) {
      this.filteredProducts = [...this.products];
    } else {
      this.filteredProducts = filtered;
    }
  }

  // ---------------- CRUD SUPERUSER/ADMIN ----------------
  addProduct() {
    this.http.post<Product>(`/api/superuser/create`, this.newProduct).subscribe({
      next: (res) => {
        alert('Prodotto aggiunto con successo');
        this.products.push(res);
        this.filteredProducts = [...this.products];
        this.showAddForm = false;
        this.newProduct = { name: '', category: '', quantity: 0, unit_price: 0, status: 'OK' };
      },
      error: (err) => alert('Errore aggiunta prodotto: ' + err.message)
    });
  }

  updateProduct(product: Product) {
    this.http.put(`/api/superuser/update/${product.id}`, product).subscribe({
      next: () => alert('Prodotto modificato con successo'),
      error: () => alert('Errore modifica prodotto')
    });
  }

  deleteProduct(id?: string) {
    if (!id) return;
    if (!confirm('Sei sicuro di voler eliminare questo prodotto?')) return;

    this.http.delete(`/api/superuser/delete?id=${id}`).subscribe({
      next: () => {
        alert('Prodotto eliminato');
        this.products = this.products.filter(p => p.id !== id);
        this.filteredProducts = [...this.products];
      },
      error: () => alert('Errore eliminazione prodotto')
    });
  }

  //  STANDARD USER OPERATIONS
  addQuantity(product: Product) {
    const input = prompt(`Inserisci quanto aggiungere alla quantità di "${product.name}" (attuale: ${product.quantity})`);
    if (!input) return;

    const amount = parseInt(input, 10);
    if (isNaN(amount) || amount <= 0) {
      alert('Valore non valido. Inserisci un numero positivo.');
      return;
    }

    const params = new HttpParams()
      .set('id', product.id || '')
      .set('amount', amount.toString());

    this.http.post('/api/add', null, { params, withCredentials: true }).subscribe({
      next: () => {
        product.quantity += amount;
        this.updateProductStatus(product);  // <--- aggiorna lo stato
        alert(`Aggiunti ${amount} unità a "${product.name}"`);
      },
      error: (err) => {
        console.error(err);
        alert('Errore durante aggiunta quantità: ' + (err?.error?.message || err.statusText));
      }
    });
  }

  subQuantity(product: Product) {
    const input = prompt(`Inserisci quanto sottrarre dalla quantità di "${product.name}" (attuale: ${product.quantity})`);
    if (!input) return;

    const amount = parseInt(input, 10);
    if (isNaN(amount) || amount <= 0) {
      alert('Valore non valido. Inserisci un numero positivo.');
      return;
    }

    const params = new HttpParams()
      .set('id', product.id || '')
      .set('amount', amount.toString());

    this.http.post('/api/sub', null, { params }).subscribe({
      next: () => {
        product.quantity -= amount;
        if (product.quantity < 0) product.quantity = 0;
        this.updateProductStatus(product);  // <--- aggiorna lo stato
        alert(`Sottratte ${amount} unità da "${product.name}"`);
      },
      error: (err) => {
        console.error(err);
        alert('Errore durante riduzione quantità: ' + (err?.error?.message || err.statusText));
      }
    });
  }

  adjustQuantity(product: Product) {
    const input = prompt(`Inserisci la nuova quantità per "${product.name}"`);
    if (!input) return;

    const amount = parseInt(input, 10);
    if (isNaN(amount) || amount < 0) {
      alert('Valore non valido. Inserisci un numero >= 0.');
      return;
    }

    const params = new HttpParams()
      .set('id', product.id || '')
      .set('amount', amount.toString());

    this.http.post('/api/adjust', null, { params }).subscribe({
      next: () => {
        product.quantity = amount;
        this.updateProductStatus(product);  // <--- aggiorna lo stato
        alert(`Quantità di "${product.name}" aggiornata a ${amount}`);
      },
      error: (err) => {
        console.error(err);
        alert('Errore modifica quantità: ' + (err?.error?.message || err.statusText));
      }
    });
  }

  // EDITING
  startEdit(product: Product) {
    this.editingProductId = product.id || null;
  }

   updateProductStatus(product: Product) {
    if (product.quantity > 30) {
      product.status = 'OK';
    } else if (product.quantity >= 10 && product.quantity <= 30) {
      product.status = 'LOW';
    } else if (product.quantity > 0 && product.quantity < 10) {
      product.status = 'CRITICAL';
    } else if (product.quantity === 0) {
      product.status = 'OUT_OF_STOCK';
    }
  }

  saveEdit(product: Product) {
    this.updateProductStatus(product);
    this.updateProduct(product);
    this.editingProductId = null;
  }

  cancelEdit() {
    this.editingProductId = null;
  }

  goToGestioneProdotti() {
    this.router.navigate(['/gestioneProdotti']);
  }
}
