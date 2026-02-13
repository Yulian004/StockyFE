import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../parts/navbar/navbar';
import {Router, RouterLink} from '@angular/router';

interface Product {
  name: string;
  category: string;
  quantity: number;
  unit_price: number;
  status: string;

  // Campi opzionali
  warranty_months?: number;
  energy_class?: string;
  expiration_date?: string;
  is_organic?: boolean;
  is_refrigerated?: boolean;
  brand?: string;
  material?: string;
  color?: string;
  size?: string;
}

@Component({
  selector: 'app-gestione-prodotti',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NavbarComponent, RouterLink],
  templateUrl: './gestione-prodotti.html',
  styleUrls: ['./gestione-prodotti.css']
})
export class GestioneProdotti {
  role = localStorage.getItem('userRole') || '';

  successMessage: string | null = null;
  errorMessage: string | null = null;
  loadingCreate = false;

  // Categoria selezionata
  selectedCategory: string | null = null;

  // Endpoint backend
  private API = '/api/superuser/create';

  // Form dinamica
  createForm!: FormGroup<any>;

  constructor(private http: HttpClient, private router: Router) {}


  onCategoryChange(category: string) {
    this.selectedCategory = category;

    // Base form per tutte le categorie
    this.createForm = new FormGroup<any>({
      name: new FormControl('', Validators.required),
      quantity: new FormControl(0, [Validators.required, Validators.min(0)]),
      unit_price: new FormControl(0, [Validators.required, Validators.min(0)]),
      status: new FormControl('OK', Validators.required),
      category: new FormControl(category, Validators.required),
    });

    //  Aggiunta campi extra per categoria specifica
    if (category === 'ELECTRONICS') {
      this.createForm.addControl('warranty_months', new FormControl(0, [Validators.required, Validators.min(0)]));
      this.createForm.addControl('energy_class', new FormControl('', Validators.required));
    } else if (category === 'FOOD') {
      this.createForm.addControl('expiration_date', new FormControl('', Validators.required));
      this.createForm.addControl('is_organic', new FormControl(false));
      this.createForm.addControl('is_refrigerated', new FormControl(false));
    } else if (category === 'CLOTHES') {
      this.createForm.addControl('brand', new FormControl('', Validators.required));
      this.createForm.addControl('material', new FormControl('', Validators.required));
      this.createForm.addControl('color', new FormControl('', Validators.required));
      this.createForm.addControl('size', new FormControl('', Validators.required));
    }
  }

  /**
   * Crea un nuovo prodotto
   */
  onCreate() {
    this.successMessage = null;
    this.errorMessage = null;

    if (!this.createForm || this.createForm.invalid) {
      this.errorMessage = 'Compila correttamente tutti i campi.';
      return;
    }

    this.loadingCreate = true;
    const payload: Product = this.createForm.value as Product;

    this.http.post(this.API, payload).subscribe({
      next: () => {
        this.loadingCreate = false;
        this.successMessage = 'Prodotto creato con successo!';
        this.createForm.reset({ status: 'OK' });
        this.router.navigate(['/dashboard']);
      },
      error: (err: HttpErrorResponse) => {
        this.loadingCreate = false;
        this.errorMessage = err.error?.message || 'Errore durante la creazione del prodotto.';
      },
    });
  }
}
