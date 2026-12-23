import { Component } from '@angular/core';
import * as JSZip from 'jszip';

interface ItemOverride {
  id: number;
  name: string;
  image: File | null;
}

interface DataPackManifest {
  gameName?: unknown;
  slotBgPath?: unknown;
  slotCharacterPath?: unknown;
  defaultProgressionItemPath?: unknown;
  defaultFillerItemPath?: unknown;
  slotColor?: unknown;
  itemOverrides?: unknown;
}

@Component({
  selector: 'app-data-pack-editor',
  templateUrl: './data-pack-editor.component.html',
  styleUrls: ['./data-pack-editor.component.css']
})
export class DataPackEditorComponent {
  mode: 'choose' | 'editor' = 'choose';
  gameName = '';
  slotColor = '#ABABAB';
  slotBackground: File | null = null;
  slotCharacter: File | null = null;
  defaultProgressionItem: File | null = null;
  defaultFillerItem: File | null = null;
  itemOverrides: ItemOverride[] = [];
  isEditingExistingPack = false;
  errorMessage = '';
  successMessage = '';
  private nextOverrideId = 0;

  startNewPack(): void {
    this.resetEditor();
    this.mode = 'editor';
  }

  returnToStart(): void {
    this.mode = 'choose';
    this.errorMessage = '';
    this.successMessage = '';
  }

