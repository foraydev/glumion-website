import { Component } from '@angular/core';

@Component({
  selector: 'app-download',
  templateUrl: './download.component.html',
  styleUrls: ['./download.component.css']
})
export class DownloadComponent {
  downloads = [
    {
      platform: 'Windows',
      icon: 'assets/download-windows.png',
      url: 'https://github.com/foraydev/gravitas-releases/releases/download/v0.4.2/Glumion.Windows.zip'
    },
    {
      platform: 'Mac',
      icon: 'assets/download-mac.png',
      url: 'https://github.com/foraydev/gravitas-releases/releases/download/v0.4.2/Glumion.-.Mac.Build.app.zip'
    },
    {
      platform: 'Steam Deck',
      icon: 'assets/download-steam-deck.svg',
      url: 'https://github.com/foraydev/gravitas-releases/releases/download/v0.4.2/Glumion.Steam.Deck.zip'
    }
  ];
}
