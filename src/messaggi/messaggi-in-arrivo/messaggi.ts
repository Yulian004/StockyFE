import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntercomService, IntercomMessageOutputDto, IntercomMessageInputDto } from '../services/intercom-service';
import { NuovoMessaggioComponent } from '../modaleNuovoMessaggio/nuovo-messaggio.component';
import { NavbarComponent } from '../../parts/navbar/navbar';

interface Notification {
  title: string;
  description: string;
  time: string;
  read: boolean;
}

@Component({
  selector: 'app-messaggi',
  standalone: true,
  imports: [CommonModule, NuovoMessaggioComponent, NavbarComponent],
  templateUrl: './messaggi.html',
  styleUrls: ['./messaggi.scss']
})
export class Messaggi implements OnInit {
  private intercomService = inject(IntercomService);

  role: string = '';
  // Viste aggiornate per includere archivio e cestino
  view: 'inbox' | 'notifications' | 'sent' | 'archive' | 'trash' = 'inbox';
  notifFilter: 'all' | 'read' | 'unread' = 'all';

  messages: IntercomMessageOutputDto[] = [];
  sentMessages: IntercomMessageOutputDto[] = [];
  archivedMessages: IntercomMessageOutputDto[] = []; // Aggiunto
  deletedMessages: IntercomMessageOutputDto[] = [];  // Aggiunto

  selectedMessage?: IntercomMessageOutputDto;

  showNewMessageModal = false;
  userEmail = localStorage.getItem('email') || '';

  // Toast properties
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  showToast(message: string, type: 'success' | 'error' = 'success', duration: number = 5000) {
    this.toastMessage = '';  // reset per forzare la re-renderizzazione
    this.toastType = type;


    setTimeout(() => {
      this.toastMessage = message;
    }, 50);

    setTimeout(() => {
      this.toastMessage = null;
    }, duration);
  }



  sendMessage(message: IntercomMessageInputDto) {
    this.intercomService.sendMessage(message).subscribe({
      next: () => {
        this.showToast('Messaggio inviato con successo!', 'success');
        this.loadInboxMessages();
      },
      error: (err) => {
        const msg = this.extractErrorMessage(err);
        this.showToast(msg, 'error');
      }
    });
  }

  ngOnInit() {
    this.loadInboxMessages();
  }

  loadInboxMessages() {
    this.intercomService.readMessages(this.userEmail).subscribe({
      next: (data) => {
        this.messages = data
          .filter(m => !m.archiviato && !m.eliminato)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },
      error: (err) => {
        const msg = 'Errore caricamento messaggi ricevuti: ' + this.extractErrorMessage(err);
        this.showToast(msg, 'error');
      }
    });
  }

  loadSentMessages() {
    this.intercomService.sentMessages(this.userEmail).subscribe({
      next: (data) => {
        this.sentMessages = data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },
      error: (err) => {
        const msg = 'Errore caricamento messaggi inviati: ' + this.extractErrorMessage(err);
        this.showToast(msg, 'error');
      }
    });
  }


  loadArchivedMessages() {
    this.intercomService.getArchivedMessages(this.userEmail).subscribe({
      next: (data) => {
        this.archivedMessages = data
          .filter(m => m.archiviato && !m.eliminato)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },
      error: (err) => this.showToast('Errore caricamento archivio', 'error')
    });
  }

  loadDeletedMessages() {
    this.intercomService.getDeletedMessages(this.userEmail).subscribe({
      next: (data) => {
        this.deletedMessages = data
          .filter(m => m.eliminato)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },
      error: (err) => this.showToast('Errore caricamento cestino', 'error')
    });
  }




  private extractErrorMessage(err: any): string {
    if (!err) return 'Si è verificato un errore sconosciuto.';

    if (err.error?.message) return err.error.message;        // JSON { message: ... }
    if (typeof err.error === 'string') return err.error;     // testo semplice dal server
    if (err.message) return err.message;                     // HttpErrorResponse.message
    if (err.status && err.statusText) return `${err.status} ${err.statusText}`;

    return 'Si è verificato un errore sconosciuto.';
  }


