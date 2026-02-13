import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {TypeLabelPipe} from './type-label.pipe';

interface Operation {
  id: string;
  user: string;
  type: string;
  product: string;
  quantityChange: number;
  time: string;
  // status: string;
}


@Component({
  selector: 'app-storico',
  standalone: true,
  imports: [NavbarComponent, CommonModule, FormsModule, TypeLabelPipe],
  templateUrl: './storico.html',
  styleUrls: ['./storico.scss']
})
export class Storico implements OnInit {

  role: string = '';
  operations: Operation[] = [];
  filteredOperations: Operation[] = [];

  users: string[] = [];
  selectedUser: string = 'Tutti';
  startDate: string = '';
  endDate: string = '';

  private readonly API = '/api/superuser';

  constructor(private http: HttpClient) {}


  ngOnInit(): void {
    this.role = localStorage.getItem('userRole') || 'STANDARD';
    if (this.role === 'ADMIN' || this.role === 'SUPERUSER') {
      this.loadOperations();
    }
  }

  // 🔹 Carica tutto lo storico all'avvio
  loadOperations() {
    this.http.get<Operation[]>('/api/superuser/alloperations').subscribe({
      next: (data) => {
        this.operations = data;
        console.log(data)
        this.filteredOperations = data;
        this.users = ['Tutti', ...new Set(data.map(op => op.user))];
      },
      error: (err) => console.error('Errore caricamento storico:', err)
    });
  }

  // 🔹 Filtro basato su range di date e utente
  applyFilters() {

    const params: any = {
     from: this.startDate,
      to: this.endDate,
    };
    if (this.selectedUser !== 'Tutti') {
      params.user = this.selectedUser;
    }

    this.http.post<Operation[]>(`${this.API}/operationtimeUser`,params).subscribe({
      next: (data) => {
        this.filteredOperations = data;
      },
      error: (err) => {
        console.error('Errore nel filtro temporale:', err);
        alert('Errore durante il filtraggio per data.');
      }
    });
  }
}
