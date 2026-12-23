import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { HeroComponent } from './components/hero/hero.component';
import { TrailerComponent } from './components/trailer/trailer.component';
import { AboutComponent } from './components/about/about.component';
import { AboutSectionComponent } from './components/about-section/about-section.component';
import { DownloadComponent } from './components/download/download.component';
import { FooterComponent } from './components/footer/footer.component';
import { VersionUpdateComponent } from './components/version-update/version-update.component';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ArchipelagoExportModalComponent } from './components/archipelago-export-modal/archipelago-export-modal.component';
import { RouterModule, Routes } from '@angular/router';
import { HomePageComponent } from './components/home-page/home-page.component';
import { DataPackEditorComponent } from './components/data-pack-editor/data-pack-editor.component';
import { ImagePreviewComponent } from './components/image-preview/image-preview.component';

const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'datapacks', component: DataPackEditorComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    HeroComponent,
    TrailerComponent,
    AboutComponent,
    AboutSectionComponent,
    DownloadComponent,
    FooterComponent,
    VersionUpdateComponent,
    ArchipelagoExportModalComponent,
    HomePageComponent,
    DataPackEditorComponent,
    ImagePreviewComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    FormsModule,
    HttpClientModule,
    RouterModule.forRoot(routes, {
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled'
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
