import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-version-update',
  templateUrl: './version-update.component.html',
  styleUrls: ['./version-update.component.css']
})
export class VersionUpdateComponent {
  @Input() backgroundImage = '';

  scrollToDownload(): void {
    document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' });
  }
}
