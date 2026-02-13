import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntercomService, IntercomMessageOutputDto } from '../services/intercom-service';
import {NavbarComponent} from '../../parts/navbar/navbar';
import {NuovoMessaggioComponent} from '../modaleNuovoMessaggio/nuovo-messaggio.component';


@Component({
  selector: 'app-messaggi-inviati',
  standalone: true,
  imports: [CommonModule, NavbarComponent, NuovoMessaggioComponent],
  templateUrl: './messaggi-inviati.component.html',
  styleUrls: ['./messaggi-inviati.component.css']
})
export class MessaggiInviatiComponent implements OnInit {
  private intercomService = inject(IntercomService);


  messages: IntercomMessageOutputDto[] = [];
  selectedMessage?: IntercomMessageOutputDto;
  showNewMessageModal = false;
  role: string = '';


  private currentUserEmail = 'admin@mail.com';

  ngOnInit() {
    this.loadSentMessages();
  }


  loadSentMessages() {
    this.intercomService.sentMessages(this.currentUserEmail).subscribe({
      next: (data) => {
        this.messages = data.sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        console.log('Messaggi inviati:', this.messages);
      },
      error: (err) => {
        console.error('Errore durante il caricamento dei messaggi inviati:', err);
      },
    });
  }

  selectMessage(msg: IntercomMessageOutputDto) {
    this.selectedMessage = msg;
  }

  openNewMessage() {
    this.showNewMessageModal = true;
  }

  closeNewMessageModal() {
    this.showNewMessageModal = false;
  }
}
