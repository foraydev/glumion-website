import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-image-preview',
  templateUrl: './image-preview.component.html',
  styleUrls: ['./image-preview.component.css']
})
export class ImagePreviewComponent implements OnChanges, OnDestroy {
  @Input() label = 'Image';
  @Input() image: File | null = null;
  @Output() imageChange = new EventEmitter<File | null>();

  previewUrl: string | null = null;
  isDragging = false;
  errorMessage = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['image']) {
      this.updatePreview();
    }
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) {
      this.acceptImage(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.acceptImage(file);
    }
  }

  removeImage(): void {
    this.errorMessage = '';
    this.imageChange.emit(null);
  }

  private acceptImage(file: File): void {
    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Please choose an image file.';
      return;
    }

    this.errorMessage = '';
    this.imageChange.emit(file);
  }

  private updatePreview(): void {
    this.revokePreview();
    this.previewUrl = this.image ? URL.createObjectURL(this.image) : null;
  }

  private revokePreview(): void {
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
  }
}
