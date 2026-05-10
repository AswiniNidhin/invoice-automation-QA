import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-invoice-pdf-preview-overlay',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './invoice-pdf-preview-overlay.component.html',
  styleUrl: './invoice-pdf-preview-overlay.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoicePdfPreviewOverlayComponent {
  private readonly sanitizer = inject(DomSanitizer);

  @Input() open = false;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() previewUrl: string | null = null;
  @Output() closed = new EventEmitter<void>();

  protected get safePreviewUrl(): SafeResourceUrl | null {
    if (!this.previewUrl) {
      return null;
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(this.previewUrl);
  }

  protected close(): void {
    this.closed.emit();
  }
}
