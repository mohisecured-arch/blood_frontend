import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  updatePageMeta(opts: {
    title: string;
    description: string;
    canonicalPath?: string;
  }): void {
    const fullTitle = `${opts.title} | নুরনগর ব্লাড ব্যাংক (Nurnagar Blood Bank)`;
    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: opts.description });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: opts.description });

    if (opts.canonicalPath) {
      let link: HTMLLinkElement | null = this.document.querySelector(
        "link[rel='canonical']",
      );
      if (!link) {
        link = this.document.createElement('link');
        link.setAttribute('rel', 'canonical');
        this.document.head.appendChild(link);
      }
      link.setAttribute('href', opts.canonicalPath);
    }
  }
}
