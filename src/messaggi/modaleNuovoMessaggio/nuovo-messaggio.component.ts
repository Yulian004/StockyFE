import {
  Component,
  EventEmitter,
  Output,
  ElementRef,
  ViewChild,
  AfterViewInit,
  Renderer2,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IntercomMessageInputDto, IntercomService } from '../services/intercom-service';

@Component({
  selector: 'app-nuovo-messaggio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nuovo-messaggio.component.html',
  styleUrls: ['./nuovo-messaggio.component.css'],
})
export class NuovoMessaggioComponent implements AfterViewInit {
  @Output() closeModal = new EventEmitter<void>();
  @Output() sendMessage = new EventEmitter<IntercomMessageInputDto>();

  @ViewChild('modal') modal!: ElementRef<HTMLDivElement>;

  private intercomService = inject(IntercomService);

  message: IntercomMessageInputDto = {
    emailSender: localStorage.getItem('email') || '',
    emailReceiver: '',
    title: '',
    content: '',
  };

  attachments: File[] = [];
  isDragging = false;
  offsetX = 0;
  offsetY = 0;
  isMaximized = false;

  // Alert
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private renderer: Renderer2) {}

  ngAfterViewInit() {
    const modalEl = this.modal.nativeElement;
    modalEl.style.bottom = '2rem';
    modalEl.style.right = '2rem';
  }

  startDrag(event: MouseEvent) {
    if (this.isMaximized) return;
    event.preventDefault();
    this.isDragging = true;
    const rect = this.modal.nativeElement.getBoundingClientRect();
    this.offsetX = event.clientX - rect.left;
    this.offsetY = event.clientY - rect.top;

    document.addEventListener('mousemove', this.drag);
    document.addEventListener('mouseup', this.stopDrag);
  }

  drag = (event: MouseEvent) => {
    if (!this.isDragging) return;
    const x = event.clientX - this.offsetX;
    const y = event.clientY - this.offsetY;

    const modalEl = this.modal.nativeElement;
    modalEl.style.left = `${x}px`;
    modalEl.style.top = `${y}px`;
    modalEl.style.bottom = 'auto';
    modalEl.style.right = 'auto';
  };

  stopDrag = () => {
    this.isDragging = false;
    document.removeEventListener('mousemove', this.drag);
    document.removeEventListener('mouseup', this.stopDrag);
  };

  format(command: string) {
    document.execCommand(command, false);
  }

  updateContent(event: Event) {
    const target = event.target as HTMLElement;
    this.message.content = target.innerHTML;
  }

  /*
  onFilesSelected(event: Event) {
     const input = event.target as HTMLInputElement;
     if (input.files) {
       this.attachments = Array.from(input.files);
     }
  }
  */


  async onSubmit() {
    // reset alert
    this.errorMessage = null;
    this.successMessage = null;

    if (!this.message.emailSender || !this.message.emailReceiver || !this.message.title || !this.message.content) {
      this.errorMessage = 'Compila tutti i campi prima di inviare!';
      setTimeout(() => this.errorMessage = null, 4000);
      return;
    }

    try {
      await this.intercomService.sendMessage(this.message);
      this.successMessage = 'Messaggio inviato con successo!';
      setTimeout(() => this.successMessage = null, 4000);
      this.sendMessage.emit(this.message);
      this.close();
    } catch (err: any) {
      // Mostra messaggio di errore dal backend, se presente
      if (err?.error?.message) {
        this.errorMessage = err.error.message;
      } else {
        this.errorMessage = 'Errore durante l\'invio del messaggio.';
      }
      setTimeout(() => this.errorMessage = null, 5000);
    }
  }

  close() {
    const modalEl = this.modal.nativeElement;
    this.renderer.addClass(modalEl, 'closing');
    setTimeout(() => {
      this.closeModal.emit();
    }, 300);
  }

  toggleMaximize() {
    const modalEl = this.modal.nativeElement;
    modalEl.classList.toggle('maximized');
    this.isMaximized = !this.isMaximized;
  }
}
