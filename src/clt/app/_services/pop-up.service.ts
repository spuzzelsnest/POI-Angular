import { Injectable } from '@angular/core';

import { footageModel } from './models/footageModel';

/**
 * Builds the popup for a footage marker.
 *
 * The popup is built from DOM nodes with textContent, never from an HTML
 * string, so text coming from the database cannot inject markup or scripts.
 */
@Injectable({
  providedIn: 'root',
})
export class PopUpService {
  makePicPopup(pic: footageModel): HTMLElement {
    const doc = document;
    const name = encodeURIComponent(String(pic.name ?? ''));

    const root = doc.createElement('div');
    root.className = 'feature-info';

    const title = doc.createElement('div');
    title.className = 'title';
    title.textContent = pic.title ?? '';
    root.appendChild(title);

    const media = doc.createElement('div');
    media.className = 'media';

    if (Number(pic.typeId) < 3) {
      const img = doc.createElement('img');
      img.src = `/assets/pictures/${name}.jpg`;
      img.alt = pic.title ?? '';
      media.appendChild(img);
    } else {
      const video = doc.createElement('video');
      video.poster = `/assets/media/${name}/${name}.jpg`;
      video.width = 480;
      video.height = 360;
      video.controls = true;
      for (const [ext, type] of [['mp4', 'video/mp4'], ['ogg', 'video/ogg']]) {
        const source = doc.createElement('source');
        source.src = `/assets/media/${name}/${name}.${ext}`;
        source.type = type;
        video.appendChild(source);
      }
      media.appendChild(video);
    }

    media.appendChild(doc.createElement('br'));
    media.appendChild(
      doc.createTextNode(`Place: ${pic.place ?? ''} (${pic.country ?? ''}) - ${pic.date ?? ''}`),
    );
    root.appendChild(media);

    const info = doc.createElement('div');
    info.className = 'info';
    info.appendChild(doc.createElement('hr'));
    const p = doc.createElement('p');
    p.textContent = pic.info ?? '';
    info.appendChild(p);
    root.appendChild(info);

    return root;
  }
}