  async onPackSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    try {
      const archive = await JSZip.loadAsync(file);
      const manifestFile = archive.file('manifest.json');
      if (!manifestFile) {
        throw new Error('This archive does not contain a manifest.json file.');
      }

      const manifest = JSON.parse(await manifestFile.async('text')) as DataPackManifest;
      if (typeof manifest.gameName !== 'string' || !manifest.gameName.trim()) {
        throw new Error('The data pack manifest is missing a valid gameName.');
      }

      const overrides = this.getManifestOverrides(manifest.itemOverrides);
      const [slotBackground, slotCharacter, defaultProgressionItem, defaultFillerItem, itemOverrides] = await Promise.all([
        this.readImage(archive, manifest.slotBgPath),
        this.readImage(archive, manifest.slotCharacterPath),
        this.readImage(archive, manifest.defaultProgressionItemPath),
        this.readImage(archive, manifest.defaultFillerItemPath),
        Promise.all(overrides.map(async ([name, path], id) => ({
          id,
          name,
          image: await this.readImage(archive, path)
        })))
      ]);

      this.resetEditor();
      this.gameName = manifest.gameName;
      this.slotColor = typeof manifest.slotColor === 'string' && /^#[\da-f]{6}$/i.test(manifest.slotColor)
        ? manifest.slotColor
        : '#ABABAB';
      this.slotBackground = slotBackground;
      this.slotCharacter = slotCharacter;
      this.defaultProgressionItem = defaultProgressionItem;
      this.defaultFillerItem = defaultFillerItem;
      this.itemOverrides = itemOverrides;
      this.nextOverrideId = itemOverrides.length;
      this.isEditingExistingPack = true;
      this.mode = 'editor';
    } catch (error) {
      this.errorMessage = error instanceof Error
        ? `Unable to open data pack: ${error.message}`
        : 'Unable to open data pack. Please check that it is a valid .grvap archive.';
    }
  }

  addOverride(): void {
    this.itemOverrides.push({ id: this.nextOverrideId++, name: '', image: null });
  }

  removeOverride(id: number): void {
    this.itemOverrides = this.itemOverrides.filter(override => override.id !== id);
  }

  async exportPack(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    const trimmedGameName = this.gameName.trim();
    if (!trimmedGameName) {
      this.errorMessage = 'Enter a game name before exporting.';
      return;
    }

    const names = this.itemOverrides.map(override => override.name.trim());
    if (names.some(name => !name)) {
      this.errorMessage = 'Give every item override an item name before exporting.';
      return;
    }
    if (new Set(names.map(name => name.toLocaleLowerCase())).size !== names.length) {
      this.errorMessage = 'Item override names must be unique.';
      return;
    }
    if (this.itemOverrides.some(override => !override.image)) {
      this.errorMessage = 'Add an image to every item override before exporting.';
      return;
    }

    try {
      const archive = new JSZip();
      const itemOverrides: Record<string, string> = Object.create(null);
      const manifest: {
        gameName: string;
        slotBgPath?: string;
        slotCharacterPath?: string;
        defaultProgressionItemPath?: string;
        defaultFillerItemPath?: string;
        slotColor: string;
        itemOverrides: Record<string, string>;
      } = {
        gameName: trimmedGameName,
        slotColor: this.slotColor.toUpperCase(),
        itemOverrides
      };

      if (this.slotBackground) {
        manifest.slotBgPath = 'slot-bg' + this.getImageExtension(this.slotBackground);
        archive.file(manifest.slotBgPath, this.slotBackground);
      }
      if (this.slotCharacter) {
        manifest.slotCharacterPath = 'slot-character' + this.getImageExtension(this.slotCharacter);
        archive.file(manifest.slotCharacterPath, this.slotCharacter);
      }
      if (this.defaultProgressionItem) {
        manifest.defaultProgressionItemPath = 'default-progression-item' + this.getImageExtension(this.defaultProgressionItem);
        archive.file(manifest.defaultProgressionItemPath, this.defaultProgressionItem);
      }
      if (this.defaultFillerItem) {
        manifest.defaultFillerItemPath = 'default-filler-item' + this.getImageExtension(this.defaultFillerItem);
        archive.file(manifest.defaultFillerItemPath, this.defaultFillerItem);
      }

      this.itemOverrides.forEach((override, index) => {
        const image = override.image as File;
        const path = `item-${index + 1}${this.getImageExtension(image)}`;
        itemOverrides[override.name.trim()] = path;
        archive.file(path, image);
      });

      archive.file('manifest.json', JSON.stringify(manifest, null, 2));
      const blob = await archive.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.getSafeFilename(trimmedGameName)}.grvap`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.successMessage = 'Your data pack has been exported.';
    } catch (error) {
      this.errorMessage = error instanceof Error
        ? `Unable to export data pack: ${error.message}`
        : 'Unable to export data pack. Please try again.';
    }
  }

  private resetEditor(): void {
    this.gameName = '';
    this.slotColor = '#ABABAB';
    this.slotBackground = null;
    this.slotCharacter = null;
    this.defaultProgressionItem = null;
    this.defaultFillerItem = null;
    this.itemOverrides = [];
    this.isEditingExistingPack = false;
    this.errorMessage = '';
    this.successMessage = '';
    this.nextOverrideId = 0;
  }

  private getManifestOverrides(value: unknown): Array<[string, string]> {
    if (value === undefined) {
      return [];
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('itemOverrides must be an object mapping item names to image paths.');
    }
    return Object.entries(value).map(([name, path]) => {
      if (typeof path !== 'string') {
        throw new Error(`The image path for "${name}" must be a string.`);
      }
      return [name, path];
    });
  }

  private async readImage(archive: JSZip, path: unknown): Promise<File | null> {
    if (path === undefined || path === null || path === '') {
      return null;
    }
    if (typeof path !== 'string') {
      throw new Error('Image paths in the manifest must be strings.');
    }
    const entry = archive.file(path);
    if (!entry) {
      throw new Error(`The archive is missing "${path}".`);
    }
    const blob = await entry.async('blob');
    return new File([blob], path.split('/').pop() || 'image', {
      type: blob.type || this.getMimeType(path)
    });
  }

  private getImageExtension(file: File): string {
    const extension = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase();
    return extension ? `.${extension}` : '.png';
  }

  private getMimeType(path: string): string {
    const extension = /\.([a-z0-9]+)$/i.exec(path)?.[1]?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml',
      bmp: 'image/bmp'
    };
    return extension ? mimeTypes[extension] || 'application/octet-stream' : 'application/octet-stream';
  }

  private getSafeFilename(name: string): string {
    return name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '').trim() || 'Glumion Data Pack';
  }
}