  setView(viewName: 'inbox' | 'notifications' | 'sent' | 'archive' | 'trash') {
    this.view = viewName;
    this.selectedMessage = undefined;
    if (viewName === 'inbox') this.loadInboxMessages();
    if (viewName === 'sent') this.loadSentMessages();
    if (viewName === 'archive') this.loadArchivedMessages();
    if (viewName === 'trash') this.loadDeletedMessages();
  }

  selectMessage(msg: IntercomMessageOutputDto) { this.selectedMessage = msg; }
  openNewMessage() { this.showNewMessageModal = true; }
  closeNewMessageModal() { this.showNewMessageModal = false; }



  onArchiveMessage(messageId: number, event: Event) {
    event.stopPropagation();
    if (!messageId) return;

    this.intercomService.archiveMessage(messageId).subscribe({
      next: () => {
        this.showToast('Messaggio archiviato', 'success');
        this.messages = this.messages.filter(m => m.id !== messageId);
        if (this.selectedMessage?.id === messageId) {
          this.selectedMessage = undefined;
        }
      },
      error: (err) => this.showToast(this.extractErrorMessage(err), 'error')
    });
  }


  onDeleteMessage(messageId: number, event: Event) {
    event.stopPropagation();
    if (!messageId) return;

    this.intercomService.deleteMessage(messageId).subscribe({
      next: () => {
        this.showToast('Messaggio spostato nel cestino', 'success');
        this.messages = this.messages.filter(m => m.id !== messageId);
        if (this.selectedMessage?.id === messageId) {
          this.selectedMessage = undefined;
        }
      },
      error: (err) => this.showToast(this.extractErrorMessage(err), 'error')
    });
  }
  onUnarchiveMessage(messageId: number, event: Event) {
    event.stopPropagation();
    if (!messageId) return;

    this.intercomService.unarchiveMessage(messageId).subscribe({
      next: () => {
        this.showToast('Messaggio ripristinato in Posta in arrivo', 'success');
        this.archivedMessages = this.archivedMessages.filter(m => m.id !== messageId);
        if (this.selectedMessage?.id === messageId) {
          this.selectedMessage = undefined;
        }
      },
      error: (err) => this.showToast(this.extractErrorMessage(err), 'error')
    });
  }


  onRestoreMessage(messageId: number, event: Event) {
    event.stopPropagation();
    if (!messageId) return;

    this.intercomService.restoreFromTrash(messageId).subscribe({
      next: () => {
        this.showToast('Messaggio ripristinato in Posta in arrivo', 'success');
        this.deletedMessages = this.deletedMessages.filter(m => m.id !== messageId);
        if (this.selectedMessage?.id === messageId) {
          this.selectedMessage = undefined;
        }
      },
      error: (err) => this.showToast(this.extractErrorMessage(err), 'error')
    });
  }


  // --- Logica Notifiche (invariata) ---
  notifications: Notification[] = [
    { title: 'Sistema aggiornato', description: 'La piattaforma è stata aggiornata alle 10:00', time: 'Oggi, 10:05', read: false },
    { title: 'Nuovo messaggio', description: 'Hai ricevuto un messaggio da Luca', time: 'Ieri, 18:20', read: true },
    { title: 'Promozione speciale', description: 'Sconto del 20% sui tuoi prossimi ordini', time: '20 ott', read: false },
  ];

  get filteredNotifications() {
    if (this.notifFilter === 'all') return this.notifications;
    if (this.notifFilter === 'read') return this.notifications.filter(n => n.read);
    return this.notifications.filter(n => !n.read);
  }

  setFilter(filter: 'all' | 'read' | 'unread') { this.notifFilter = filter; }
  toggleRead(notif: Notification) { notif.read = !notif.read; }

  closePreview() {
    this.selectedMessage = undefined;
  }

}
