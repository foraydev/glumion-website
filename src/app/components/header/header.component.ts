import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  isMenuOpen = false;
  @Output() openExport = new EventEmitter<void>();

  constructor(private router: Router) { }

  ngOnInit(): void {
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  openExportModal() {
    this.isMenuOpen = false;
    this.openExport.emit();
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  goHome(): void {
    this.closeMenu();
    if (document.getElementById('hero')) {
      this.scrollToTop();
      return;
    }

    this.router.navigate(['/']).then(() => this.scrollToTop());
  }

  scrollToSection(sectionId: string) {
    this.closeMenu();
    const scrollToSection = () => {
      const element = document.getElementById(sectionId);
      element?.scrollIntoView({ behavior: 'smooth' });
    };
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    this.router.navigate(['/']).then(() => window.requestAnimationFrame(scrollToSection));
  }

  scrollToTop() {
    document.body.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
