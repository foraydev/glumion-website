import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { ArchipelagoExportService } from '../../services/archipelago-export.service';

@Component({
  selector: 'app-archipelago-export-modal',
  templateUrl: './archipelago-export-modal.component.html',
  styleUrls: ['./archipelago-export-modal.component.css']
})
export class ArchipelagoExportModalComponent implements AfterViewInit, OnDestroy, OnInit {
  @Output() closed = new EventEmitter<void>();
  @ViewChild('accessCodeInput') accessCodeInput!: ElementRef<HTMLInputElement>;

  code = '';
  errorMessage = '';
  isLoading = false;
  private requestSubscription?: Subscription;
  private previousBodyOverflow = '';

  constructor(private exportService: ArchipelagoExportService) { }

  ngOnInit(): void {
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  get isCodeValid(): boolean {
    return /^[A-Z0-9]{6}$/.test(this.code);
  }

  ngAfterViewInit(): void {
    this.accessCodeInput.nativeElement.focus();
  }

  ngOnDestroy(): void {
    this.requestSubscription?.unsubscribe();
    document.body.style.overflow = this.previousBodyOverflow;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeIfIdle();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeIfIdle();
    }
  }

  onCodeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    input.value = this.code;
    this.errorMessage = '';
  }

  onFormSubmit(event: Event): void {
    event.preventDefault();
    this.submitCode();
  }

  submitCode(): void {
    if (!this.isCodeValid || this.isLoading) {
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;
    this.requestSubscription = this.exportService.retrieveExport(this.code).subscribe({
      next: response => this.handleSuccessfulResponse(response),
      error: error => {
        this.errorMessage = this.getErrorMessage(error);
        this.isLoading = false;
      }
    });
  }

  private handleSuccessfulResponse(response: HttpResponse<Blob>): void {
    try {
      if (!response.body) {
        throw new Error('Empty export response');
      }

      const objectUrl = URL.createObjectURL(response.body);
      const downloadLink = document.createElement('a');
      downloadLink.href = objectUrl;
      downloadLink.download = 'Glumion.yaml';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      this.isLoading = false;
      this.closed.emit();
    } catch {
      this.errorMessage = 'Something went wrong while retrieving your export. Please try again later.';
      this.isLoading = false;
    }
  }

  private getFilename(contentDisposition: string | null): string {
    if (!contentDisposition) {
      return 'Glumion.yaml';
    }

    const encodedFilename = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(contentDisposition);
    const plainFilename = /filename\s*=\s*"?([^";]+)"?/i.exec(contentDisposition);
    let filename = encodedFilename ? encodedFilename[1] : plainFilename?.[1];

    if (!filename) {
      return 'Glumion.yaml';
    }

    try {
      filename = encodedFilename ? decodeURIComponent(filename) : filename;
    } catch {
      return 'Glumion.yaml';
    }

    filename = filename.replace(/\\/g, '/').split('/').pop()?.replace(/[\u0000-\u001f\u007f]/g, '').trim() || '';
    return filename || 'Glumion.yaml';
  }

  private getErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse) || error.status === 0) {
      return 'Unable to connect to the export server. Please check your connection and try again.';
    }

    switch (error.status) {
      case 404:
        return 'Invalid access code. Please check your code and try again.';
      case 410:
        return 'This access code has expired. Please request a new export.';
      case 500:
        return 'Something went wrong while retrieving your export. Please try again later.';
      default:
        return 'Unable to retrieve your export. Please try again.';
    }
  }

  private closeIfIdle(): void {
    if (!this.isLoading) {
      this.closed.emit();
    }
  }
}
