import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface Message{
  sender:string,
  subject: string,
  content: string,
}
export interface NewMessage{
  message:Message,
  attachments:File[]
}

export interface IntercomMessageInputDto {
  emailSender: string;
  emailReceiver: string;
  title: string;
  content: string;
}

// --- INTERFACCIA AGGIORNATA ---
export interface IntercomMessageOutputDto {
  id: number; // Modificato: Long in Java corrisponde a number in TS
  emailSender: string;
  emailReceiver: string;
  archiviato: boolean;
  read: boolean;
  timestamp: string; // ISO string dal backend
  title: string;
  content: string;
  eliminato: boolean; // Aggiunto
}

@Injectable({
  providedIn: 'root'
})
export class IntercomService {
  private apiUrl = '/api/messages'; // Endpoint base

  constructor(private http: HttpClient) {}

  sendMessage(newMessage: IntercomMessageInputDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}`, newMessage);
  }


  readMessages(email: string): Observable<IntercomMessageOutputDto[]> {
    return this.http.get<IntercomMessageOutputDto[]>(`${this.apiUrl}/received/${email}`);
  }

  sentMessages(email: string): Observable<IntercomMessageOutputDto[]> {
    return this.http.get<IntercomMessageOutputDto[]>(`${this.apiUrl}/sent/${email}`);
  }


  archiveMessage(messageId: number): Observable<any> {
    console.log(`[SERVICE] Archiviazione messaggio: ${messageId}`);
    return this.http.post(`${this.apiUrl}/${messageId}/archive`, {});
  }


  deleteMessage(messageId: number): Observable<any> {
    console.log(`[SERVICE] Eliminazione messaggio: ${messageId}`);
    return this.http.post(`${this.apiUrl}/${messageId}/delete`, {});
  }


  getArchivedMessages(email: string): Observable<IntercomMessageOutputDto[]> {
    console.log(`[SERVICE] Caricamento archiviati per: ${email}`);
    return this.http.get<IntercomMessageOutputDto[]>(`${this.apiUrl}/archived/${email}`);
  }


  getDeletedMessages(email: string): Observable<IntercomMessageOutputDto[]> {
    console.log(`[SERVICE] Caricamento cestino per: ${email}`);
    return this.http.get<IntercomMessageOutputDto[]>(`${this.apiUrl}/trash/${email}`);
  }

  unarchiveMessage(messageId: number): Observable<any> {
    console.log(`[SERVICE] Ripristino da archivio: ${messageId}`);
    return this.http.post(`${this.apiUrl}/${messageId}/unarchive`, {});
  }


  restoreFromTrash(messageId: number): Observable<any> {
    console.log(`[SERVICE] Ripristino da cestino: ${messageId}`);
    return this.http.post(`${this.apiUrl}/${messageId}/restore`, {});
  }

}
